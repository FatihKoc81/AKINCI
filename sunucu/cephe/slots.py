import asyncio,aiohttp,secrets
async def test():
 async with aiohttp.ClientSession() as c:
    async def join(t=None,f=0,w=5):
        s=await c.ws_connect(f'http://127.0.0.1:8765/cephe/{w}')
        await s.send_json(dict(token=t or secrets.token_hex(24),f=f,lobby=True))
        info=await s.receive_json(timeout=3)
        return s,info
    async def pick(s,n=0,soldier=False):
        await s.send_json(dict(server=n,soldier=soldier))
        return await s.receive_json(timeout=3)
    t=secrets.token_hex(24)
    a,l=await join(t)
    b,k=await join()
    assert l['rec']==k['rec']==1
    m=await pick(a,1)
    assert m['leader'] and m['server']==1
    assert 'error' in await pick(b,1)
    assert (await b.receive_json())['rec']==2
    assert (await pick(b))['server']==2
    await a.send_json(dict(point=2,round=m['round']))
    assert (await a.receive_json())['counts'][2][0]==1
    x,_=await join()
    r=await pick(x,1,True)
    assert not r['leader'] and r['counts'][2][0]==1
    assert (await b.receive_json())['counts'][2][0]==0
    await a.close()
    await asyncio.sleep(.1)
    a,l=await join(t)
    assert l['mine']==[1,0] and (await pick(a))['leader']
    y,l=await join(f=1)
    assert (await pick(y,1))['leader']
    z,l=await join(t,w=6)
    assert (await pick(z,1))['leader']
    batch=await asyncio.gather(*(join() for _ in range(50)))
    results=await asyncio.gather(*(pick(s) for s,_ in batch))
    assert sorted(x['server'] for x in results)==list(range(3,53))
    await asyncio.gather(*(s.close() for s in [a,b,x,y,z]+[s for s,_ in batch]))
    print('OK collision, 50 concurrent leaders, isolation, reconnect, soldier, other date and country')
asyncio.run(test())
