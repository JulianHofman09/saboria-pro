# SaborIA Pro 🍷 — Agente de restaurantes

Proyecto escalable para decidir **a qué restaurante ir** con IA conversacional + reseñas + palabras clave.

## Estructura (lista para crecer)
```
saboria-pro/
├── index.html          # layout + vistas (agente, explorar, favs, historial, admin)
├── css/style.css       # diseño
├── js/db.js            # BASE DE DATOS + persistencia (seed 30 locales + localStorage)
├── js/agent.js         # motor NLP + scoring + conversación (clase SaborAgent)
├── js/app.js           # UI controller
└── data/               # (futuro) dumps JSON / migración a backend
```

## Funciones actuales
- **Agente en 4 pasos**: barrio → cocina → precio → antojo libre. Entiende texto libre: *“sushi fresco en Palermo hasta 10000 con terraza”*, *“parrilla romántica con vino, no muy cara”*, negaciones (*“sin picante”*), rating (*“más de 4.5 estrellas”*), presupuesto (*“hasta 8000”*).
- **Scoring explicable**: filtros duros + ranking por rating y matches de keywords en reseñas. Cada card dice *por qué* ganó + citas resaltadas.
- **Siempre 3 resultados**: con relajación en cascada (extras → ambiente → tipo → barrio) y aviso de qué se relajó.
- **Explorar todo**: búsqueda full-text + multi-filtros + orden (rating/precio/reseñas).
- **Favoritos + Historial + KPIs** en localStorage.
- **Reseñas de usuarios**: publicás reseña y cambia el rating/scoring al instante.
- **Admin / DB**: alta, baja, export/import JSON, reset. Pensado para migrar a API.
- **Extras reales**: terraza, pet friendly, sin gluten, veggie, delivery, vista, reserva, etc.

## Cómo correr
Abrí `index.html` o servilo: `npx serve .` / VSCode Live Server.

## Roadmap sugerido
1. Backend: Node + Express + SQLite/Postgres, `GET /api/restaurantes`, `POST /api/reviews`.
2. Reemplazar `DB.getAll()` por `fetch('/api/...')` (ya está aislado en `db.js`).
3. IA real: endpoint `/api/recomendar` con OpenAI para resumir reseñas y extraer keywords.
4. Google Maps Places API: fotos, distancia, horarios reales, link directions.
5. Auth (Google) + favs/historial en nube + PWA + “ruleta random” + panel merchants.

## v3 — Lo nuevo (esta entrega)
- **Backend Node+Express** en `backend/` (JSON DB, sin dependencias nativas): `/api/restaurantes`, `/api/recomendar?texto=`, `/api/reviews`, `/api/ai/summarize`, `/api/stats`, sirve el front. Correr: `cd backend && npm i && npm start` → http://localhost:3001
- **IA resúmenes**: endpoint con OpenAI si hay `OPENAI_API_KEY`, fallback extractivo local (también en front `ai-local.js`). El modal detalle muestra “Resumen IA” + mapa embed + ruta.
- **Geo / Cerca de mí**: GPS + haversine + orden por km + “Cómo llegar” (Maps dir). Listo para Places API.
- **Ruleta 🎰** + **nube de keywords** clicable.
- **Auth mock + API box**: login demo, guardado de base URL del backend, botón probar conexión.
- **PWA**: manifest + icon + service worker offline.
