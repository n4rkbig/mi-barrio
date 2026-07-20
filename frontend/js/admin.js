// js/admin.js
// Panel Interno de la Alcaldía (Backoffice).
const AdminModule = {
  charts: {},

  load() {
    this.loadDashboard();
    this.loadUsuarios();
    this.loadSugerencias();
  },

  switchTab(tab) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.toggle('active', t.dataset.adminTab === tab));
    document.querySelectorAll('.admin-panel').forEach(p => p.classList.toggle('active', p.id === `admin-${tab}`));
  },

  async loadDashboard() {
    try {
      const { stats, topMacrodistritos, porDia } = await Api.adminDashboard();
      this.renderCharts(stats, topMacrodistritos, porDia);
    } catch (e) { UI.toast(e.message, 'error'); }
  },

  renderCharts(stats, topMacrodistritos, porDia) {
    Object.values(this.charts).forEach(c => c.destroy());

    this.charts.eficiencia = new Chart(document.getElementById('chartEficiencia'), {
      type: 'doughnut',
      data: {
        labels: [`Pendientes (${stats.naranja})`, `Reparados (${stats.verde})`],
        datasets: [{ data: [stats.naranja, stats.verde], backgroundColor: ['#F2811D', '#1F9D55'] }]
      },
      options: { plugins: { legend: { position: 'bottom' } } }
    });

    this.charts.solidaridad = new Chart(document.getElementById('chartSolidaridad'), {
      type: 'doughnut',
      data: {
        labels: [`Activas (${stats.rojo})`, `Resueltas (${stats.azul})`],
        datasets: [{ data: [stats.rojo, stats.azul], backgroundColor: ['#E63946', '#1D8FE1'] }]
      },
      options: { plugins: { legend: { position: 'bottom' } } }
    });

    this.charts.macrodistritos = new Chart(document.getElementById('chartMacrodistritos'), {
      type: 'bar',
      data: {
        labels: topMacrodistritos.map(m => m.macrodistrito),
        datasets: [{ label: 'Incidencias', data: topMacrodistritos.map(m => m.total), backgroundColor: '#0B3D91' }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });

    this.charts.porDia = new Chart(document.getElementById('chartPorDia'), {
      type: 'line',
      data: {
        labels: porDia.map(d => d.fecha),
        datasets: [{ label: 'Reportes por día', data: porDia.map(d => d.total), borderColor: '#F2B705', backgroundColor: 'rgba(242,183,5,0.2)', fill: true, tension: 0.3 }]
      },
      options: { scales: { y: { beginAtZero: true } } }
    });
  },

  async loadUsuarios() {
    try {
      const { usuarios } = await Api.adminUsuarios();
      const tbody = document.querySelector('#tablaUsuarios tbody');
      tbody.innerHTML = usuarios.map(u => `
        <tr>
          <td>${u.nombre}</td>
          <td>${u.ci || '—'}</td>
          <td>${u.email}</td>
          <td>${u.role === 'admin' ? 'Administrador' : 'Vecino'}</td>
          <td>${u.macrodistrito || '—'}</td>
          <td><span class="pill" style="background:${u.status === 'activo' ? '#d5f2e0' : '#fbdadd'};color:${u.status === 'activo' ? '#106b38' : '#a3202c'};">${u.status}</span></td>
          <td style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            <button class="btn btn-small btn-outline" style="color:#0B3D91;border-color:#0B3D91;" data-edit-user="${u.id}">Editar</button>
            <button class="btn btn-small ${u.status === 'activo' ? 'btn-danger' : 'btn-primary'}" data-toggle-user="${u.id}" data-status="${u.status}">
              ${u.status === 'activo' ? 'Suspender' : 'Reactivar'}
            </button>
          </td>
        </tr>
      `).join('');

      tbody.querySelectorAll('[data-edit-user]').forEach(btn => {
        btn.addEventListener('click', () => {
          const u = usuarios.find(x => x.id == btn.dataset.editUser);
          this.openUsuarioModal(u);
        });
      });
      tbody.querySelectorAll('[data-toggle-user]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const nuevoEstado = btn.dataset.status === 'activo' ? 'suspendido' : 'activo';
          try {
            await Api.adminCambiarEstadoUsuario(btn.dataset.toggleUser, nuevoEstado);
            UI.toast('Estado de usuario actualizado.', 'success');
            this.loadUsuarios();
          } catch (e) { UI.toast(e.message, 'error'); }
        });
      });
    } catch (e) { UI.toast(e.message, 'error'); }
  },

  openUsuarioModal(usuario) {
    const form = document.getElementById('formUsuario');
    form.reset();
    document.getElementById('modalUsuarioTitulo').textContent = usuario ? 'Editar Usuario' : 'Nuevo Usuario';
    form.id.value = usuario?.id || '';
    if (usuario) {
      form.nombre.value = usuario.nombre;
      form.ci.value = usuario.ci || '';
      form.email.value = usuario.email;
      form.role.value = usuario.role;
      form.macrodistrito.value = usuario.macrodistrito || '';
      form.email.disabled = true;
    } else {
      form.email.disabled = false;
    }
    UI.openModal('modalUsuario');
  },

  async loadSugerencias() {
    try {
      const { sugerencias } = await Api.adminSugerencias();
      const tbody = document.querySelector('#tablaSugerenciasAdmin tbody');
      tbody.innerHTML = sugerencias.map(s => `
        <tr>
          <td>${s.titulo}</td>
          <td>${s.autor_nombre}</td>
          <td>${s.macrodistrito || '—'}</td>
          <td>
            <select data-sugerencia-estado="${s.id}">
              <option value="pendiente" ${s.estado === 'pendiente' ? 'selected' : ''}>Pendiente</option>
              <option value="revisado" ${s.estado === 'revisado' ? 'selected' : ''}>Revisado</option>
              <option value="archivado" ${s.estado === 'archivado' ? 'selected' : ''}>Archivado</option>
            </select>
          </td>
          <td>${s.contenido.slice(0, 60)}${s.contenido.length > 60 ? '…' : ''}</td>
        </tr>
      `).join('');

      tbody.querySelectorAll('[data-sugerencia-estado]').forEach(sel => {
        sel.addEventListener('change', async () => {
          try {
            await Api.adminActualizarSugerencia(sel.dataset.sugerenciaEstado, sel.value);
            UI.toast('Sugerencia actualizada.', 'success');
          } catch (e) { UI.toast(e.message, 'error'); }
        });
      });
    } catch (e) { UI.toast(e.message, 'error'); }
  },

  async descargarPdfEjecutivo(periodo) {
    try {
      const res = await fetch(Api.adminPdfUrl(periodo), {
        headers: { Authorization: `Bearer ${Api.token()}` }
      });
      if (!res.ok) throw new Error('No se pudo generar el reporte ejecutivo.');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reporte-ejecutivo-${periodo}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) { UI.toast(e.message, 'error'); }
  }
};
