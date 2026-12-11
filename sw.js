const C='misautos-v1';
const SHELL=['./','index.html','manifest.json','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// Red primero (siempre la última versión), caché si no hay conexión
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;})
    .catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
// Aviso real en 2do plano: lo manda el servidor (Supabase) aunque la app esté cerrada.
self.addEventListener('push',e=>{
  let data={title:'Mis Autos',body:''};
  try{data={...data,...e.data.json()};}catch(err){}
  e.waitUntil(self.registration.showNotification(data.title,{body:data.body,icon:'icon.svg',tag:'misautos-push'}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():clients.openWindow('./')));
});
