# 📸 Galería Backend

Spring Boot REST API para la plataforma de exposición fotográfica.

## Stack

- **Java 21** + Spring Boot 3.2
- **PostgreSQL** (Railway o Render)
- **Cloudinary** — almacenamiento de imágenes y QRs
- **JWT** — autenticación stateless
- **ZXing** — generación de QR codes

---

## Configuración rápida

### 1. Variables de entorno requeridas

Crea un archivo `.env` o configúralas en Railway/Render:

```env
DATABASE_URL=jdbc:postgresql://host:5432/galeria
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=tu_password

JWT_SECRET=tu_clave_secreta_base64_minimo_256bits

CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret

FRONTEND_URL=https://tu-frontend.vercel.app

APP_ADMIN_EMAIL=admin@tudominio.com
APP_ADMIN_PASSWORD=TuPasswordSeguro123!
```

### 2. Cómo generar el JWT_SECRET

```bash
openssl rand -base64 64
```

### 3. Correr localmente

```bash
./mvnw spring-boot:run
```

### 4. Build para producción

```bash
./mvnw clean package -DskipTests
java -jar target/galeria-backend-0.0.1-SNAPSHOT.jar
```

---

## Endpoints de la API

### 🔓 Públicos (sin autenticación)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login de fotógrafo o admin |
| POST | `/api/auth/register/photographer` | Registro de fotógrafo |
| GET | `/api/public/foto/:photoId` | **QR scan** — foto + portafolio del fotógrafo |
| POST | `/api/public/contact/:photographerId` | Enviar consulta de compra |

### 🔐 Fotógrafo (requiere JWT con rol PHOTOGRAPHER o ADMIN)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/photographer/profile` | Ver mi perfil |
| PUT | `/api/photographer/profile` | Actualizar perfil |
| POST | `/api/photographer/profile/image` | Subir foto de perfil |
| GET | `/api/photographer/photos` | Mis fotos |
| POST | `/api/photographer/photos` | Subir foto (multipart: image + datos) |
| PUT | `/api/photographer/photos/:id` | Editar foto |
| DELETE | `/api/photographer/photos/:id` | Eliminar foto |
| POST | `/api/photographer/photos/:id/regenerate-qr` | Regenerar QR |
| GET | `/api/photographer/inquiries` | Ver consultas recibidas |
| PATCH | `/api/photographer/inquiries/:id/read` | Marcar consulta como leída |
| GET | `/api/photographer/inquiries/stats` | Estadísticas de consultas |

### 👑 Admin (requiere JWT con rol ADMIN)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/admin/photographers` | Listar todos los fotógrafos |
| POST | `/api/admin/photographers` | Crear fotógrafo desde el admin |
| PATCH | `/api/admin/photographers/:id/toggle-active` | Activar/desactivar fotógrafo |
| GET | `/api/admin/photos` | Todas las fotos (paginado) |
| GET | `/api/admin/photographers/:id/photos` | Fotos de un fotógrafo |
| PATCH | `/api/admin/photos/:id/status` | Cambiar estado de foto |

---

## Flujo QR

```
1. Fotógrafo sube foto → POST /api/photographer/photos
2. Backend genera QR apuntando a: {FRONTEND_URL}/foto/{photoId}
3. QR se sube a Cloudinary y se guarda en la BD
4. Fotógrafo descarga el QR (desde qrCodeUrl)
5. QR se imprime y se coloca junto a la foto física
6. Visitante escanea → llega al frontend /foto/:id
7. Frontend llama a GET /api/public/foto/:id
8. Respuesta incluye foto + portafolio + info de contacto
```

## Estructura de la respuesta QR scan

```json
{
  "success": true,
  "data": {
    "scannedPhoto": {
      "id": 1,
      "title": "Atardecer en el Pacífico",
      "imageUrl": "...",
      "price": 250.00,
      "technique": "Fotografía digital",
      "dimensions": "60x90 cm"
    },
    "photographer": {
      "name": "María García",
      "bio": "Fotógrafa de naturaleza...",
      "profileImageUrl": "...",
      "whatsapp": "+1234567890",
      "instagram": "@mariagarcia"
    },
    "portfolio": [
      { "id": 2, "title": "...", "thumbnailUrl": "..." },
      ...
    ]
  }
}
```

---

## Despliegue en Railway

1. Push el código a GitHub
2. En Railway: New Project → Deploy from GitHub
3. Agrega las variables de entorno en el panel
4. Railway detecta automáticamente el `pom.xml` y buildea

## Despliegue en Render

1. New Web Service → Connect to GitHub
2. Build Command: `./mvnw clean package -DskipTests`
3. Start Command: `java -jar target/galeria-backend-0.0.1-SNAPSHOT.jar`
4. Agrega las variables de entorno
