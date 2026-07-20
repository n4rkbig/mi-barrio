// js/api.js
// Capa de acceso a la API REST del backend.
const Api = {
  token() { return localStorage.getItem('mibarrio_token'); },

  async request(path, { method = 'GET', body, isFormData = false } = {}) {
    const headers = {};
    const token = this.token();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isFormData && body) headers['Content-Type'] = 'application/json';

    const res = await fetch(`${CONFIG.API_BASE}${path}`, {
      method,
      headers,
      body: isFormData ? body : (body ? JSON.stringify(body) : undefined)
    });

    let data = {};
    try { data = await res.json(); } catch (e) { /* respuestas vacías (204) */ }

    if (!res.ok) {
      throw new Error(data.error || 'Ocurrió un error al comunicarse con el servidor.');
    }
    return data;
  },

  // Auth
  login(email, password) { return this.request('/auth/login', { method: 'POST', body: { email, password } }); },
  register(payload) { return this.request('/auth/register', { method: 'POST', body: payload }); },
  me() { return this.request('/auth/me'); },

  // Reportes / Mapa
  getReports(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/reports${qs ? '?' + qs : ''}`);
  },
  createReport(formData) { return this.request('/reports', { method: 'POST', body: formData, isFormData: true }); },
  votarReporte(id) { return this.request(`/reports/${id}/votar`, { method: 'POST' }); },
  cerrarCaso(id, formData) { return this.request(`/reports/${id}/cerrar`, { method: 'PUT', body: formData, isFormData: true }); },

  // Feed
  getPosts() { return this.request('/posts'); },
  createPost(formData) { return this.request('/posts', { method: 'POST', body: formData, isFormData: true }); },
  reaccionar(postId, tipo) { return this.request(`/posts/${postId}/reaccionar`, { method: 'POST', body: { tipo } }); },
  getComentarios(postId) { return this.request(`/posts/${postId}/comentarios`); },
  comentar(postId, contenido) { return this.request(`/posts/${postId}/comentarios`, { method: 'POST', body: { contenido } }); },

  // Transparencia
  getTransparencia(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this.request(`/transparencia${qs ? '?' + qs : ''}`);
  },
  pdfTransparenciaUrl(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return `${CONFIG.API_BASE}/transparencia/pdf${qs ? '?' + qs : ''}`;
  },

  // Sugerencias
  getSugerencias() { return this.request('/sugerencias'); },
  crearSugerencia(payload) { return this.request('/sugerencias', { method: 'POST', body: payload }); },

  // Admin
  adminUsuarios() { return this.request('/admin/usuarios'); },
  adminCrearUsuario(payload) { return this.request('/admin/usuarios', { method: 'POST', body: payload }); },
  adminEditarUsuario(id, payload) { return this.request(`/admin/usuarios/${id}`, { method: 'PUT', body: payload }); },
  adminCambiarEstadoUsuario(id, status) { return this.request(`/admin/usuarios/${id}/estado`, { method: 'PATCH', body: { status } }); },
  adminEliminarUsuario(id) { return this.request(`/admin/usuarios/${id}`, { method: 'DELETE' }); },
  adminSugerencias() { return this.request('/admin/sugerencias'); },
  adminActualizarSugerencia(id, estado) { return this.request(`/admin/sugerencias/${id}`, { method: 'PATCH', body: { estado } }); },
  adminDashboard() { return this.request('/admin/dashboard'); },
  adminPdfUrl(periodo) { return `${CONFIG.API_BASE}/admin/reportes/pdf?periodo=${periodo}`; }
};
