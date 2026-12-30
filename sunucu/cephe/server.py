"""One event loop owns all fronts. Serve behind TLS. No production profile access."""
import asyncio, hashlib, json, os, re, sqlite3, time
from pathlib import Path
from aiohttp import web, WSMsgType
root=Path(os.getenv('WEB_ROOT',Path(__file__).resolve().parents[2]/'www')).resolve()
db=sqlite3.connect(os.getenv('DB_PATH','cephe.sqlite'))
db.executescript('''PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS teams(world INTEGER, token TEXT, season INTEGER, side INTEGER, last REAL, PRIMARY KEY(world,token));
CREATE TABLE IF NOT EXISTS maps(world INTEGER PRIMARY KEY, state TEXT);''')
rooms=[{} for _ in range(8)]
maps=[]
def refresh(w):
    now=int(time.time())
    season=now//3600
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
for w in range(8):
    row=db.execute('select state from maps where world=?',(w,)).fetchone()
    maps.append(json.loads(row[0]) if row else {})
    refresh(w)
db.commit()
def frames(w):
    return [json.dumps(dict(maps[w],online=len(rooms[w]),side=i),separators=(',',':')) for i in range(3)]
async def send(s,frame):
    try: await asyncio.wait_for(s.send_str(frame),2)
    except (TimeoutError,ConnectionError,RuntimeError): await s.close()
async def broadcast(w):
    if not rooms[w]:return
    m=refresh(w)
    save(w)
    db.commit()
    stale=[s for s,_,epoch in rooms[w].values() if epoch!=m['round']]
    if stale:await asyncio.gather(*(s.close() for s in stale))
    packets=frames(w)
    await asyncio.gather(*(send(s,packets[f]) for s,f,_ in rooms[w].values()))
async def loop():
    while True:
        await asyncio.sleep(1)
        await asyncio.gather(*(broadcast(w) for w in range(8)))
async def socket(req):
    w=int(req.match_info['w'])
    room=rooms[w]
    s=web.WebSocketResponse(max_msg_size=512,heartbeat=30,compress=False)
    await s.prepare(req)
    token=None
    try:
        d=await s.receive_json(timeout=8)
        if not isinstance(d,dict) or not re.fullmatch('[0-9a-f]{48}',str(d.get('token'))) or type(d.get('f'))!=int or not 0<=d['f']<3:return s
        token=hashlib.sha256(d['token'].encode()).hexdigest()
        if token in room or len(room)>=4000:return s
        season=refresh(w)['round']
        db.execute('insert or ignore into teams values(?,?,?,?,0)',(w,token,season,d['f']))
        side,last=db.execute('select side,last from teams where world=? and token=?',(w,token)).fetchone()
        room[token]=(s,side,season)
        await s.send_str(frames(w)[side])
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
            await s.send_str(frames(w)[side])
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
