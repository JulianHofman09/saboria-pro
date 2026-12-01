// SaborIA Pro API v3 — producción real (SQLite persistente + JSON fallback + Places + OpenAI)
// Node 20+ · `npm i && npm start` · ENV en backend/.env (ver .env.example)
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");

// ---- .env manual (sin dependencias) ----
try {
  const envFile = path.join(__dirname, ".env");
  if (fs.existsSync(envFile)) {
    fs.readFileSync(envFile, "utf8").split("\n").forEach(l => {
      const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    });
  }
} catch {}

const PORT = process.env.PORT || 3001;
const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.FRONT_ORIGIN?.split(",") || true }));
app.use(express.json({ limit: "1mb" }));
app.use((req, _, next) => { console.log(new Date().toISOString(), req.method, req.url); next(); });

// ---------- DB: SQLite (node:sqlite) con fallback a JSON ----------
let useSqlite = false, sqlite = null;
const SQLITE_FILE = process.env.DB_FILE || path.join(__dirname, "saboria.db");
const JSON_FILE = path.join(__dirname, "db.json");

function seedFromJS() {
  try {
    const src = fs.readFileSync(path.join(ROOT, "js/db.js"), "utf8");
    const m = src.match(/const SEED = (\[[\s\S]*?\n\]);/);
    if (!m) return [];
    return eval(m[1].replace(/\];\s*$/, "]"));
  } catch (e) { console.error("seed fail", e.message); return []; }
}

let mem = { restaurantes: [], reviews: [], historial: [] };
try {
  const { DatabaseSync } = await import("node:sqlite");
  sqlite = new DatabaseSync(SQLITE_FILE);
  sqlite.exec(`CREATE TABLE IF NOT EXISTS restaurantes (id TEXT PRIMARY KEY, data TEXT);
    CREATE TABLE IF NOT EXISTS reviews (id INTEGER PRIMARY KEY AUTOINCREMENT, restId TEXT, t TEXT, r INTEGER, a TEXT, fecha TEXT);
    CREATE TABLE IF NOT EXISTS historial (id INTEGER PRIMARY KEY AUTOINCREMENT, texto TEXT, top TEXT, fecha TEXT);`);
  useSqlite = true;
  console.log("📦 SQLite OK:", SQLITE_FILE);
} catch (e) { console.log("⚠️ SQLite no disponible, uso JSON:", e.message); }

function dbAll() {
  if (useSqlite) {
    const rows = sqlite.prepare("SELECT data FROM restaurantes").all();
    return rows.map(r => JSON.parse(r.data));
  }
  return mem.restaurantes;
}
function dbGet(id) {
  if (useSqlite) {
    const row = sqlite.prepare("SELECT data FROM restaurantes WHERE id=?").get(id);
    return row ? JSON.parse(row.data) : null;
  }
  return mem.restaurantes.find(r => r.id === id);
}
function dbInsert(r) {
  if (useSqlite) sqlite.prepare("INSERT OR REPLACE INTO restaurantes (id,data) VALUES (?,?)").run(r.id, JSON.stringify(r));
  else { mem.restaurantes.unshift(r); persistJSON(); }
}
function dbDelete(id) {
  if (useSqlite) sqlite.prepare("DELETE FROM restaurantes WHERE id=?").run(id);
  else { mem.restaurantes = mem.restaurantes.filter(r => r.id !== id); persistJSON(); }
}
function dbReviews(restId) {
  if (useSqlite) return sqlite.prepare("SELECT t,r,a,fecha FROM reviews WHERE restId=? ORDER BY id DESC").all(restId);
  return mem.reviews.filter(x => x.restId === restId);
}
function dbAddReview(o) {
  if (useSqlite) sqlite.prepare("INSERT INTO reviews (restId,t,r,a,fecha) VALUES (?,?,?,?,?)").run(o.restId, o.t, o.r, o.a, new Date().toISOString());
  else { mem.reviews.push(o); persistJSON(); }
}
function persistJSON() { try { fs.writeFileSync(JSON_FILE, JSON.stringify(mem, null, 2)); } catch {} }

