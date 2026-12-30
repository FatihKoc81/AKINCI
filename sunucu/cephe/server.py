"""One event loop owns all fronts. Serve behind TLS. No production profile access."""
import asyncio, hashlib, json, os, re, sqlite3, time
from pathlib import Path
from aiohttp import web, WSMsgType
root=Path(os.getenv('WEB_ROOT',Path(__file__).resolve().parents[2]/'www')).resolve()
db=sqlite3.connect(os.getenv('DB_PATH','cephe.sqlite'))
db.executescript('''PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS teams(world INTEGER, token TEXT, season INTEGER, side INTEGER, last REAL, PRIMARY KEY(world,token));
CREATE INDEX IF NOT EXISTS memberships ON teams(token,season);
CREATE TABLE IF NOT EXISTS leaders(era INTEGER, shard INTEGER, side INTEGER, season INTEGER, token TEXT, PRIMARY KEY(era,shard,side,season), UNIQUE(era,season,token));
CREATE INDEX IF NOT EXISTS slots ON leaders(era,season,side);
CREATE TABLE IF NOT EXISTS maps(world INTEGER PRIMARY KEY, state TEXT);''')
from collections import defaultdict
rooms=defaultdict(dict)
maps={}
LIMIT=1000
def world(era,n):
    return era+8*(n-1)
