# 🌿 Jardín Secreto

**Jardín Secreto** es una aplicación web **Mobile-First**, colaborativa y geolocalizada (SIG Open Source) para descubrir, mapear y cuidar plantas aromáticas en comunidad.

Construida con un stack **100% gratuito y Open Source**:

- **Frontend:** React + Vite + TypeScript
- **Estilos:** Tailwind CSS + Variables CSS (Sistema de Diseño Google Stitch, modo claro y oscuro)
- **Backend, Auth y Base de Datos:** Supabase (`@supabase/supabase-js`, PostgreSQL + Row Level Security + Realtime)
- **Mapas y Rutas (sin costos ni API keys):** Leaflet (`react-leaflet`) con tiles gratuitos de CartoDB Positron / OpenStreetMap, geolocalización nativa (`navigator.geolocation`) y enlaces directos de navegación a Google Maps.
- **Iconografía:** Lucide React

---

## 📁 Estructura del Proyecto

```text
jardin-secreto/
├── public/
├── src/
│   ├── components/
│   │   ├── AddLocationModal.tsx   # Asistente de 4 pasos para geolocalizar un punto
│   │   ├── AuthScreen.tsx         # Login y registro colaborativo (Supabase Auth)
│   │   ├── BottomNav.tsx          # Navegación inferior tipo app móvil
│   │   ├── BrandMark.tsx          # Emblema vectorial Jardín Secreto
│   │   ├── ConfigNotice.tsx       # Aviso amigable si faltan variables de entorno
│   │   ├── LibraryView.tsx        # Catálogo colaborativo y filtro hacia el mapa
│   │   ├── MapView.tsx            # Mapa interactivo, contador global y filtros
│   │   ├── NewSpeciesModal.tsx    # Modal para crear nuevas especies aromáticas
│   │   ├── PlantDetailSheet.tsx   # Bottom Sheet de detalle, estado y "Cómo llegar"
│   │   └── ProfileView.tsx        # Cuenta, estadísticas y tema claro/oscuro
│   ├── hooks/
│   │   ├── useAuth.ts             # Sesión de Supabase Auth
│   │   └── useGardenData.ts       # Carga, escritura y Realtime de plantas/puntos
│   ├── lib/
│   │   ├── plantVisuals.ts        # Pines personalizados, colores Stitch y URL de Maps
│   │   └── supabase.ts            # Cliente oficial de Supabase
│   ├── pages/
│   │   └── HomePage.tsx           # Shell principal autenticado
│   ├── styles/
│   │   └── theme.css              # Tokens CSS de Google Stitch (Light & Dark)
│   ├── types/
│   │   └── database.ts            # Tipos TypeScript del dominio
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
│   └── schema.sql                 # Tablas, Seed Data, Políticas RLS y Realtime
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
└── vite.config.ts
```

---

## 🚀 1. Instalación Local

1. Clona este repositorio:
   ```bash
   git clone https://github.com/tu-usuario/jardin-secreto.git
   cd jardin-secreto
   ```
2. Instala las dependencias (requiere Node.js 18+):
   ```bash
   npm install
   ```
3. Crea tu archivo `.env` a partir de la plantilla:
   ```bash
   cp .env.example .env
   ```
   *(En Windows PowerShell puedes usar `Copy-Item .env.example .env`)*

---

## 🗄️ 2. Configurar Supabase (Plan Gratuito)

1. Crea una cuenta gratuita en [supabase.com](https://supabase.com/) y haz clic en **New Project**.
2. Una vez creado el proyecto, ve a **Project Settings > API** y copia:
   - **Project URL** → pégala en `VITE_SUPABASE_URL` dentro de tu `.env`.
   - **anon public key** → pégala en `VITE_SUPABASE_ANON_KEY` dentro de tu `.env`.
3. **(Opcional para pruebas rápidas):** Si quieres que los usuarios puedan entrar inmediatamente tras registrarse sin esperar correo de confirmación, ve a **Authentication > Providers > Email** y desactiva **Confirm email**.

---

## 🧾 3. Ejecutar el Script SQL en Supabase

1. En el panel de tu proyecto de Supabase, abre **SQL Editor** en el menú izquierdo y haz clic en **New query**.
2. Copia todo el contenido del archivo [`supabase/schema.sql`](./supabase/schema.sql) y pégalo en el editor.
3. Haz clic en **Run**. Esto creará automáticamente:
   - La tabla `public.plants` con las 7 especies iniciales (**Ruda, Romero, Sábila, Perejil, Orégano, Cidrón y Yerbabuena**).
   - La tabla `public.plant_locations` con validación de estado (`Diva`, `Falta agua`, `Falta abono`).
   - Las políticas **Row Level Security (RLS)** para lectura, inserción y actualización exclusivas para usuarios autenticados (`auth.role() = 'authenticated'`).
   - La suscripción a **Supabase Realtime** para que el contador global y el mapa se actualicen en vivo.

---

## 💻 4. Ejecutar en Desarrollo

```bash
npm run dev
```

Abre la URL local que muestre Vite (por defecto `http://localhost:5173`). Para probar la geolocalización en tu celular dentro de la misma red Wi-Fi, recuerda que los navegadores exigen HTTPS en dispositivos externos (puedes probar en `localhost` en tu PC o desplegar directo gratis en Vercel/Netlify).

---

## ☁️ 5. Despliegue Gratuito (Vercel o Netlify)

### Opción A: Vercel
1. Sube este repositorio a tu cuenta de GitHub.
2. Entra a [vercel.com](https://vercel.com/), importa el repositorio y selecciona el framework **Vite**.
3. En **Environment Variables**, agrega:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Haz clic en **Deploy**. ¡Listo, tendrás HTTPS automático para usar el GPS desde cualquier celular!

### Opción B: Netlify
1. Entra a [netlify.com](https://netlify.com/) y selecciona **Add new site > Import an existing project**.
2. Configura:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
3. En **Site configuration > Environment variables**, agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Haz clic en **Deploy site**.

---

## 🌱 Funcionalidades Principales

- **Autenticación Colaborativa:** Registro e inicio de sesión con correo y contraseña antes de visualizar o editar el repositorio común.
- **Mapa Interactivo Full-Screen:** Contador global en tiempo real, filtros por especie o estado (`Diva`, `Falta agua`, `Falta abono`), cambio de capa CartoDB / OpenStreetMap y botón de centrado GPS.
- **Ficha de Planta (Bottom Sheet):** Al tocar un pin se muestra la especie, descripción, coordenadas, usuario/fecha de registro, cambio rápido de estado en sitio (por ejemplo pasar a `Diva` tras regar) y botón **"Cómo llegar"** hacia Google Maps.
- **Biblioteca Aromática:** Directorio con conteo de puntos por especie, creación manual de nuevas especies y filtrado directo en el mapa.
- **Asistente de 4 Pasos (`+ Agregar planta al mapa`):** Selección/creación de especie → captura GPS con pin arrastrable para ajuste fino → selección visual de estado → notas opcionales y guardado en Supabase.
