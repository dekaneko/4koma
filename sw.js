const C='fukushu-v3',F=['./','index.html','icon.png','manifest.json'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
/* 同じgithub.ioの別アプリのキャッシュには触らない */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fukushu-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* まず最新版を取りに行き、圏外や3秒待っても来ないときは保存済みの版で開く */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  const saved=()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}));
  const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(C)).put(e.request,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  const slow=new Promise(ok=>setTimeout(ok,3000)).then(saved).then(r=>r||net);
  e.respondWith(Promise.race([net.catch(async x=>{const r=await saved();if(r)return r;throw x}),slow]));
});
