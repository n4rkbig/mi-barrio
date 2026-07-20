# 🏘️ Mi Barrio — Red de Gestión y Solidaridad Ciudadana

**Versión 2.0** — Plataforma web para la Alcaldía de La Paz (Bolivia) que conecta a
los vecinos con el Gobierno Autónomo Municipal (GAMLP) mediante un mapa de reportes,
un feed social ("Explorar"), transparencia pública y un backoffice administrativo.

## Novedades de esta versión

- 🗺️ **El mapa se dividió en dos pestañas independientes**:
  - **Reportes** — solo imperfecciones de la ciudad (bacheo, alumbrado, etc.), con
    dos únicos estados: 🔴 **No resuelto** y 🟢 **Resuelto** (este último con
    comparativa antes/después). Todos los reportes incluyen una imagen de ejemplo.
  - **Vidas en Riesgo** — mascotas y personas perdidas o desorientadas. Cada caso
    se marca con un único punto para ubicar la zona donde se perdió o fue vista
    por última vez, con foto de referencia. 🔴 En riesgo / 🔵 Ayudado(a).
- 🖼️ **Imágenes de prueba en todo el sistema**: los reportes, casos de "Vidas en
  Riesgo" y publicaciones de "Explorar" ahora siempre muestran una imagen de
  ejemplo (fotos de stock y avatares ilustrados, sin datos reales).
