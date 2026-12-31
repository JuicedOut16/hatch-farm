/* Keeps the app working offline once it is on the Home Screen. */
const N='hatch-farm-16',F=['./','index.html','three.min.js','models.js','sculpt.js','beasts.js','you.js','world.js','app.js','files.js','tour.js','play.js','backup.js','hub.js','icon.png','app.webmanifest',...['quiet','chime','cafe','window','berry','midnight','cloud','rain'].map(x=>'sound/'+x+'.js')];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(N).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=N&&x.startsWith('hatch-farm')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!='GET')return;const same=e.request.url.startsWith(location.origin);e.respondWith((same?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(r=>{const c=r.clone();caches.open(N).then(x=>x.put(e.request,c)).catch(()=>{});return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l[0]?l[0].focus():clients.openWindow('./')))});
