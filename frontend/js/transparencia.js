// js/transparencia.js
// Transparencia Pública: tabla dinámica con buscador y exportación a PDF.
const TransparenciaModule = {
  async load() {
    const q = document.getElementById('filtroBusqueda').value;
    const macrodistrito = document.getElementById('filtroMacrodistrito').value;
    const estado = document.getElementById('filtroEstado').value;
    try {
      const { rows } = await Api.getTransparencia({ q, macrodistrito, estado });
      this.render(rows);
    } catch (e) { UI.toast(e.message, 'error'); }
  },

  render(rows) {
    const tbody = document.querySelector('#tablaTransparencia tbody');
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#888;">No se encontraron incidencias con estos filtros.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${r.titulo}</td>
        <td>${r.categoria}</td>
        <td>${r.macrodistrito}</td>
        <td><span class="pill badge-${r.estado}">${UI.estadoLabel(r.estado)}</span></td>
        <td>${r.votos}</td>
        <td>${new Date(r.created_at).toLocaleDateString('es-BO')}</td>
      </tr>
    `).join('');
  },

  descargarPdf() {
    const q = document.getElementById('filtroBusqueda').value;
    const macrodistrito = document.getElementById('filtroMacrodistrito').value;
    const estado = document.getElementById('filtroEstado').value;
    const url = Api.pdfTransparenciaUrl({ q, macrodistrito, estado });
    window.open(url, '_blank');
  }
};
