// js/sugerencias.js
// Buzón de Sugerencias y Mejoras Urbanas (vista del vecino).
const SugerenciasModule = {
  async load() {
    const box = document.getElementById('misSugerencias');
    if (!Auth.isLoggedIn()) {
      box.innerHTML = '<p style="color:#888;">Inicia sesión para ver tus sugerencias enviadas.</p>';
      return;
    }
    try {
      const { suggestions } = await Api.getSugerencias();
      box.innerHTML = suggestions.length
        ? suggestions.map(s => `
          <div class="suggestion-item">
            <h4>${s.titulo}</h4>
            <p>${s.contenido}</p>
            <small>${s.macrodistrito || ''} · Estado: ${s.estado} · ${new Date(s.created_at).toLocaleDateString('es-BO')}</small>
          </div>
        `).join('')
        : '<p style="color:#888;">Aún no has enviado sugerencias.</p>';
    } catch (e) { UI.toast(e.message, 'error'); }
  }
};
