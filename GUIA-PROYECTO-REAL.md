# 🍷 SaborIA Pro — Guía PROYECTO REAL (Windows + VS Code + GitHub + Servidor)

Esta guía te lleva de cero a proyecto real en producción. Tiempo estimado: 30–45 min.

---

## 1) Qué instalar (una sola vez)

1. **Node.js LTS** (necesario para correr el servidor):
   - Descargar de https://nodejs.org → botón LTS (20 o 22) → instalar con todo por defecto.
   - Verificar: abrí PowerShell y corré:
     ```
     node -v
     npm -v
     ```
     Tienen que mostrar versiones (ej `v20.x`).
2. **Git**: https://git-scm.com/download/win → instalar por defecto.
   Verificar: `git --version`
3. **Visual Studio Code** (ya lo tenés): instalá estas extensiones:
   - ESLint, Prettier, `SQLite Viewer` (para ver la DB), `Thunder Client` (para probar la API sin Postman).
4. **Cuenta GitHub**: https://github.com/signup (gratis).
5. **Cuenta Render** (servidor gratis): https://render.com (entrá con GitHub).

Opcional (IA y mapas reales):
- OpenAI key: https://platform.openai.com/api-keys
- Google Places key: https://console.cloud.google.com → APIs → Places API → crear key.

---

## 2) Correr el proyecto en tu PC (local)

```powershell
# 1. Entrá a la carpeta del proyecto descomprimido
cd C:\ruta\donde\descomprimiste\saboria-pro

# 2. Instalá el backend (una vez)
cd backend
npm install

# 3. Configurá variables (una vez)
copy .env.example .env
# abrí .env en VS Code y si querés pegá tus keys:
# OPENAI_API_KEY=sk-...
# GOOGLE_PLACES_KEY=...

# 4. Corré el servidor
npm start
```

Abrí en el navegador: **http://localhost:3001**
- Front completo en `/`
- API viva en `/api/health` (tiene que decir `{"ok":true,"total":30}`)
- Probar: `http://localhost:3001/api/recomendar?texto=sushi%20fresco%20palermo`

> El front funciona igual sin backend (modo offline con localStorage), pero con backend tenés SQLite persistente + IA + nube.

**Estructura real:**
```
saboria-pro/
├── index.html, css/, js/, manifest, sw.js   → FRONT (estático)
├── backend/
│   ├── server.js      → API + sirve el front (1 solo deploy)
│   ├── package.json
│   ├── .env           → TUS keys (nunca a GitHub)
│   ├── .env.example   → plantilla
│   └── saboria.db     → se crea solo (SQLite real)
├── Dockerfile + render.yaml → deploy
└── .github/workflows/ci.yml → chequeo automático
```

---

## 3) Abrirlo en Visual Studio Code

1. VS Code → File → Open Folder → elegí `saboria-pro`.
2. Terminal integrada: `Ctrl + ñ` → elegí PowerShell.
3. `cd backend; npm install; npm start`.
4. Instalá “Live Server” SOLO si querés ver el front sin backend, pero lo correcto es usar el `:3001` (así probás API + front juntos).

---

## 4) Subirlo a GitHub (paso a paso)

En PowerShell, dentro de `saboria-pro`:

```powershell
git init
git add .
git commit -m "SaborIA Pro v3 - proyecto real"
git branch -M main
# creá el repo vacío en github.com/new (nombre: saboria-pro, privado o público, SIN readme)
git remote add origin https://github.com/TU_USUARIO/saboria-pro.git
git push -u origin main
```

Cada cambio futuro:
```powershell
git add .
git commit -m "describo mi cambio"
git push
```

> El `.gitignore` ya evita subir `node_modules/`, `.env` y `*.db`. Nunca subas tus keys.

---

## 5) Ponerlo en un SERVIDOR real (gratis, Render)

1. Ya hiciste push a GitHub.
2. Entrá a https://dashboard.render.com → New → Web Service → conectá tu repo `saboria-pro`.
3. Config:
   - Build: `npm --prefix backend install`
   - Start: `node backend/server.js`
   - Plan: Free
   - Disco (para que el SQLite no se borre): Add Disk → mount `/opt/render/project/src/backend`, 1GB.
4. Environment → Add:
   - `OPENAI_API_KEY` (opcional)
   - `GOOGLE_PLACES_KEY` (opcional)
5. Deploy → te da URL tipo `https://saboria-pro.onrender.com` 🎉
   - Esa URL ya sirve front + API. Compartila.

Alternativas: Railway (`railway.app`, mismo start), VPS con Docker:
```
docker build -t saboria .
docker run -p 3001:3001 --env-file backend/.env saboria
```

---

## 6) Siguiente nivel (cuando quieras)

- [ ] Dominio propio: en Render → Custom Domain.
- [ ] Google Login real: te lo dejo como próximo paso (Google Identity + tabla users en SQLite).
- [ ] Google Places real: ya está el proxy `GET /api/places?q=` — solo falta la key y mostrar fotos en el front.
- [ ] Backup DB: el archivo `backend/saboria.db` es tu DB. Copialo para backup.

---

## Ayuda rápida de errores

| Error | Solución |
|---|---|
| `node no se reconoce` | Reinstalá Node y cerrá/abrí PowerShell |
| `EADDRINUSE 3001` | Otro server corriendo: `netstat -ano \| findstr 3001` y matalo, o cambiá `PORT=3002` en `.env` |
| `fetch failed /api` en file:// | Abrí vía `http://localhost:3001`, no doble-click al html |
| Render borra datos | Agregaste el Disk? Sin disco, el free reinicia limpio |
| Quiero resetear DB | Borrá `backend/saboria.db` y reiniciá: se re-seedea con los 30 |

Hecho con ♥ para que sea un proyecto real, no una maqueta.
