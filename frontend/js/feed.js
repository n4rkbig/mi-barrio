// js/feed.js
// Pestaña "Explorar" — feed social comunitario.
const FeedModule = {
  async load() {
    const container = document.getElementById('feedContainer');
    container.innerHTML = '<p style="text-align:center; color:#888;">Cargando publicaciones...</p>';
    try {
      const { posts } = await Api.getPosts();
      this.render(posts);
    } catch (e) {
      container.innerHTML = `<p style="text-align:center; color:#a3202c;">${e.message}</p>`;
    }
  },

  render(posts) {
    const container = document.getElementById('feedContainer');
    if (posts.length === 0) {
      container.innerHTML = '<p style="text-align:center; color:#888;">Aún no hay publicaciones. ¡Sé el primero en compartir algo!</p>';
      return;
    }
    container.innerHTML = posts.map(p => this.cardHtml(p)).join('');

    posts.forEach(p => {
      document.querySelectorAll(`[data-reaction-post="${p.id}"]`).forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!Auth.requireLogin()) return;
          try {
            await Api.reaccionar(p.id, btn.dataset.tipo);
            this.load();
          } catch (e) { UI.toast(e.message, 'error'); }
        });
      });

      const toggleBtn = document.querySelector(`[data-toggle-comments="${p.id}"]`);
      toggleBtn?.addEventListener('click', () => this.toggleComments(p.id));

      const form = document.querySelector(`[data-comment-form="${p.id}"]`);
      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!Auth.requireLogin()) return;
        const input = form.querySelector('input');
        if (!input.value.trim()) return;
        try {
          await Api.comentar(p.id, input.value.trim());
          input.value = '';
          this.loadComments(p.id);
        } catch (err) { UI.toast(err.message, 'error'); }
      });
    });
  },

  cardHtml(p) {
    const iniciales = p.autor_nombre.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();
    const badge = p.reporte_estado ? `<span class="post-badge badge-${p.reporte_estado}">${UI.estadoLabel(p.reporte_estado)}</span>` : '';
    const totalReacciones = Object.values(p.reacciones).reduce((a, b) => a + b, 0);
    return `
      <article class="post-card">
        <div class="post-header">
          <div class="post-avatar">${iniciales}</div>
          <div class="post-meta">
            <strong>${p.autor_nombre}</strong>
            <small>${p.autor_macrodistrito || p.macrodistrito || ''} · ${new Date(p.created_at).toLocaleString('es-BO')}</small>
          </div>
          ${badge}
        </div>
        <div class="post-body">
          ${p.reporte_titulo ? `<p style="font-size:0.8rem;color:#888;">Vinculado al reporte: <strong>${p.reporte_titulo}</strong></p>` : ''}
          <p>${p.contenido || ''}</p>
          ${p.imagen ? `<img src="${MapCore.resolveImage(p.imagen)}" alt="Publicación" />` : ''}
        </div>
        <div class="post-actions">
          <button class="reaction-btn" data-reaction-post="${p.id}" data-tipo="me_gusta">👍 Me Gusta (${p.reacciones.me_gusta})</button>
          <button class="reaction-btn" data-reaction-post="${p.id}" data-tipo="me_importa">❤️ Me Importa (${p.reacciones.me_importa})</button>
          <button class="reaction-btn" data-reaction-post="${p.id}" data-tipo="entristece">😢 Entristece (${p.reacciones.entristece})</button>
          <button class="reaction-btn" data-reaction-post="${p.id}" data-tipo="apoyar">🤝 Apoyar (${p.reacciones.apoyar})</button>
          <button class="reaction-btn" data-toggle-comments="${p.id}">💬 Comentarios (${p.comentarios})</button>
        </div>
        <div class="comments-box hidden" id="comments-${p.id}">
          <div id="comments-list-${p.id}"></div>
          <form class="comment-form" data-comment-form="${p.id}">
            <input type="text" placeholder="Escribe un comentario..." />
            <button class="btn btn-small btn-primary" type="submit">Enviar</button>
          </form>
        </div>
      </article>
    `;
  },

  async toggleComments(postId) {
    const box = document.getElementById(`comments-${postId}`);
    box.classList.toggle('hidden');
    if (!box.classList.contains('hidden')) this.loadComments(postId);
  },

  async loadComments(postId) {
    try {
      const { comentarios } = await Api.getComentarios(postId);
      const list = document.getElementById(`comments-list-${postId}`);
      list.innerHTML = comentarios.map(c => `
        <div class="comment-item"><strong>${c.autor_nombre}:</strong> ${c.contenido}</div>
      `).join('') || '<p style="font-size:0.82rem;color:#999;">Sin comentarios todavía.</p>';
    } catch (e) { UI.toast(e.message, 'error'); }
  }
};
