const V="readvocab-ja-v15";
// 辞書は初回にページが組み立てて別のキャッシュ（readvocab-ja-dict）に保存する
const FILES=["./","index.html","manifest.webmanifest","firebase-config.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
// 同じドメインに中国語版（readvocab-vN）もあるので、日本語版の古いキャッシュだけを消す
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&/^readvocab-ja-v\d+$/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/")){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n})));return}
  // 自分のフォルダ（/readvocab-ja/）の外（中国語版の辞書・アイコンなど）は扱わない
  if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  // ページ：まずネットから最新版、だめならキャッシュ；ほかのファイル：まずキャッシュ
  if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html",{cacheName:V})));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true,cacheName:V}).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n})));
});
