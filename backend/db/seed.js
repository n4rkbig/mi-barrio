// db/seed.js
// Puebla MongoDB con usuarios, reportes, publicaciones y sugerencias de prueba.
// Ejecutar con: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./connection');
const User = require('../models/User');
const Report = require('../models/Report');
const Post = require('../models/Post');
const Suggestion = require('../models/Suggestion');

const hash = (pwd) => bcrypt.hashSync(pwd, 10);

const MACRODISTRITOS = ['Centro', 'Cotahuma', 'Max Paredes', 'Periférica', 'San Antonio', 'Sur', 'Mallasa', 'Hampaturi', 'Zongo'];

async function run() {
  await connectDB();

  console.log('🧹 Limpiando colecciones existentes...');
  await Promise.all([User.deleteMany({}), Report.deleteMany({}), Post.deleteMany({}), Suggestion.deleteMany({})]);

  // ---------------------------------------------------------------------
  // USUARIOS
  // ---------------------------------------------------------------------
  console.log('👤 Creando usuarios de prueba...');
  const vecinosData = [
    { nombre: 'María Quispe', ci: '5551234', email: 'maria.quispe@vecino.lapaz.bo', macrodistrito: 'Cotahuma' },
    { nombre: 'Jhonny Mamani', ci: '6642233', email: 'jhonny.mamani@vecino.lapaz.bo', macrodistrito: 'Max Paredes' },
    { nombre: 'Rosa Choque', ci: '7789012', email: 'rosa.choque@vecino.lapaz.bo', macrodistrito: 'Sur' },
    { nombre: 'Freddy Apaza', ci: '4432198', email: 'freddy.apaza@vecino.lapaz.bo', macrodistrito: 'Periférica' },
    { nombre: 'Lucía Vargas', ci: '3321987', email: 'lucia.vargas@vecino.lapaz.bo', macrodistrito: 'San Antonio' },
    { nombre: 'Wilson Condori', ci: '8891234', email: 'wilson.condori@vecino.lapaz.bo', macrodistrito: 'Centro' },
    { nombre: 'Elena Ticona', ci: '2214455', email: 'elena.ticona@vecino.lapaz.bo', macrodistrito: 'Cotahuma' },
    { nombre: 'Ramiro Flores', ci: '9987654', email: 'ramiro.flores@vecino.lapaz.bo', macrodistrito: 'Mallasa' },
    { nombre: 'Patricia Huanca', ci: '1123456', email: 'patricia.huanca@vecino.lapaz.bo', macrodistrito: 'Max Paredes' },
    { nombre: 'Sergio Callisaya', ci: '6673322', email: 'sergio.callisaya@vecino.lapaz.bo', macrodistrito: 'Sur' },
    { nombre: 'Daniela Poma', ci: '5544332', email: 'daniela.poma@vecino.lapaz.bo', macrodistrito: 'Zongo' },
    { nombre: 'Marco Colque', ci: '7712345', email: 'marco.colque@vecino.lapaz.bo', macrodistrito: 'Hampaturi' }
  ].map(v => ({ ...v, password_hash: hash('vecino123'), role: 'vecino', status: 'activo' }));

  const adminsData = [
    { nombre: 'Admin Alcaldía GAMLP', email: 'admin@alcaldia.lapaz.bo' },
    { nombre: 'Supervisor Cuadrillas', email: 'cuadrillas@alcaldia.lapaz.bo' },
    { nombre: 'Coordinadora Sur', email: 'coordinacion.sur@alcaldia.lapaz.bo' }
  ].map(a => ({ ...a, password_hash: hash('admin123'), role: 'admin', macrodistrito: null, status: 'activo' }));

  const usuarios = await User.insertMany([...vecinosData, ...adminsData]);
  const byEmail = Object.fromEntries(usuarios.map(u => [u.email, u]));

  // ---------------------------------------------------------------------
  // REPORTES (muchos más ejemplos, repartidos en todos los macrodistritos)
  // ---------------------------------------------------------------------
  console.log('📍 Creando reportes de mapa...');
  const reportesData = [
    { autor: 'maria.quispe@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Bacheo', titulo: 'Bache profundo en la Av. Arce', descripcion: 'Bache grande que afecta el tránsito vehicular frente al Hotel Presidente.', macrodistrito: 'Centro', lat: -16.5040, lng: -68.1280, estado: 'naranja', votos: 14, imgAntes: 'https://picsum.photos/seed/bache-arce/700/450' },
    { autor: 'jhonny.mamani@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Alumbrado', titulo: 'Luminaria rota en Max Paredes', descripcion: 'Poste de luz apagado hace más de dos semanas, zona insegura de noche.', macrodistrito: 'Max Paredes', lat: -16.4960, lng: -68.1420, estado: 'naranja', votos: 9, imgAntes: 'https://picsum.photos/seed/luminaria-maxparedes/700/450' },
    { autor: 'rosa.choque@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Bacheo', titulo: 'Hoyos reparados en Sopocachi', descripcion: 'Cuadrilla municipal bacheó la calle Rosendo Gutiérrez.', macrodistrito: 'Cotahuma', lat: -16.5090, lng: -68.1200, estado: 'verde', votos: 22, cerrado: true, cerradoPor: 'cuadrillas@alcaldia.lapaz.bo', imgAntes: 'https://picsum.photos/seed/sopocachi-antes/700/450', imgDespues: 'https://picsum.photos/seed/sopocachi-despues/700/450' },
    { autor: 'maria.quispe@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Mascota perdida', titulo: 'Perrito quiltro asustado en Plaza Murillo', descripcion: 'Perro pequeño color marrón, muy asustadizo, cerca de la Catedral.', macrodistrito: 'Centro', lat: -16.4950, lng: -68.1330, estado: 'rojo', votos: 5, imgAntes: 'https://placedog.net/700/450?id=12' },
    { autor: 'jhonny.mamani@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Persona desorientada', titulo: 'Anciano desorientado cerca de la Estación Roja del Teleférico', descripcion: 'Señor mayor pidiendo ayuda para ubicar su domicilio en Villa Fátima.', macrodistrito: 'Periférica', lat: -16.4870, lng: -68.1150, estado: 'azul', votos: 3, cerrado: true, cerradoPor: 'admin@alcaldia.lapaz.bo', imgAntes: 'https://api.dicebear.com/7.x/personas/svg?seed=anciano-villafatima&size=400', imgDespues: 'https://api.dicebear.com/7.x/personas/svg?seed=anciano-reunido&size=400' },
    { autor: 'rosa.choque@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Alcantarillado', titulo: 'Tapa de alcantarilla suelta en Calacoto', descripcion: 'Riesgo para peatones en la calle 21 de Calacoto.', macrodistrito: 'Sur', lat: -16.5450, lng: -68.0850, estado: 'naranja', votos: 7, imgAntes: 'https://picsum.photos/seed/alcantarilla-calacoto/700/450' },
    { autor: 'freddy.apaza@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Bacheo', titulo: 'Vía deteriorada en Villa Fátima', descripcion: 'Calle principal con múltiples baches tras las lluvias.', macrodistrito: 'Periférica', lat: -16.4830, lng: -68.1180, estado: 'naranja', votos: 11, imgAntes: 'https://picsum.photos/seed/via-villafatima/700/450' },
    { autor: 'lucia.vargas@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Señalización', titulo: 'Semáforo apagado en Av. Ballivián', descripcion: 'Cruce peligroso por semáforo sin funcionamiento hace 3 días.', macrodistrito: 'San Antonio', lat: -16.5010, lng: -68.1005, estado: 'naranja', votos: 18, imgAntes: 'https://picsum.photos/seed/semaforo-ballivian/700/450' },
    { autor: 'wilson.condori@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Basura acumulada', titulo: 'Basural improvisado cerca del Mercado Camacho', descripcion: 'Acumulación de basura sin recojo hace más de una semana.', macrodistrito: 'Centro', lat: -16.4970, lng: -68.1350, estado: 'naranja', votos: 25, imgAntes: 'https://picsum.photos/seed/basural-camacho/700/450' },
    { autor: 'elena.ticona@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Alumbrado', titulo: 'Luminarias LED instaladas en Villa Armonía', descripcion: 'Se completó la instalación de 15 nuevas luminarias.', macrodistrito: 'Cotahuma', lat: -16.5120, lng: -68.1250, estado: 'verde', votos: 8, cerrado: true, cerradoPor: 'cuadrillas@alcaldia.lapaz.bo', imgAntes: 'https://picsum.photos/seed/villaarmonia-antes/700/450', imgDespues: 'https://picsum.photos/seed/villaarmonia-despues/700/450' },
    { autor: 'ramiro.flores@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Áreas verdes', titulo: 'Parque de Mallasa con juegos dañados', descripcion: 'Columpios y resbalín en mal estado, riesgo para niños.', macrodistrito: 'Mallasa', lat: -16.5580, lng: -68.0950, estado: 'naranja', votos: 6, imgAntes: 'https://picsum.photos/seed/parque-mallasa/700/450' },
    { autor: 'patricia.huanca@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Mascota perdida', titulo: 'Gato atigrado perdido en Villa Victoria', descripcion: 'Gato de aproximadamente 2 años, collar rojo, responde a "Michi".', macrodistrito: 'Max Paredes', lat: -16.4990, lng: -68.1440, estado: 'rojo', votos: 4, imgAntes: 'https://cataas.com/cat?width=700&height=450&random=21' },
    { autor: 'sergio.callisaya@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Persona desaparecida', titulo: 'Adolescente no llegó a su domicilio en Achumani', descripcion: 'Familia solicita apoyo vecinal para ubicarlo, última vez visto cerca del colegio.', macrodistrito: 'Sur', lat: -16.5510, lng: -68.0780, estado: 'rojo', votos: 31, imgAntes: 'https://api.dicebear.com/7.x/personas/svg?seed=adolescente-achumani&size=400' },
    { autor: 'daniela.poma@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Agua potable', titulo: 'Fuga de agua en la zona de Zongo', descripcion: 'Fuga constante que desperdicia agua potable desde hace días.', macrodistrito: 'Zongo', lat: -16.1500, lng: -68.1100, estado: 'naranja', votos: 5, imgAntes: 'https://picsum.photos/seed/fuga-zongo/700/450' },
    { autor: 'marco.colque@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Caminos rurales', titulo: 'Camino de acceso a Hampaturi erosionado', descripcion: 'Tramo intransitable para vehículos pequeños tras las lluvias.', macrodistrito: 'Hampaturi', lat: -16.4500, lng: -68.0200, estado: 'naranja', votos: 9, imgAntes: 'https://picsum.photos/seed/camino-hampaturi/700/450' },
    { autor: 'maria.quispe@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Bacheo', titulo: 'Calle reparada en Villa Copacabana', descripcion: 'Cuadrilla completó el bacheo de la calle 3 de Villa Copacabana.', macrodistrito: 'Sur', lat: -16.5390, lng: -68.0820, estado: 'verde', votos: 12, cerrado: true, cerradoPor: 'coordinacion.sur@alcaldia.lapaz.bo', imgAntes: 'https://picsum.photos/seed/copacabana-antes/700/450', imgDespues: 'https://picsum.photos/seed/copacabana-despues/700/450' },
    { autor: 'wilson.condori@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Mascota rescatada', titulo: 'Perrito de Plaza Murillo fue adoptado', descripcion: 'El can reportado la semana pasada fue rescatado y ya tiene nuevo hogar.', macrodistrito: 'Centro', lat: -16.4955, lng: -68.1335, estado: 'azul', votos: 2, cerrado: true, cerradoPor: 'admin@alcaldia.lapaz.bo', imgAntes: 'https://placedog.net/700/450?id=12', imgDespues: 'https://placedog.net/700/450?id=45' },
    { autor: 'lucia.vargas@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Alcantarillado', titulo: 'Alcantarilla obstruida en Sopocachi', descripcion: 'Inundación recurrente cuando llueve por obstrucción del desagüe.', macrodistrito: 'Cotahuma', lat: -16.5075, lng: -68.1230, estado: 'naranja', votos: 16, imgAntes: 'https://picsum.photos/seed/alcantarilla-sopocachi/700/450' },
    { autor: 'freddy.apaza@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Señalización', titulo: 'Falta de señalización en cruce escolar', descripcion: 'Niños cruzan sin cebra peatonal cerca de la Unidad Educativa Franz Tamayo.', macrodistrito: 'Periférica', lat: -16.4795, lng: -68.1120, estado: 'naranja', votos: 20, imgAntes: 'https://picsum.photos/seed/cruce-escolar/700/450' },
    { autor: 'patricia.huanca@vecino.lapaz.bo', tipo: 'infraestructura', categoria: 'Bacheo', titulo: 'Bacheo completado en Villa Victoria', descripcion: 'Vía principal reparada tras reiterados reclamos vecinales.', macrodistrito: 'Max Paredes', lat: -16.4985, lng: -68.1455, estado: 'verde', votos: 13, cerrado: true, cerradoPor: 'cuadrillas@alcaldia.lapaz.bo', imgAntes: 'https://picsum.photos/seed/villavictoria-antes/700/450', imgDespues: 'https://picsum.photos/seed/villavictoria-despues/700/450' },
    { autor: 'elena.ticona@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Mascota perdida', titulo: 'Loro perdido en la zona de Sopocachi', descripcion: 'Loro verde amazónico, muy sociable, responde a silbidos. Se escapó de su jaula en la terraza.', macrodistrito: 'Cotahuma', lat: -16.5100, lng: -68.1215, estado: 'rojo', votos: 6, imgAntes: 'https://picsum.photos/seed/loro-sopocachi/700/450' },
    { autor: 'daniela.poma@vecino.lapaz.bo', tipo: 'emergencia', categoria: 'Persona desorientada', titulo: 'Niño extraviado cerca del Mercado Rodríguez', descripcion: 'Niño de aproximadamente 8 años, camiseta roja, se separó de sus padres en el mercado.', macrodistrito: 'Centro', lat: -16.4990, lng: -68.1360, estado: 'azul', votos: 40, cerrado: true, cerradoPor: 'admin@alcaldia.lapaz.bo', imgAntes: 'https://api.dicebear.com/7.x/personas/svg?seed=nino-mercado&size=400', imgDespues: 'https://api.dicebear.com/7.x/personas/svg?seed=nino-reunido&size=400' }
  ];

  const reportDocs = [];
  for (const r of reportesData) {
    const doc = {
      user: byEmail[r.autor]._id, tipo: r.tipo, categoria: r.categoria, titulo: r.titulo,
      descripcion: r.descripcion, macrodistrito: r.macrodistrito, lat: r.lat, lng: r.lng, estado: r.estado,
      imagen_antes: r.imgAntes || null, imagen_despues: r.imgDespues || null,
      votantes: usuarios.filter(u => u.role === 'vecino').slice(0, r.votos % 6).map(u => u._id)
    };
    if (r.cerrado) {
      doc.resuelto_por = byEmail[r.cerradoPor]._id;
      doc.resuelto_en = new Date();
    }
    reportDocs.push(doc);
  }
  const reports = await Report.insertMany(reportDocs);
  const reportByTitulo = Object.fromEntries(reports.map(r => [r.titulo, r]));

  // ---------------------------------------------------------------------
  // PUBLICACIONES ("Explorar")
  // ---------------------------------------------------------------------
  console.log('📣 Creando publicaciones del feed "Explorar"...');
  const postsData = [
    { autor: 'maria.quispe@vecino.lapaz.bo', reporte: 'Bache profundo en la Av. Arce', contenido: 'Vecinos, este bache en la Av. Arce ya está afectando a varios autos. ¡Apoyemos el reporte!', categoria: 'infraestructura', macrodistrito: 'Centro', imagen: 'https://picsum.photos/seed/post-arce/700/500' },
    { autor: 'jhonny.mamani@vecino.lapaz.bo', contenido: 'Se perdió un gato gris cerca de la Plaza del Bicentenario en Miraflores. Si lo ven, avisen por favor.', categoria: 'mascota', macrodistrito: 'Miraflores', imagen: 'https://cataas.com/cat?width=700&height=500&random=31' },
    { autor: 'rosa.choque@vecino.lapaz.bo', reporte: 'Hoyos reparados en Sopocachi', contenido: '¡Gracias alcaldía! Ya bachearon la calle Rosendo Gutiérrez, se nota el trabajo.', categoria: 'infraestructura', macrodistrito: 'Cotahuma', imagen: 'https://picsum.photos/seed/post-sopocachi/700/500' },
    { autor: 'maria.quispe@vecino.lapaz.bo', contenido: 'Buscamos a una señora mayor perdida cerca de Villa Copacabana, si tienen información contáctenos.', categoria: 'persona', macrodistrito: 'Sur', imagen: 'https://api.dicebear.com/7.x/personas/svg?seed=senora-copacabana&size=500' },
    { autor: 'freddy.apaza@vecino.lapaz.bo', contenido: 'Recordatorio: mañana hay campaña de vacunación canina gratuita en la Plaza Villa Fátima, de 9:00 a 14:00.', categoria: 'general', macrodistrito: 'Periférica', imagen: 'https://picsum.photos/seed/post-vacunacion/700/500' },
    { autor: 'lucia.vargas@vecino.lapaz.bo', reporte: 'Semáforo apagado en Av. Ballivián', contenido: 'Ya son 3 días con el semáforo apagado en Ballivián, hubo un casi-accidente esta mañana. Urge revisión.', categoria: 'infraestructura', macrodistrito: 'San Antonio', imagen: 'https://picsum.photos/seed/post-ballivian/700/500' },
    { autor: 'wilson.condori@vecino.lapaz.bo', contenido: 'Encontré un perrito labrador cerca del Mercado Camacho, parece perdido y bien cuidado. Lo tengo en resguardo temporal.', categoria: 'mascota', macrodistrito: 'Centro', imagen: 'https://placedog.net/700/500?id=8' },
    { autor: 'elena.ticona@vecino.lapaz.bo', contenido: '¡Excelente iniciativa de la alcaldía instalando luminarias en Villa Armonía! Ahora caminar de noche es mucho más seguro.', categoria: 'general', macrodistrito: 'Cotahuma', imagen: 'https://picsum.photos/seed/post-villaarmonia/700/500' },
    { autor: 'sergio.callisaya@vecino.lapaz.bo', reporte: 'Adolescente no llegó a su domicilio en Achumani', contenido: 'Compartan por favor, la familia está muy preocupada. Última vez visto con mochila azul cerca del colegio.', categoria: 'persona', macrodistrito: 'Sur', imagen: 'https://api.dicebear.com/7.x/personas/svg?seed=adolescente-post&size=500' },
    { autor: 'daniela.poma@vecino.lapaz.bo', contenido: 'Se viene la feria de emprendedores de Zongo este sábado, ¡los esperamos con productos locales!', categoria: 'general', macrodistrito: 'Zongo', imagen: 'https://picsum.photos/seed/post-feria-zongo/700/500' },
    { autor: 'patricia.huanca@vecino.lapaz.bo', contenido: 'Se busca hogar temporal para 3 cachorritos encontrados en Villa Victoria, están sanos y muy juguetones.', categoria: 'mascota', macrodistrito: 'Max Paredes', imagen: 'https://placedog.net/700/500?id=22' },
    { autor: 'marco.colque@vecino.lapaz.bo', reporte: 'Camino de acceso a Hampaturi erosionado', contenido: 'El camino sigue muy deteriorado, varios vecinos ya tuvieron problemas para sacar sus vehículos.', categoria: 'infraestructura', macrodistrito: 'Hampaturi', imagen: 'https://picsum.photos/seed/post-hampaturi/700/500' },
    { autor: 'ramiro.flores@vecino.lapaz.bo', contenido: 'Este domingo limpieza comunitaria en el parque de Mallasa, ¡todos son bienvenidos a colaborar!', categoria: 'general', macrodistrito: 'Mallasa', imagen: 'https://picsum.photos/seed/post-limpieza-mallasa/700/500' },
    { autor: 'wilson.condori@vecino.lapaz.bo', contenido: '¡Buenas noticias! El perrito labrador de Camacho ya fue reunido con su familia gracias a esta comunidad.', categoria: 'mascota', macrodistrito: 'Centro', imagen: 'https://placedog.net/700/500?id=8' },
    { autor: 'elena.ticona@vecino.lapaz.bo', contenido: 'Se avistó un loro verde cerca de Sopocachi, si tienen información sobre su dueño avisen en los comentarios.', categoria: 'mascota', macrodistrito: 'Cotahuma', imagen: 'https://picsum.photos/seed/post-loro/700/500' },
    { autor: 'daniela.poma@vecino.lapaz.bo', contenido: '¡Reunido con su familia! El niño extraviado en el Mercado Rodríguez ya está sano y salvo. Gracias a todos los que compartieron.', categoria: 'persona', macrodistrito: 'Centro', imagen: 'https://api.dicebear.com/7.x/personas/svg?seed=nino-reunido-post&size=500' }
  ];

  const postDocs = postsData.map(p => ({
    user: byEmail[p.autor]._id,
    report: p.reporte ? reportByTitulo[p.reporte]._id : null,
    contenido: p.contenido,
    imagen: p.imagen || null,
    categoria: p.categoria,
    macrodistrito: p.macrodistrito,
    reacciones: { me_gusta: [], me_importa: [], entristece: [], apoyar: [] },
    comentarios: []
  }));
  const posts = await Post.insertMany(postDocs);

  // Reacciones y comentarios de ejemplo distribuidos entre varios posts.
  const vecinoIds = usuarios.filter(u => u.role === 'vecino').map(u => u._id);
  const tiposReaccion = ['me_gusta', 'me_importa', 'entristece', 'apoyar'];
  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    const cantidadReacciones = 2 + (i % 4);
    for (let j = 0; j < cantidadReacciones; j++) {
      const tipo = tiposReaccion[(i + j) % tiposReaccion.length];
      const userId = vecinoIds[(i + j) % vecinoIds.length];
      if (!post.reacciones[tipo].some(id => id.equals(userId))) post.reacciones[tipo].push(userId);
    }
    if (i % 3 === 0) {
      post.comentarios.push({ user: vecinoIds[(i + 1) % vecinoIds.length], contenido: 'Yo también lo vi por esa zona, aviso si tengo más información.' });
    }
    if (i % 5 === 0) {
      post.comentarios.push({ user: vecinoIds[(i + 2) % vecinoIds.length], contenido: '¡Gracias por compartir! Ya avisé a mis vecinos también.' });
    }
    await post.save();
  }

  // ---------------------------------------------------------------------
  // SUGERENCIAS
  // ---------------------------------------------------------------------
  console.log('💡 Creando sugerencias de ejemplo...');
  const sugerenciasData = [
    { autor: 'maria.quispe@vecino.lapaz.bo', titulo: 'Más luminarias en Cotahuma', contenido: 'Sugiero instalar más luminarias LED en las escalinatas de Villa Armonía.', macrodistrito: 'Cotahuma', estado: 'pendiente' },
    { autor: 'lucia.vargas@vecino.lapaz.bo', titulo: 'Semaforización inteligente en San Antonio', contenido: 'Proponemos sensores de tráfico para reducir la congestión en horas pico en la Av. Ballivián.', macrodistrito: 'San Antonio', estado: 'revisado' },
    { autor: 'ramiro.flores@vecino.lapaz.bo', titulo: 'Mantenimiento de áreas verdes en Mallasa', contenido: 'El parque necesita mantenimiento periódico, no solo reparaciones puntuales.', macrodistrito: 'Mallasa', estado: 'pendiente' },
    { autor: 'sergio.callisaya@vecino.lapaz.bo', titulo: 'Cámaras de seguridad en Achumani', contenido: 'Solicitamos evaluar la instalación de cámaras cerca de colegios para mayor seguridad estudiantil.', macrodistrito: 'Sur', estado: 'pendiente' },
    { autor: 'marco.colque@vecino.lapaz.bo', titulo: 'Mejora de caminos rurales en Hampaturi', contenido: 'Muchas comunidades quedan aisladas en época de lluvias por el mal estado de los caminos.', macrodistrito: 'Hampaturi', estado: 'archivado' }
  ];
  await Suggestion.insertMany(sugerenciasData.map(s => ({
    user: byEmail[s.autor]._id, titulo: s.titulo, contenido: s.contenido, macrodistrito: s.macrodistrito, estado: s.estado
  })));

  console.log('\n✅ Base de datos MongoDB poblada correctamente.');
  console.log(`   Usuarios creados: ${usuarios.length} (${vecinosData.length} vecinos, ${adminsData.length} administradores)`);
  console.log(`   Reportes creados: ${reports.length}`);
  console.log(`   Publicaciones creadas: ${posts.length}`);
  console.log(`   Sugerencias creadas: ${sugerenciasData.length}`);
  console.log('\n   Vecino de prueba: maria.quispe@vecino.lapaz.bo / vecino123');
  console.log('   Admin de prueba:  admin@alcaldia.lapaz.bo / admin123\n');

  await mongoose.disconnect();
}

run().catch(err => {
  console.error('❌ Error al poblar la base de datos:', err);
  process.exit(1);
});
