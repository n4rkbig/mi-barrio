// js/reportes.js
// Pestaña "Reportes": imperfecciones de la ciudad. Solo dos estados visibles:
// rojo (no resuelto) y verde (resuelto, con comparativa antes/después).
const ReportesModule = {
  map: null,
  markers: [],
  clickedLatLng: null,

  colorFor(estado) {
    // "naranja" (guardado así en la base de datos) se muestra en rojo = no resuelto.
    return estado === 'verde' ? '#1F9D55' : '#E63946';
  },

  ensureRendered() {
    if (!this.map) {
      this.map = MapCore.createMap('mapReportes');
      this.map.on('click', (e) => {
        this.clickedLatLng = e.latlng;
        UI.toast(`Coordenadas capturadas: ${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`, 'success');
      });
    } else {
      setTimeout(() => this.map.invalidateSize(), 200);
    }
    this.load();
  },

  async load() {
    try {
      const { reports } = await Api.getReports({ tipo: 'infraestructura' });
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
    const resuelto = r.estado === 'verde';
    const imgAntes = MapCore.resolveImage(r.imagen_antes);
    let media = '';
    if (resuelto && r.imagen_antes && r.imagen_despues) {
      media = `<img src="${imgAntes}" alt="Ejemplo" style="width:100%;border-radius:8px;margin:0.4rem 0;max-height:140px;object-fit:cover;" />`;
    } else if (imgAntes) {
      media = `<img src="${imgAntes}" alt="Ejemplo" style="width:100%;border-radius:8px;margin:0.4rem 0;max-height:140px;object-fit:cover;" />`;
    }

    let actions = '';
    if (!resuelto) {
      actions += `<button class="btn btn-small btn-primary" data-votar="${r.id}">👍 Me pasa lo mismo (${r.votos})</button>`;
    }
    if (resuelto && r.imagen_antes && r.imagen_despues) {
      actions += `<button class="btn btn-small btn-outline" data-antesdespues="${r.id}" style="color:#0B3D91;border-color:#0B3D91;">Ver Antes/Después</button>`;
    }
    if (Auth.isAdmin() && !resuelto) {
      actions += `<button class="btn btn-small btn-danger" data-cerrar="${r.id}">Marcar como Resuelto</button>`;
    }

    return `
      <div style="min-width:220px;">
        <span class="post-badge ${resuelto ? 'badge-verde' : 'badge-rojo'}">${resuelto ? 'Resuelto' : 'No resuelto'}</span>
        <h4 style="margin:0.4rem 0 0.2rem;">${r.titulo}</h4>
        ${media}
        <p style="font-size:0.82rem; color:#555;">${r.descripcion || ''}</p>
        <p style="font-size:0.75rem; color:#888;">📍 ${r.macrodistrito} · ${r.categoria}</p>
        <div class="popup-actions">${actions}</div>
      </div>
    `;
  },

  bindPopupActions(r) {
    document.querySelectorAll(`[data-votar="${r.id}"]`).forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!Auth.requireLogin()) return;
        try {
          await Api.votarReporte(r.id);
          UI.toast('¡Gracias por confirmar este reporte!', 'success');
          this.load();
        } catch (e) { UI.toast(e.message, 'error'); }
      });
    });
    document.querySelectorAll(`[data-antesdespues="${r.id}"]`).forEach(btn => {
      btn.addEventListener('click', () => this.openAntesDespues(r));
    });
    document.querySelectorAll(`[data-cerrar="${r.id}"]`).forEach(btn => {
      btn.addEventListener('click', () => this.openCerrarCaso(r));
    });
  },

  openAntesDespues(r) {
    document.getElementById('antesDespuesTitulo').textContent = r.titulo;
    document.getElementById('imgAntes').src = MapCore.resolveImage(r.imagen_antes);
    document.getElementById('imgDespues').src = MapCore.resolveImage(r.imagen_despues);
    document.getElementById('adRangeSlider').value = 50;
    document.querySelector('.ad-antes').style.clipPath = 'inset(0 50% 0 0)';
    UI.openModal('modalAntesDespues');
  },

  openCerrarCaso(r) {
    document.querySelector('#formCerrarCaso [name="report_id"]').value = r.id;
    document.getElementById('labelFotoCierre').firstChild.textContent = 'Foto de respaldo de la solución (obligatoria) ';
    document.getElementById('cerrarCasoInfo').textContent = `Marcando como resuelto: "${r.titulo}". Sube una foto que confirme la reparación.`;
    UI.openModal('modalCerrarCaso');
  }
};
