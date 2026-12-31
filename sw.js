const CACHE='moi-ritm-shell-v13';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg','./styles.css','./js/storage.js','./js/core.js','./js/safety.js','./js/body.js','./js/workouts.js','./js/recovery.js','./js/calendar.js','./js/analytics.js','./js/backup.js','./js/progress.js','./js/controls.js','./js/themes.js','./js/home.js','./js/boot.js','./js/cloud.js','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin||new URL(req.url).pathname.startsWith('/api/'))return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./',copy));}return response;
    }).catch(()=>caches.match(req).then(hit=>hit||caches.match('./index.html')||caches.match('./'))));
    return;
  }
  event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}
    return response;
  })));
});
self.addEventListener('push',event=>{
  let data={};try{data=event.data?event.data.json():{}}catch(e){data={body:event.data?.text()||''};}
  event.waitUntil(self.registration.showNotification(data.title||'Мой ритм', {
    body:data.body||'У тебя есть напоминание.',
    icon:'./icon.svg',
    badge:'./icon.svg',
    tag:data.tag||'moi-ritm-push',
    data:{url:data.url||'./'}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const target=new URL(event.notification.data?.url||'./',self.location.origin).href;
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(clients=>{
    for(const client of clients){if(client.url.startsWith(self.location.origin)&&'focus' in client)return client.focus();}
    return self.clients.openWindow(target);
  }));
});