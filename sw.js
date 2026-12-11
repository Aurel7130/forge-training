const CACHE="forge-training-v3";
const CORE=["./", "./index.html", "./styles.css", "./app.js", "./manifest.json", "./icon.svg", "./images/echauffement.gif", "./images/planche.gif", "./images/abdos-velo.gif", "./images/pompes.gif", "./images/crunch-inverse.gif", "./images/dips-triceps.gif", "./images/mountain-climbers.gif", "./images/gainage-lateral.gif", "./images/cercles-bras.gif", "./images/etirements.gif"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return res;}).catch(()=>caches.match("./index.html"))));});
