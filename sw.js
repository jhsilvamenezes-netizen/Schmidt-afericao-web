const RELEASE="a9709c47f697a7b6";
const HASHES={"index.html":"528d5247fd8134a3fbfc12dfdf7a1658116f896da90b8befe3fc55acff665adb","app.webmanifest":"8ecc21f3c08e2e9f7904e6ceae68ede8d2b59deb06cfbd1ae844eb86d3a8c240","icone-192.png":"f320c4154a3cb805e5e4a3e5d34a83ea6cc957c5cdef80e5dbafb6649cec2465","icone-512.png":"c75c1117a11ef9a0c041b26c0d0bc3746bfe6b4438053d6c9bbb6ceaee97f0da","cadastro.protegido.json":"5adee3acb0611d76ae2b7ef507e05c4088f4c3bb0964f80289f205f584131935"};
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
