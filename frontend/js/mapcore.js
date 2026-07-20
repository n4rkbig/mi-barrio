// js/mapcore.js
// Utilidades compartidas por los mapas de "Reportes" y "Vidas en Riesgo".
const MapCore = {
  // Resuelve una URL de imagen: si ya es absoluta (http/https, como las imágenes
  // de prueba del seed) se usa tal cual; si es relativa (subida por el usuario,
  // ej. "/uploads/xxx.jpg") se antepone la URL del backend.
  resolveImage(url) {
    if (!url) return null;
    return /^https?:\/\//i.test(url) ? url : CONFIG.UPLOADS_BASE + url;
  },

  makeIcon(color) {
    return L.divIcon({
      className: 'custom-pin',
      html: `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 22],
      popupAnchor: [0, -22]
    });
  },

  createMap(divId) {
    const map = L.map(divId).setView(CONFIG.LA_PAZ_CENTER, CONFIG.LA_PAZ_ZOOM);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    return map;
  }
};
