const C='libreta-v14',F=['./','index.html','app.js','ui.js','theme.css','ux.js','ux.css','v5.js','v5.css','backup.js','v9.js','v9.css','v10.js','v10.css','v11.js','v11.css','v12.js','v12.css','v13.js','v14.js','v14.css','v12.js','v12.css','manifest.json','icon4-192.png','icon4-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C&&n!='share').map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
if(q.method=='POST'&&u.searchParams.has('share'))return e.respondWith((async()=>{const f=(await q.formData()).get('img');if(f)await(await caches.open('share')).put('img',new Response(f));return Response.redirect('./?share=1',303)})());
if(q.method!='GET'||u.hostname=='www.googleapis.com'||u.hostname=='accounts.google.com'||u.hostname=='www.datos.gov.co')return;
e.respondWith(caches.match(q,{ignoreSearch:u.origin==location.origin}).then(h=>h||fetch(q).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(q,k));return r})))});