// seed inicial
(function init() {
  const seed = seedFromJS();
  if (useSqlite) {
    const n = sqlite.prepare("SELECT COUNT(*) c FROM restaurantes").get().c;
    if (n === 0) { const ins = sqlite.prepare("INSERT INTO restaurantes (id,data) VALUES (?,?)"); seed.forEach(r => ins.run(r.id, JSON.stringify(r))); console.log(`🌱 Seed SQLite: ${seed.length}`); }
  } else {
    if (fs.existsSync(JSON_FILE)) { try { mem = JSON.parse(fs.readFileSync(JSON_FILE, "utf8")); } catch { mem = { restaurantes: seed, reviews: [], historial: [] }; } }
    else mem = { restaurantes: seed, reviews: [], historial: [] };
    if (!mem.restaurantes.length) mem.restaurantes = seed;
    persistJSON();
  }
})();

// ---------- helpers ----------
const norm = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const allRev = r => [...dbReviews(r.id).map(x => ({ t: x.t, a: x.a || "Web", r: x.r })), ...r.resenas];
const ratingOf = r => {
  const ex = dbReviews(r.id);
  if (!ex.length) return r.rating;
  return Math.round(((r.rating * r.nResenas + ex.reduce((s,x)=>s+x.r,0)) / (r.nResenas + ex.length)) * 10) / 10;
};
const COORDS = {"Palermo":[-34.577,-58.43],"Belgrano":[-34.562,-58.458],"Recoleta":[-34.588,-58.393],"San Telmo":[-34.621,-58.373],"Centro":[-34.604,-58.382],"Puerto Madero":[-34.614,-58.364],"Villa Crespo":[-34.594,-58.44],"Chacarita":[-34.588,-58.454],"Caballito":[-34.616,-58.44],"La Boca":[-34.634,-58.363],"Colegiales":[-34.572,-58.448]};
const hav = (a,b,c,d)=>{ const R=6371,t=x=>x*Math.PI/180; const h=Math.sin(t(c-a)/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(t(d-b)/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };

function filtrar(q) {
  let lista = dbAll().map(r => ({ ...r, rating: ratingOf(r) }));
  if (q.barrio) { const a = String(q.barrio).split(","); lista = lista.filter(r=>a.includes(r.barrio)); }
  if (q.tipo) { const a = String(q.tipo).split(","); lista = lista.filter(r=>r.tipos.some(t=>a.includes(t))); }
  if (q.precio) { const a = String(q.precio).split(","); lista = lista.filter(r=>a.includes(r.precio)); }
  if (q.minRating) lista = lista.filter(r=>r.rating >= +q.minRating);
  if (q.extras) { const a = String(q.extras).split(","); lista = lista.filter(r=>a.every(x=>norm(r.extras.join(" ")+" "+r.keywords.join(" ")+" "+r.ambiente.join(" ")).includes(norm(x)))); }
  if (q.q) { const nq = norm(q.q); lista = lista.filter(r=>norm(r.nombre+" "+r.barrio+" "+r.tipos.join(" ")+" "+r.keywords.join(" ")+" "+allRev(r).map(x=>x.t).join(" ")).includes(nq)); }
  if (q.lat && q.lng) {
    lista = lista.map(r=>{ const c = COORDS[r.barrio]||[-34.603,-58.38]; return {...r,_km: Math.round(hav(+q.lat,+q.lng,c[0],c[1])*10)/10}; }).sort((a,b)=>a._km-b._km);
    if (q.maxKm) lista = lista.filter(r=>r._km <= +q.maxKm);
  }
  return lista;
}
function rankear(lista, texto) {
  const keys = norm(texto).split(/[^a-zñ]+/).filter(w=>w.length>3);
  return lista.map(r=>{
    let s = r.rating*10; const hits=[];
    keys.forEach(k=>{ if(norm(r.nombre+" "+r.tipos.join(" ")+" "+r.keywords.join(" ")+" "+allRev(r).map(x=>x.t).join(" ")).includes(k)){ s+=9; hits.push(k); } });
    return {...r, score:Math.round(s), hits:[...new Set(hits)].slice(0,5), explicacion: hits.length?`Coincide con “${hits.slice(0,3).join(", ")}” en reseñas.`:`Mejor rating ★${r.rating}.`};
  }).sort((a,b)=>b.score-a.score);
}
function extractivo(ts){
  const f={}; ts.join(" ").toLowerCase().replace(/[^a-záéíóúñü ]/gi," ").split(/\s+/).filter(w=>w.length>4).forEach(w=>f[w]=(f[w]||0)+1);
  return ts.flatMap(t=>t.split(/[.!;]+/).map(s=>s.trim()).filter(Boolean)).map(x=>({x,s:x.toLowerCase().split(/\s+/).reduce((a,w)=>a+(f[w]||0),0)}))
    .sort((a,b)=>b.s-a.s).slice(0,2).map(o=>o.x).join(". ")+".";
}

// ---------- API ----------
app.get("/api/health", (_,res)=>res.json({ok:true, total:dbAll().length, sqlite:useSqlite, time:new Date().toISOString()}));
app.get("/api/config", (_,res)=>res.json({googleMapsKey: !!process.env.GOOGLE_PLACES_KEY, openai: !!process.env.OPENAI_API_KEY}));
app.get("/api/restaurantes", (req,res)=>{ const d=filtrar(req.query); res.json({total:d.length,data:d}); });
app.get("/api/restaurantes/:id", (req,res)=>{ const r=dbGet(req.params.id); if(!r) return res.status(404).json({error:"no"}); res.json({...r, rating:ratingOf(r), resenas:allRev(r)}); });
app.post("/api/restaurantes", (req,res)=>{
  const b=req.body||{};
  if(!b.nombre||!b.barrio) return res.status(400).json({error:"nombre y barrio requeridos"});
  const r={id:"c"+Date.now(),zona:"Custom",tipos:b.tipos||["Varios"],precio:b.precio||"$$",promedio:b.promedio||8000,rating:b.rating||4.2,nResenas:1,emoji:b.emoji||"🍽️",ambiente:b.ambiente||["moderno"],extras:b.extras||[],keywords:b.keywords||[],resenas:b.resenas||[{t:"Nuevo en SaborIA",a:"Admin",r:5}],...b};
  dbInsert(r); res.status(201).json(r);
});
app.delete("/api/restaurantes/:id", (req,res)=>{
  if(!String(req.params.id).startsWith("c")) return res.status(403).json({error:"solo customs"});
  dbDelete(req.params.id); res.json({ok:true});
});
app.post("/api/reviews/:id", (req,res)=>{
  const {t,r=5,a="Web"}=req.body||{};
  if(!t) return res.status(400).json({error:"texto requerido"});
  dbAddReview({restId:req.params.id,t,r:+r,a}); res.status(201).json({ok:true});
});
app.get("/api/recomendar", (req,res)=>{
  const texto=req.query.texto||"";
  let lista=filtrar(req.query), rel=null;
  if(lista.length<3){ rel="Filtros relajados para llegar a 3."; lista=dbAll().map(r=>({...r,rating:ratingOf(r)})); }
  res.json({top:rankear(lista,texto).slice(0,3), total:lista.length, relajada:rel});
});
app.post("/api/ai/summarize", async (req,res)=>{
  const {resenas=[]}=req.body||{};
  if(process.env.OPENAI_API_KEY){
    try{
      const r=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:"gpt-4o-mini",messages:[{role:"user",content:"Resumí en 2 líneas estas reseñas de restaurante, tono vendedor: "+resenas.slice(0,8).join(" | ")}],max_tokens:160})});
      const j=await r.json(); if(j.choices?.[0]?.message?.content) return res.json({summary:j.choices[0].message.content,fuente:"openai"});
    }catch(e){ console.error("openai",e.message); }
  }
  res.json({summary:extractivo(resenas.length?resenas:["Buen lugar","Rico"]),fuente:"extractiva-local"});
});
// Google Places proxy (opcional, requiere GOOGLE_PLACES_KEY)
app.get("/api/places", async (req,res)=>{
  const key=process.env.GOOGLE_PLACES_KEY;
  if(!key) return res.status(501).json({error:"Falta GOOGLE_PLACES_KEY en backend/.env"});
  const q=req.query.q||"parrilla Palermo Buenos Aires";
  const url=`https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(q)}&key=${key}&language=es`;
  const r=await fetch(url); const j=await r.json(); res.json(j);
});
app.get("/api/stats", (_,res)=>{
  const rs=dbAll();
  res.json({total:rs.length,prom:Math.round(rs.reduce((s,r)=>s+r.rating,0)/rs.length*10)/10,barrios:[...new Set(rs.map(r=>r.barrio))].length});
});

// ---------- front estático + SPA ----------
app.use(express.static(ROOT, { maxAge: "1h" }));
app.get("*", (req,res,next)=>{ if(req.url.startsWith("/api")) return next(); res.sendFile(path.join(ROOT,"index.html")); });

app.listen(PORT, ()=>console.log(`🍷 SaborIA PRO en http://localhost:${PORT} · API /api/health · SQLite=${useSqlite}`));
