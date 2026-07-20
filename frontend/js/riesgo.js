// js/riesgo.js
// Pestaña "Vidas en Riesgo": un único punto para ubicar la zona donde se perdió
// o fue vista por última vez una mascota o persona. Rojo = en riesgo, azul = ayudada.
const RiesgoModule = {
  map: null,
  markers: [],
  clickedLatLng: null,

  colorFor(estado) {
    return estado === 'azul' ? '#1D8FE1' : '#E63946';
  },

  ensureRendered() {
    if (!this.map) {
      this.map = MapCore.createMap('mapRiesgo');
      this.map.on('click', (e) => {
        this.clickedLatLng = e.latlng;
        UI.toast(`Zona marcada: ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`, 'success');
      });
    } else {
      setTimeout(() => this.map.invalidateSize(), 200);
    }
    this.load();
  },

  async load() {
    try {
      const { reports } = await Api.getReports({ tipo: 'emergencia' });
      this.renderMarkers(reports);
    } catch (e) { UI.toast(e.message, 'error'); }
  },

  renderMarkers(reports) {
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];

    reports.forEach(r => {
      const marker = L.marker([r.lat, r.lng], { icon: MapCore.makeIcon(this.colorFor(r.estado)) }).addTo(this.map);
      marker.bindPopup(this.popupContent(r));
      marker.on('popupopen', () => this.bindPopupActions(r));
      this.markers.push(marker);
    });
  },

  popupContent(r) {
    const ayudado = r.estado === 'azul';
    const imgRef = MapCore.resolveImage(r.imagen_antes);
    const imgUpdate = MapCore.resolveImage(r.imagen_despues);

    let media = imgRef ? `<img src="${imgRef}" alt="Foto de referencia" style="width:100%;border-radius:8px;margin:0.4rem 0;max-height:140px;object-fit:cover;" />` : '';
    if (ayudado && imgUpdate) {
      media += `<p style="font-size:0.75rem;color:#0b5aa0;font-weight:600;margin-top:0.3rem;">✅ Actualización — ya fue ayudado/a:</p>
        <img src="${imgUpdate}" alt="Actualización" style="width:100%;border-radius:8px;margin:0.3rem 0;max-height:120px;object-fit:cover;" />`;
    }

    let actions = '';
    if (!ayudado) {
      actions += `<span style="font-size:0.78rem;color:#a3202c;font-weight:600;">📍 Punto de ubicación aproximada donde se perdió / fue visto por última vez</span>`;
    }
    if (Auth.isAdmin() && !ayudado) {
      actions += `<div style="margin-top:0.5rem;"><button class="btn btn-small btn-primary" data-cerrar-vida="${r.id}">Marcar como Ayudado/a</button></div>`;
    }

    return `
      <div style="min-width:220px;">
        <span class="post-badge ${ayudado ? 'badge-azul' : 'badge-rojo'}">${ayudado ? 'Ayudado/a' : 'En riesgo'}</span>
        <h4 style="margin:0.4rem 0 0.2rem;">${r.titulo}</h4>
        ${media}
        <p style="font-size:0.82rem; color:#555;">${r.descripcion || ''}</p>
        <p style="font-size:0.75rem; color:#888;">📍 ${r.macrodistrito} · ${r.categoria}</p>
        <div class="popup-actions">${actions}</div>
      </div>
    `;
  },

  bindPopupActions(r) {
    document.querySelectorAll(`[data-cerrar-vida="${r.id}"]`).forEach(btn => {
      btn.addEventListener('click', () => this.openCerrarCaso(r));
    });
  },

  openCerrarCaso(r) {
    document.querySelector('#formCerrarCaso [name="report_id"]').value = r.id;
    document.getElementById('labelFotoCierre').firstChild.textContent = 'Foto que confirme la ayuda / rescate (obligatoria) ';
    document.getElementById('cerrarCasoInfo').textContent = `Marcando como ayudado/a: "${r.titulo}". Sube una foto que confirme el rescate o reencuentro.`;
    UI.openModal('modalCerrarCaso');
  }
};
