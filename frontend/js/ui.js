// js/ui.js
// Utilidades de interfaz: navegación entre vistas, modales, notificaciones y carrusel.
const UI = {
  showView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${name}`)?.classList.add('active');
    document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.view === name));
    document.getElementById('navLinks').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name === 'reportes') ReportesModule.ensureRendered();
    if (name === 'riesgo') RiesgoModule.ensureRendered();
    if (name === 'feed') FeedModule.load();
    if (name === 'transparencia') TransparenciaModule.load();
    if (name === 'sugerencias') SugerenciasModule.load();
    if (name === 'admin') {
      if (!Auth.isAdmin()) { this.showView('home'); this.toast('Acceso restringido a administradores.', 'error'); return; }
      AdminModule.load();
    }
  },

  openModal(id) { document.getElementById(id).classList.add('active'); },
  closeModal(id) { document.getElementById(id).classList.remove('active'); },

  toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  },

  renderAuthBar() {
    const bar = document.getElementById('navbarAuth');
    if (Auth.isLoggedIn()) {
      bar.innerHTML = `
        <span style="color:#fff; font-size:0.85rem;">👋 ${Auth.user.nombre.split(' ')[0]}</span>
        <button class="btn btn-outline btn-small" id="btnLogout">Salir</button>
      `;
      document.getElementById('btnLogout').addEventListener('click', () => Auth.logout());
    } else {
      bar.innerHTML = `<button class="btn btn-primary btn-small" id="btnOpenAuth">Ingresar</button>`;
      document.getElementById('btnOpenAuth').addEventListener('click', () => this.openModal('modalAuth'));
    }
    document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', !Auth.isAdmin()));
  },

  // Carrusel de "Resultados de Gestión"
  carouselIndex: 0,
  carouselData: [
    { titulo: '¡Esta semana bacheamos 120 hoyos en Sopocachi!', desc: 'Cuadrillas municipales repararon vías clave del macrodistrito Cotahuma.', img: 'https://images.unsplash.com/photo-1517824806704-9040b037703b?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Campaña de vacunación en el Macrodistrito Sur', desc: 'Más de 800 mascotas vacunadas gratuitamente durante la jornada.', img: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Nuevas luminarias LED en Max Paredes', desc: 'Se instalaron 60 nuevas luminarias para mejorar la seguridad nocturna.', img: 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Teleférico: mantenimiento preventivo Línea Roja', desc: 'Se completó la revisión técnica anual sin interrupciones al servicio.', img: 'https://images.unsplash.com/photo-1531968455001-5c5272a41129?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Limpieza comunitaria en el Parque de Mallasa', desc: 'Más de 40 familias participaron en la jornada de limpieza y reforestación.', img: 'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Semaforización renovada en San Antonio', desc: 'Se instalaron sensores inteligentes en 5 cruces de la Av. Ballivián.', img: 'https://images.unsplash.com/photo-1465447142348-e9952c393450?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Feria de emprendedores en Zongo', desc: 'Más de 30 emprendimientos locales mostraron sus productos este fin de semana.', img: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Reforzamiento de caminos rurales en Hampaturi', desc: 'Maquinaria pesada trabajó en la nivelación de 4 kilómetros de vía.', img: 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?q=80&w=1200&auto=format&fit=crop' },
    { titulo: '15 mascotas reunidas con sus familias este mes', desc: 'Gracias a la red vecinal de "Mi Barrio", más reencuentros felices en toda la ciudad.', img: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?q=80&w=1200&auto=format&fit=crop' },
    { titulo: 'Nuevas áreas verdes en Achumani', desc: 'Se plantaron 200 árboles nativos como parte del plan de forestación urbana.', img: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?q=80&w=1200&auto=format&fit=crop' }
  ],

  renderCarousel() {
    const track = document.getElementById('carouselTrack');
    track.innerHTML = this.carouselData.map(item => `
      <div class="carousel-slide" style="background-image:url('${item.img}')">
        <div><h3>${item.titulo}</h3><p>${item.desc}</p></div>
      </div>
    `).join('');
    this.updateCarousel();
  },

  updateCarousel() {
    const track = document.getElementById('carouselTrack');
    track.style.transform = `translateX(-${this.carouselIndex * 100}%)`;
  },

  carouselNext() {
    this.carouselIndex = (this.carouselIndex + 1) % this.carouselData.length;
    this.updateCarousel();
  },
  carouselPrev() {
    this.carouselIndex = (this.carouselIndex - 1 + this.carouselData.length) % this.carouselData.length;
    this.updateCarousel();
  },

  estadoLabel(estado) {
    return { naranja: 'Pendiente', verde: 'Reparado', rojo: 'Emergencia activa', azul: 'Emergencia resuelta' }[estado] || estado;
  }
};