- 🔤 **Renombrado completo**: el proyecto ahora se llama **"Mi Barrio"** (antes "Ayni
  Paceño"), y la pestaña de red social ahora se llama **"Explorar"** (antes "Ayni
  Social" / "El Feed Paceño").
- 🍃 **Migración a MongoDB**: el backend ahora usa **MongoDB + Mongoose** en lugar
  de SQLite, para resolver los problemas de base de datos de la versión anterior.
- 📊 **Muchos más datos de ejemplo**: 15 usuarios (12 vecinos + 3 administradores),
  22 reportes (16 de "Reportes" + 6 de "Vidas en Riesgo") repartidos en los 9
  macrodistritos, 16 publicaciones en "Explorar" con reacciones, comentarios e
  imágenes, y 5 sugerencias vecinales.

---

## 1. Requisitos de Software

| Componente | Versión recomendada |
|---|---|
| Node.js | v18.x o v20.x (LTS) |
| npm | v9 o superior |
| **MongoDB** | v6.0 o superior (Community Server local) **o** una base gratuita en MongoDB Atlas |
| Navegador | Chrome, Firefox o Edge actualizados |

---

## 2. Instalación de MongoDB (elige una opción)

### Opción A — MongoDB local (recomendada para desarrollo)

**Windows / macOS:** descarga e instala "MongoDB Community Server" desde
`https://www.mongodb.com/try/download/community`, sigue el instalador y asegúrate de
marcar la opción "Install MongoDB as a Service" (Windows) para que se inicie
automáticamente.

**macOS con Homebrew:**
```bash
brew tap mongodb/brew
brew install mongodb-community@7.0
brew services start mongodb-community@7.0
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

Verifica que está corriendo:
```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

### Opción B — MongoDB Atlas (nube, sin instalar nada localmente)

Si tienes problemas instalando MongoDB en tu máquina, esta es la opción más simple:

1. Crea una cuenta gratuita en `https://www.mongodb.com/cloud/atlas/register`.
2. Crea un clúster gratuito (M0).
3. En "Database Access", crea un usuario con contraseña.
4. En "Network Access", agrega tu IP (o `0.0.0.0/0` para pruebas locales).
5. Copia la cadena de conexión ("Connect" → "Drivers") y pégala como `MONGO_URI` en
   tu archivo `.env` (ver sección 4). Se ve así:
   ```
   MONGO_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/mibarrio
   ```

---

## 3. Estructura del Proyecto

```
mi-barrio/
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── db/
│   │   ├── connection.js   # Conexión a MongoDB (Mongoose)
│   │   └── seed.js         # Pobla datos de prueba
│   ├── models/
│   │   ├── User.js
│   │   ├── Report.js
│   │   ├── Post.js          # Publicaciones de "Explorar"
│   │   └── Suggestion.js
│   ├── middleware/
│   │   ├── auth.js          # Verificación de JWT y roles (RBAC)
│   │   └── upload.js         # Subida de imágenes (Multer)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── reports.js       # Mapa de alertas: crear, votar, cerrar casos
│   │   ├── posts.js         # Feed "Explorar"
│   │   ├── suggestions.js
│   │   ├── transparencia.js
│   │   └── admin.js         # Backoffice: CRUD usuarios, dashboard, PDF ejecutivo
│   ├── utils/pdf.js
│   └── uploads/
└── frontend/
    ├── index.html            # SPA de una sola página (sin build step)
    ├── css/style.css         # Identidad visual paceña (glassmorphism)
    └── js/
        ├── config.js
        ├── api.js
        ├── auth.js
        ├── ui.js
        ├── mapcore.js        # Helpers compartidos por los dos mapas (iconos, imágenes)
        ├── reportes.js       # Pestaña "Reportes" (imperfecciones, rojo/verde)
        ├── riesgo.js         # Pestaña "Vidas en Riesgo" (mascotas/personas, rojo/azul)
        ├── feed.js           # Lógica de la pestaña "Explorar"
        ├── transparencia.js
        ├── sugerencias.js
        ├── admin.js
        └── app.js
```

---

## 4. Guía de Instalación

### 4.1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita `backend/.env` y ajusta `MONGO_URI` según la opción elegida en el paso 2:

```env
PORT=4000
NODE_ENV=development

# Local:
MONGO_URI=mongodb://127.0.0.1:27017/mibarrio
# o Atlas:
# MONGO_URI=mongodb+srv://usuario:password@cluster0.xxxxx.mongodb.net/mibarrio

JWT_SECRET=mi_barrio_super_secreto_cambiar_en_produccion
JWT_EXPIRES_IN=8h
MAP_TILES_TOKEN=
FRONTEND_URL=http://localhost:5173
```

### 4.2. Frontend

No requiere instalación de dependencias ni build step: es HTML, CSS y JavaScript
puro que consume la API vía `fetch`, y usa Leaflet.js y Chart.js mediante CDN.

---

## 5. Inicialización de Datos (Seeds)

Con MongoDB corriendo y el archivo `.env` configurado:

```bash
cd backend
npm run seed
```

Este script se conecta a MongoDB, **limpia** las colecciones existentes y crea:

**15 usuarios:**
- 12 vecinos (contraseña para todos: `vecino123`), repartidos en los 9
  macrodistritos: María Quispe, Jhonny Mamani, Rosa Choque, Freddy Apaza, Lucía
  Vargas, Wilson Condori, Elena Ticona, Ramiro Flores, Patricia Huanca, Sergio
  Callisaya, Daniela Poma y Marco Colque.
- 3 administradores (contraseña para todos: `admin123`): `admin@alcaldia.lapaz.bo`,
  `cuadrillas@alcaldia.lapaz.bo` y `coordinacion.sur@alcaldia.lapaz.bo`.

**22 reportes**, ahora repartidos entre las dos pestañas:
- **16 en "Reportes"** (imperfecciones de la ciudad: bacheo, alumbrado, alcantarillado,
  señalización, basura acumulada, áreas verdes, agua potable, caminos rurales),
  distribuidos en los 9 macrodistritos. Todos incluyen una imagen de ejemplo; los
  casos marcados como resueltos incluyen también la foto de "después".
- **6 en "Vidas en Riesgo"** (mascotas y personas perdidas o desorientadas), cada uno
  con una foto de referencia y su punto de ubicación aproximada.

**16 publicaciones** en "Explorar", todas con imagen incluida — varias vinculadas a
reportes formales y otras publicadas directamente por la comunidad (mascotas y
personas, avisos vecinales, convocatorias), con reacciones y comentarios de ejemplo
ya cargados.

**5 sugerencias** vecinales en distintos estados (pendiente, revisado, archivado).

Puedes volver a ejecutar `npm run seed` cuantas veces quieras: siempre deja la base
de datos en un estado limpio y consistente para hacer demos.

---

## 6. Comandos de Ejecución (levantar ambos entornos en localhost)

Abre **dos terminales**.

### Terminal 1 — Backend (API en `http://localhost:4000`)

```bash
cd backend
npm run dev
# o: npm start
```

Debe mostrar en consola:
```
🍃 Conectado a MongoDB: mongodb://127.0.0.1:27017/mibarrio
🏘️  Mi Barrio API corriendo en http://localhost:4000
```

Si en vez de eso ves un error de conexión, revisa que MongoDB esté corriendo
(`mongosh` o `sudo systemctl status mongod`) o que tu cadena de Atlas en `.env` sea
correcta.

### Terminal 2 — Frontend (`http://localhost:5173`)

```bash
cd frontend
npx serve -l 5173
# o: python3 -m http.server 5173
```

Abre el navegador en `http://localhost:5173`.

### Inicio de sesión rápido

- Vecino: `maria.quispe@vecino.lapaz.bo` / `vecino123`
- Administrador: `admin@alcaldia.lapaz.bo` / `admin123` (verá la pestaña **Backoffice**)

---

## 7. Resumen de Roles (RBAC)

| Funcionalidad | Vecino | Administrador |
|---|---|---|
| Registro con CI o correo | ✅ | — (cuentas creadas internamente) |
| Reportar imperfección (pestaña Reportes) | ✅ | ✅ |
| "Me pasa lo mismo" (votar) | ✅ | ✅ |
| Reportar mascota/persona (pestaña Vidas en Riesgo) | ✅ | ✅ |
| Publicar en Explorar | ✅ | ✅ |
| Descargar PDF de transparencia | ✅ | ✅ |
| CRUD de usuarios | ❌ | ✅ |
| Marcar Reporte como Resuelto / Vida como Ayudada (subir evidencia) | ❌ | ✅ |
| Dashboard analítico (Chart.js) | ❌ | ✅ |
| PDF ejecutivo (día/semana/mes) | ❌ | ✅ |
| Gestión de sugerencias | ❌ | ✅ |

---

## 8. Notas técnicas

- Base de datos **MongoDB** vía **Mongoose** (modelos: `User`, `Report`, `Post`,
  `Suggestion`); los votos, reacciones y comentarios se guardan como referencias/
  subdocumentos embebidos en lugar de tablas intermedias.
- Autenticación con **JWT** y contraseñas cifradas con **bcryptjs**.
- Subida de imágenes con **Multer** (JPG/PNG/WEBP, máx. 5 MB), servidas en `/uploads`.
- PDFs generados con **PDFKit** (sin dependencias de sistema).
- Mapa con **Leaflet.js** + **OpenStreetMap** (gratuito, sin token).
- Dashboard con **Chart.js**.
- Frontend sin framework ni build step.

## 9. Solución de problemas comunes

- **`MongooseServerSelectionError` / "connect ECONNREFUSED 127.0.0.1:27017"**:
  MongoDB no está corriendo localmente. Inicia el servicio (`sudo systemctl start
  mongod` en Linux, `brew services start mongodb-community` en macOS, o revisa que
  el servicio de Windows esté activo) o usa MongoDB Atlas (sección 2, Opción B).
- **`Error al conectar a MongoDB: bad auth`**: revisa usuario/contraseña en tu
  cadena `MONGO_URI` de Atlas (los caracteres especiales de la contraseña deben ir
  URL-codificados).
- **El frontend no carga datos**: confirma que el backend esté corriendo en el
  puerto configurado en `frontend/js/config.js` (`API_BASE`) y que `FRONTEND_URL`
  en `backend/.env` coincida con el puerto donde sirves el frontend (CORS).
