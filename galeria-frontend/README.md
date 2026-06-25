# 📸 Galería — Frontend

React + Vite. Diseño oscuro premium con acento en oro antiguo.

## Stack

- **React 18** + **Vite**
- **React Router v6** — rutas SPA
- **Axios** — cliente HTTP con interceptores JWT
- **react-hot-toast** — notificaciones
- **lucide-react** — iconos
- Tipografía: **Cormorant Garamond** (display) + **Inter** (UI)

---

## Rutas

| Ruta | Vista | Acceso |
|------|-------|--------|
| `/foto/:photoId` | Portafolio público (QR scan landing) | Público |
| `/login` | Login | Público |
| `/dashboard` | Dashboard del fotógrafo | PHOTOGRAPHER / ADMIN |
| `/admin` | Panel de administración | ADMIN |

---

## Desarrollo local

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables
cp .env.example .env.local
# Dejar VITE_API_URL vacío para que el proxy de Vite maneje /api -> localhost:8080

# 3. Correr
npm run dev
```

> **Importante:** El backend debe estar corriendo en `localhost:8080` para el proxy funcione.

---

## Build para producción

```bash
npm run build
```

Los archivos quedan en `/dist` listos para Vercel.

---

## Despliegue en Vercel

1. Push a GitHub
2. Importar en [vercel.com](https://vercel.com)
3. Agregar variable de entorno:
   - `VITE_API_URL` = `https://tu-backend.up.railway.app/api`
4. Deploy

El `vercel.json` ya maneja el enrutamiento SPA correctamente.

---

## Estructura

```
src/
├── pages/
│   ├── PublicPortfolio.jsx   # QR scan landing — página principal
│   ├── Login.jsx
│   ├── PhotographerDashboard.jsx
│   └── AdminDashboard.jsx
├── components/
│   ├── contact/ContactForm.jsx
│   └── photo/UploadPhotoModal.jsx
│             EditPhotoModal.jsx
├── hooks/
│   └── useAuth.jsx           # AuthContext + JWT storage
├── services/
│   └── api.js                # Axios + todos los endpoints
└── index.css                 # Design system (tokens, componentes)
```
