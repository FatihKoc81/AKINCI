"""Loopback only. Use with a new temporary DB."""
import asyncio,aiohttp,secrets,time
async def main():
 async with aiohttp.ClientSession(connector=aiohttp.TCPConnector(limit=0)) as c:
    async def join(i):
        s=await c.ws_connect('http://127.0.0.1:8765/cephe/2')
        await s.send_json(dict(token=secrets.token_hex(24),f=i%3))
        m=await s.receive_json(timeout=15)
        return s,m
    clients=[]
    for i in range(0,3000,100):clients.extend(await asyncio.gather(*(join(j) for j in range(i,i+100))))
    start=time.monotonic()
    async def play(i,s,m):
        await s.send_json(dict(round=m['round'],point=i%5))
        while True:
            a=await s.receive_json(timeout=12)
            if a['online']==3000 and all(row==[200]*3 for row in a['counts']):return time.monotonic()-start
    delays=sorted(await asyncio.wait_for(asyncio.gather(*(play(i,*x) for i,x in enumerate(clients))),25))
    print(len(delays),'clients, 3000 orders, convergence p95',delays[2850],'max',delays[-1],flush=True)
    await asyncio.gather(*(s.close() for s,_ in clients))
asyncio.run(main())
