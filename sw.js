// Lưu trang để mở được khi không có mạng. BAN do tools\tao_ban_web.ps1 tự ghi.
const BAN = 'rune-english-20261226-181536';
const TEP = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(BAN).then(c => c.addAll(TEP)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // chỉ xóa bản cũ của game này: các trang khác cùng địa chỉ github.io dùng chung kho lưu
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(x => x.startsWith('rune-english-') && x !== BAN).map(x => caches.delete(x))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Có mạng thì lấy bản mới, mất mạng thì dùng bản đã lưu
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && r.status === 200) { const b = r.clone(); caches.open(BAN).then(c => c.put(e.request, b)); }
    return r;
  }).catch(() => caches.open(BAN).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || c.match('index.html')))));
});
