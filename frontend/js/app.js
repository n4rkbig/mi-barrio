// js/app.js
// Inicialización general y enlace de eventos de toda la plataforma.

document.addEventListener('DOMContentLoaded', () => {
  Auth.init();
  UI.renderAuthBar();
  UI.renderCarousel();
  UI.showView('home');

  // Navegación principal
  document.querySelectorAll('[data-view]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      UI.showView(link.dataset.view);
    });
  });
  document.querySelectorAll('[data-goto]').forEach(btn => {
    btn.addEventListener('click', () => UI.showView(btn.dataset.goto));
  });
  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  // Carrusel
  document.getElementById('carouselNext').addEventListener('click', () => UI.carouselNext());
  document.getElementById('carouselPrev').addEventListener('click', () => UI.carouselPrev());
  setInterval(() => UI.carouselNext(), 6000);

  // Cierre genérico de modales
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => UI.closeModal(btn.dataset.closeModal));
  });
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      let downOnOverlay = false;
      overlay.addEventListener('mousedown', (e) => { downOnOverlay = (e.target === overlay); });
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay && downOnOverlay) overlay.classList.remove('active');
        downOnOverlay = false;
      });
    });

  // ===== AUTH =====
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.authTab === 'login' ? 'formLogin' : 'formRegister').classList.add('active');
    });
  });

  document.getElementById('formLogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const user = await Auth.login(fd.get('email'), fd.get('password'));
      UI.closeModal('modalAuth');
      UI.renderAuthBar();
      UI.toast(`Bienvenido/a, ${user.nombre}.`, 'success');
      if (user.role === 'admin') UI.showView('admin');
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  document.getElementById('formRegister').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    try {
      const user = await Auth.register(payload);
      UI.closeModal('modalAuth');
      UI.renderAuthBar();
      UI.toast(`Cuenta creada. ¡Bienvenido/a, ${user.nombre}!`, 'success');
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // ===== REPORTES: nuevo reporte de imperfección de la ciudad =====
  document.getElementById('btnNuevoReporte').addEventListener('click', () => {
    if (!Auth.requireLogin()) return;
    const form = document.getElementById('formNuevoReporte');
    form.reset();
    if (ReportesModule.clickedLatLng) {
      form.lat.value = ReportesModule.clickedLatLng.lat.toFixed(6);
      form.lng.value = ReportesModule.clickedLatLng.lng.toFixed(6);
    }
    UI.openModal('modalNuevoReporte');
  });

  document.getElementById('formNuevoReporte').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Api.createReport(new FormData(e.target));
      UI.closeModal('modalNuevoReporte');
      UI.toast('Reporte publicado en Reportes.', 'success');
      ReportesModule.load();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // ===== VIDAS EN RIESGO: nuevo reporte de mascota o persona =====
  document.getElementById('btnNuevaVida').addEventListener('click', () => {
    if (!Auth.requireLogin()) return;
    const form = document.getElementById('formNuevaVida');
    form.reset();
    if (RiesgoModule.clickedLatLng) {
      form.lat.value = RiesgoModule.clickedLatLng.lat.toFixed(6);
      form.lng.value = RiesgoModule.clickedLatLng.lng.toFixed(6);
    }
    UI.openModal('modalNuevaVida');
  });

  document.getElementById('formNuevaVida').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Api.createReport(new FormData(e.target));
      UI.closeModal('modalNuevaVida');
      UI.toast('Alerta publicada en Vidas en Riesgo.', 'success');
      RiesgoModule.load();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // Cierre de caso: se usa tanto desde Reportes (imperfecciones) como desde
  // Vidas en Riesgo (mascotas/personas); refrescamos ambos mapas por simplicidad.
  document.getElementById('formCerrarCaso').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const reportId = fd.get('report_id');
    try {
      await Api.cerrarCaso(reportId, fd);
      UI.closeModal('modalCerrarCaso');
      UI.toast('Caso actualizado correctamente.', 'success');
      ReportesModule.load();
      RiesgoModule.load();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // ===== FEED: nueva publicación =====
  document.getElementById('btnNuevoPost').addEventListener('click', () => {
    if (!Auth.requireLogin()) return;
    document.getElementById('formNuevoPost').reset();
    UI.openModal('modalNuevoPost');
  });

  document.getElementById('formNuevoPost').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await Api.createPost(new FormData(e.target));
      UI.closeModal('modalNuevoPost');
      UI.toast('Publicación compartida en Explorar.', 'success');
      FeedModule.load();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // ===== TRANSPARENCIA =====
  document.getElementById('filtroBusqueda').addEventListener('input', debounce(() => TransparenciaModule.load(), 350));
  document.getElementById('filtroMacrodistrito').addEventListener('change', () => TransparenciaModule.load());
  document.getElementById('filtroEstado').addEventListener('change', () => TransparenciaModule.load());
  document.getElementById('btnDescargarPdfPublico').addEventListener('click', () => TransparenciaModule.descargarPdf());

  // ===== SUGERENCIAS =====
  document.getElementById('formSugerencia').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!Auth.requireLogin()) return;
    const fd = new FormData(e.target);
    try {
      await Api.crearSugerencia(Object.fromEntries(fd.entries()));
      e.target.reset();
      UI.toast('Sugerencia enviada a la Alcaldía. ¡Gracias por participar!', 'success');
      SugerenciasModule.load();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  // ===== ADMIN =====
  document.querySelectorAll('.admin-tab').forEach(tab => {
    tab.addEventListener('click', () => AdminModule.switchTab(tab.dataset.adminTab));
  });

  document.getElementById('btnNuevoUsuario').addEventListener('click', () => AdminModule.openUsuarioModal(null));

  document.getElementById('formUsuario').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    try {
      if (payload.id) {
        await Api.adminEditarUsuario(payload.id, payload);
        UI.toast('Usuario actualizado.', 'success');
      } else {
        await Api.adminCrearUsuario(payload);
        UI.toast('Usuario creado.', 'success');
      }
      UI.closeModal('modalUsuario');
      AdminModule.loadUsuarios();
    } catch (err) { UI.toast(err.message, 'error'); }
  });

  document.querySelectorAll('[data-periodo]').forEach(btn => {
    btn.addEventListener('click', () => AdminModule.descargarPdfEjecutivo(btn.dataset.periodo));
  });
});

function debounce(fn, delay) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}