def choices(era,f,t,page):
    epoch=int(time.time()//3600)
    taken={n:owner==t for n,owner in db.execute('select shard,token from leaders where era=? and season=? and side=?',(era,epoch,f))}
    mine=db.execute('select shard,side from leaders where era=? and season=? and token=?',(era,epoch,t)).fetchone()
    locked={1+(w-era)//8 for w, in db.execute('select world from teams where token=? and season=? and world%8=? and side<>?',(t,epoch,era,f))}
    def status(n):
        if taken.get(n):return 'mine'
        if n in taken:return 'taken'
        if mine or n in locked:return 'locked'
        if len(rooms.get(world(era,n),{}))>=4000:return 'full'
        return 'open'
    rec=mine[0] if mine and mine[1]==f else next((n for n in range(1,LIMIT+1) if status(n)=='open'),0)
    if type(page)!=int or not 0<=page<LIMIT//10:page=max(0,(rec-1)//10)
    return dict(lobby=True,rec=rec,mine=mine,page=page,pages=LIMIT//10,slots=[[n,status(n),len(rooms.get(world(era,n),{}))] for n in range(10*page+1,10*page+11)])
async def select_server(s,era,f,t):
    page=None
    while True:
        info=choices(era,f,t,page)
        await s.send_json(info)
        d=await s.receive_json(timeout=120)
        if not isinstance(d,dict):return
        if 'page' in d:
            page=d['page']
            continue
        n=d.get('server')
        if n==0:n=choices(era,f,t,None)['rec']
        if type(n)!=int or not 1<=n<=LIMIT:continue
        w=world(era,n)
        if t in rooms[w] or len(rooms[w])>=4000:
            await s.send_json({'error':'Sunucu dolu veya oturumun zaten açık.'})
            continue
        season=refresh(w)['round']
        row=db.execute('select side from teams where world=? and token=? and season=?',(w,t,season)).fetchone()
        if row and row[0]!=f:
            await s.send_json({'error':'Bu sunucuda farklı bir ülkeye bağlısın.'})
            continue
        if d.get('soldier') is not True:
            # No await between checking ownership and the unique SQLite write.
            db.execute('insert or ignore into leaders values(?,?,?,?,?)',(era,n,f,season,t))
            owner=db.execute('select token from leaders where era=? and shard=? and side=? and season=?',(era,n,f,season)).fetchone()
            db.commit()
            if owner!=(t,):
                await s.send_json({'error':'Komutan dolu. Uygun sunucuyu seç.'})
                page=None
                continue
        return w,season

def refresh(w):
    now=int(time.time())
    season=now//3600
    if w not in maps:
        row=db.execute('select state from maps where world=?',(w,)).fetchone()
        maps[w]=json.loads(row[0]) if row else {}
    m=maps[w]
    if m.get('round')!=season:
        m=dict(round=season,counts=[[0]*3 for _ in range(5)],scores=[0]*3,tick=now//5)
        maps[w]=m
        db.execute('delete from teams where world=? and season<>?',(w,season))
    elapsed=now//5-m['tick']
    if elapsed>0:
        for row in m['counts']:
            if row.count(max(row))==1:
                m['scores'][row.index(max(row))]+=elapsed
        m['tick']=now//5
    return m
def save(w):
    db.execute('insert or replace into maps values(?,?)',(w,json.dumps(maps[w])))
def frames(w,leader=False):
    return [json.dumps(dict(maps[w],leader=leader,server=w//8+1,online=len(rooms[w]),side=i),separators=(',',':')) for i in range(3)]
async def send(s,frame):
    try: await asyncio.wait_for(s.send_str(frame),2)
    except (TimeoutError,ConnectionError,RuntimeError): await s.close()
async def broadcast(w):
    if not rooms[w]:return
    m=refresh(w)
    save(w)
    db.commit()
    stale=[s for s,_,epoch,_ in rooms[w].values() if epoch!=m['round']]
    if stale:await asyncio.gather(*(s.close() for s in stale))
    packets=[frames(w),frames(w,True)]
    await asyncio.gather(*(send(s,packets[lead][f]) for s,f,_,lead in rooms[w].values()))
async def loop():
    while True:
        await asyncio.sleep(1)
        await asyncio.gather(*(broadcast(w) for w in list(rooms) if rooms[w]))
        epoch=int(time.time()//3600)
        db.execute('delete from leaders where season<?',(epoch,))
        db.commit()
async def socket(req):
    w=int(req.match_info['w'])
    room=rooms[w]
    s=web.WebSocketResponse(max_msg_size=512,heartbeat=30,compress=False)
    await s.prepare(req)
    token=None
    try:
        d=await s.receive_json(timeout=8)
        if not isinstance(d,dict) or not isinstance(d.get('token'),str) or not re.fullmatch('[0-9a-f]{48}',d['token']) or type(d.get('f'))!=int or not 0<=d['f']<3:return s
        token=hashlib.sha256(d['token'].encode()).hexdigest()
        if d.get('lobby') is True:
            selected=await select_server(s,w,d['f'],token)
            if selected is None:return s
            w,season=selected
            room=rooms[w]
        else:
            if token in room or len(room)>=4000:return s
            season=refresh(w)['round']
        db.execute('insert or ignore into teams values(?,?,?,?,0)',(w,token,season,d['f']))
        side,last=db.execute('select side,last from teams where world=? and token=?',(w,token)).fetchone()
        db.commit()
        lead=bool(db.execute('select 1 from leaders where era=? and shard=? and side=? and season=? and token=?',(w%8,1+w//8,side,season,token)).fetchone())
        room[token]=(s,side,season,lead)
        await s.send_str(frames(w,lead)[side])
        async for msg in s:
            if msg.type!=WSMsgType.TEXT:break
            data=json.loads(msg.data)
            if not isinstance(data,dict):break
            p=data.get('point')
            if type(p)!=int or not 0<=p<5 or data.get('round')!=season:break
            now=time.time()
            if int(now//3600)!=season:break
            if now-last<5:
                await s.send_json({'error':'Yeni emir için 5 saniye bekle.'})
                continue
            last=now
            m=refresh(w)
            if m['round']!=season:break
            m['counts'][p][side]+=1
            db.execute('update teams set last=? where world=? and token=?',(now,w,token))
            save(w)
            await s.send_str(frames(w,lead)[side])
    except (ValueError,TypeError,TimeoutError,ConnectionError):pass
    finally:
        if token in room and room[token][0] is s:del room[token]
        db.commit()
        await s.close()
    return s
async def lifecycle(app):
    task=asyncio.create_task(loop())
    yield
    task.cancel()
    await asyncio.gather(task,return_exceptions=True)
    db.commit()
async def index(req):return web.FileResponse(root/'index.html')
app=web.Application()
app.cleanup_ctx.append(lifecycle)
app.router.add_get('/cephe/{w:[0-7]}',socket)
app.router.add_get('/',index)
app.router.add_static('/',root)
web.run_app(app,host=os.getenv('HOST','127.0.0.1'),port=int(os.getenv('PORT','8765')),access_log=None)

