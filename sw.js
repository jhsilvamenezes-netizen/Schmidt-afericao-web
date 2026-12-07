const RELEASE="71cf4fe25d47fcb1";
const HASHES={"index.html":"f960388920be9b36b91b9e02e54656ffa1b9784795a9bf60e54f8c0f21c2a7a5","app.webmanifest":"8ecc21f3c08e2e9f7904e6ceae68ede8d2b59deb06cfbd1ae844eb86d3a8c240","icone-192.png":"f320c4154a3cb805e5e4a3e5d34a83ea6cc957c5cdef80e5dbafb6649cec2465","icone-512.png":"c75c1117a11ef9a0c041b26c0d0bc3746bfe6b4438053d6c9bbb6ceaee97f0da","cadastro.protegido.json":"ae72d15674108c77019bdb9d948014fc7e66574cce800c3b95f38472bb52aa1b"};
const PREFIX='schmidt-afericao:'+self.registration.scope+':';
const CACHE=PREFIX+RELEASE;
const absolute=path=>new URL(path,self.registration.scope).href;
async function digest(response){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),v=>v.toString(16).padStart(2,'0')).join('');}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{for(const [path,hash] of Object.entries(HASHES)){const request=new Request(absolute(path),{cache:'reload'});const response=await fetch(request);if(!response.ok||await digest(response.clone())!==hash)throw Error('Arquivo incompleto ou divergente: '+path);await cache.put(request,response);} }
 catch(error){await caches.delete(CACHE);throw error;}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);if(r.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 if(r.mode==='navigate'){event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(absolute('index.html'))||fetch(r);})());return;}
 const path=u.href.slice(self.registration.scope.length).split('?')[0];if(!Object.hasOwn(HASHES,path))return;
 event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(absolute(path))||fetch(r);})());
});
self.addEventListener('message',event=>{if(event.data?.type==='afericao-controlar'){event.waitUntil(self.clients.claim());return;}if(event.data?.type!=='afericao-atualizar')return;event.waitUntil((async()=>{try{const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});const local=all.filter(c=>c.url.startsWith(self.registration.scope));if(local.some(c=>c.id!==event.source?.id)){event.ports[0]?.postMessage({status:'busy'});return;}await self.skipWaiting();}catch{event.ports[0]?.postMessage({status:'error'});}})());});
