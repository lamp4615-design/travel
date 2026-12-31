const FILES = {"cities.json":"0dbf98e07ba6","icon-180.png":"bff858b634ee","icon-192.png":"2e11aa4a1eeb","icon-512.png":"33bad8b8ed2e","icon-mask.png":"e4e7a0fb3a10","index.html":"16ccfd8a6fcf","manifest.webmanifest":"ef4fc3bc2dd1","r-penghu.json":"a222aa79ff50","tw-0.json":"6ea0d3612bfc","tw-1.json":"dc03d7185fa8","tw-10.json":"be7b8c0121f8","tw-11.json":"377f199a1366","tw-12.json":"b92197f9d13b","tw-13.json":"b129ac9a51e4","tw-14.json":"fc54408bf221","tw-15.json":"7a3c558bab8b","tw-16.json":"65b224708cf9","tw-17.json":"945c18c8048c","tw-2.json":"891639eaed86","tw-3.json":"672ced4803c3","tw-4.json":"4e75f00c57c3","tw-5.json":"1adceed5232d","tw-6.json":"73a5cc185de9","tw-7.json":"a8955d4d2fef","tw-8.json":"4c09144bc072","tw-9.json":"90c6a5fb0381","tw.json":"407c7c85c45f","w-0.json":"398468fb7f10","w-1.json":"c8c0a2af46e1","w-10.json":"8067cad6479d","w-11.json":"77fd8e2117fb","w-12.json":"c76a738cdc4b","w-13.json":"5f1214a92443","w-14.json":"585cc1412b9e","w-15.json":"e2f05b705018","w-16.json":"6171750426a7","w-17.json":"8f209844c0ef","w-18.json":"9683b5b43e7f","w-19.json":"65860dc9826b","w-2.json":"324c056a0151","w-20.json":"1ba7b337261c","w-21.json":"e73e784ddbcc","w-22.json":"cc623b3cee4c","w-23.json":"9c25d98ec1d0","w-24.json":"6e2f8b091584","w-25.json":"f4d381a52f3f","w-26.json":"38e8f0aa4fd2","w-27.json":"d565986577ff","w-28.json":"ffbae0dd87f6","w-29.json":"42d89a6286f1","w-3.json":"9301c6962941","w-30.json":"db810af6748e","w-31.json":"c1d4c9395230","w-32.json":"fe0d917c62e3","w-33.json":"4d7f4a47d230","w-34.json":"48a80c8d8ab5","w-35.json":"d87286f7082c","w-36.json":"f0ffcd1c34d7","w-4.json":"772b156cb3c6","w-5.json":"6892cae8b6e4","w-6.json":"f1578bec1fc7","w-7.json":"4b1e57167e0d","w-8.json":"a9f8aa2ca090","w-9.json":"5095bb2ef812","world.json":"8745725f1287"}, HOME = new URL('./', self.location).href, PAGE = 'index.html', BOX = 'travel';
async function grab(f) {
  const c = await caches.open(BOX), k = HOME + f + '?' + FILES[f], hit = await c.match(k); if (hit) return hit;
  const r = await fetch(k, {cache: 'no-store'}); if (!r.ok) throw new Error(f + ' ' + r.status);
  const b = await r.arrayBuffer(), id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
  if (id !== FILES[f]) throw new Error(f + ' 還不是這一版');
  await c.put(k, new Response(b, {headers: {'Content-Type': r.headers.get('content-type') ?? 'application/octet-stream'}})).catch(() => {});
  return new Response(b, {headers: {'Content-Type': r.headers.get('content-type') ?? 'application/octet-stream'}});
}
self.addEventListener('install', e => e.waitUntil(Promise.all([PAGE, 'tw.json', 'icon-192.png'].map(grab)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(BOX), on = new Set(Object.entries(FILES).map(([f, id]) => HOME + f + '?' + id));
  for (const r of await c.keys()) if (!on.has(r.url)) await c.delete(r); await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'all') e.waitUntil((async () => { for (const f in FILES) await grab(f).catch(() => {}); })()); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(HOME)) return; const f = e.request.url.slice(HOME.length).replace(/[?#].*$/, '') || PAGE;
  if (Object.hasOwn(FILES, f)) e.respondWith(grab(f).catch(() => fetch(e.request)));
});
