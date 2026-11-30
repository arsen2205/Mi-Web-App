const CACHE = 'miapp-v1';

// Lista de archivos a guardar para uso offline
const ARCHIVOS = [
'./',
'./index.html',
'./manifest.json',
'./icono-192.png',
'./icono-512.png'
// Si tu HTML usa CSS, JS o imágenes propios, agrégalos aquí:
// './estilo.css',
// './script.js',
// './imagenes/foto.jpg'
];

// Instalación: descarga y guarda todos los archivos
self.addEventListener('install', event => {
event.waitUntil(
caches.open(CACHE).then(cache => {
console.log('Guardando archivos en caché...');
return cache.addAll(ARCHIVOS);
}).then(() => self.skipWaiting())
);
});

// Activación: borra cachés viejos
self.addEventListener('activate', event => {
event.waitUntil(
caches.keys().then(keys =>
Promise.all(
keys.filter(k => k !== CACHE).map(k => caches.delete(k))
)
).then(() => self.clients.claim())
);
});

// Fetch: sirve desde caché, si no está va a la red
self.addEventListener('fetch', event => {
event.respondWith(
caches.match(event.request).then(respuesta => {
if (respuesta) return respuesta;
return fetch(event.request).then(resp => {
// Guarda dinámicamente lo que se vaya pidiendo
if (resp && resp.status === 200) {
const copia = resp.clone();
caches.open(CACHE).then(c => c.put(event.request, copia));
}
return resp;
}).catch(() => {
// Si falla y es navegación, devuelve el index cacheado
if (event.request.mode === 'navigate') {
return caches.match('./index.html');
}
});
})
);
});