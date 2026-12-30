import asyncio,aiohttp,secrets
async def run():
 async with aiohttp.ClientSession() as c:
    token=secrets.token_hex(24)
    async def join(w,f,t=token):
        s=await c.ws_connect('http://127.0.0.1:8765/cephe/'+str(w))
        await s.send_json(dict(token=t,f=f))
        return s,await s.receive_json()
    s,m=await join(0,2)
    d=dict(point=3,round=m['round'])
    await s.send_json(d)
    assert (await s.receive_json())['counts'][3]==[0,0,1]
    await s.close()
    await asyncio.sleep(.1)
    s,m=await join(0,1)
    assert m['side']==2 and m['counts'][3]==[0,0,1]
    await s.send_json(d)
    assert 'error' in await s.receive_json()
    b,q=await join(1,1)
    assert q['counts'][3]==[0,0,0] and q['side']==1
    await b.send_json(dict(point=99,round=q['round']))
    assert (await b.receive()).type==aiohttp.WSMsgType.CLOSE
    for i in range(8):
        q=await s.receive_json(timeout=3)
        if q['scores'][2]:break
    assert q['scores'][2]>=1
    await s.close()
    print('rejoin, team lock, cooldown, world separation, invalid order, scoring OK')
asyncio.run(run())
