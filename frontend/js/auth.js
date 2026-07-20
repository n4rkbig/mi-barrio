// js/auth.js
// Manejo de sesión de usuario (vecino o administrador) en el cliente.
const Auth = {
  user: null,

  init() {
    const saved = localStorage.getItem('mibarrio_user');
    if (saved) this.user = JSON.parse(saved);
  },

  isLoggedIn() { return !!this.user; },
  isAdmin() { return this.user?.role === 'admin'; },

  setSession(user, token) {
    this.user = user;
    localStorage.setItem('mibarrio_user', JSON.stringify(user));
    localStorage.setItem('mibarrio_token', token);
  },

  logout() {
    this.user = null;
    localStorage.removeItem('mibarrio_user');
    localStorage.removeItem('mibarrio_token');
    UI.renderAuthBar();
    UI.showView('home');
    UI.toast('Sesión cerrada correctamente.', 'success');
  },

  async login(email, password) {
    const { user, token } = await Api.login(email, password);
    this.setSession(user, token);
    return user;
  },

  async register(payload) {
    const { user, token } = await Api.register(payload);
    this.setSession(user, token);
    return user;
  },

  requireLogin() {
    if (!this.isLoggedIn()) {
      UI.openModal('modalAuth');
      UI.toast('Debes iniciar sesión para continuar.', 'error');
      return false;
    }
    return true;
  }
};
