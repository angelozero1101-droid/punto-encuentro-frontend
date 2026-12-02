# Punto de Encuentro — Guía de Frontend (React + Vite) y Despliegue en Vercel

Este proyecto contiene una interfaz web independiente en **React + Vite** pensada para desplegarse en **Vercel** y conectarse a la API de **Laravel** desplegada en **Railway** (`https://mi-laravel-production-cf3959fb.up.railway.app/api/v1`), consumiendo URLs de imágenes (incluidas las de **Cloudinary**).

## 1. Probar en tu PC (VS Code + Terminal)

1. Descomprime este ZIP en una carpeta separada de tu proyecto Laravel (por ejemplo `C:\punto-encuentro-frontend`).
2. Abre esa carpeta en **VS Code**.
3. En la terminal integrada de VS Code, ejecuta:
   ```bash
   npm install
   npm run build
   ```
4. Verifica que se cree la carpeta `dist/` con `index.html` dentro.

## 2. Subir a GitHub

1. Crea un repositorio nuevo en GitHub (por ejemplo `punto-encuentro-frontend`).
2. En la terminal de VS Code, dentro de la carpeta del frontend, ejecuta:
   ```bash
   git init
   git add .
   git commit -m "Frontend React + Vite para Vercel"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/punto-encuentro-frontend.git
   git push -u origin main
   ```

## 3. Desplegar en Vercel

1. Ve a **Vercel** → **+ Create New** → **Project**.
2. Selecciona e importa el repositorio del frontend desde GitHub.
3. Confirma los ajustes:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./` (o la subcarpeta donde esté `package.json`)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. En **Environment Variables**, agrega:
   - Clave: `VITE_API_URL`
   - Valor: `https://mi-laravel-production-cf3959fb.up.railway.app/api/v1`
5. Haz clic en **Deploy** y abre tu enlace `https://...vercel.app`.
