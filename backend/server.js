import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, "..");

// Carga manual de .env
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, "utf8").split("\n").forEach((line) => {
    const clean = line.trim();
    if (!clean || clean.startsWith("#")) return;
    const eq = clean.indexOf("=");
    if (eq > 0) {
      const k = clean.slice(0, eq).trim();
      const v = clean.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[k]) process.env[k] = v;
    }
  });
}

const app = express();
const PORT = process.env.PORT || 3001;
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || "";

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(express.static(ROOT_DIR));

// Base de datos persistente en archivo JSON (usuarios, chats por usuario, favoritos y locales extra)
const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = path.join(DATA_DIR, "saboria_store.json");

function readStore() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
      return {
        users: parsed.users || [],
        sessions: parsed.sessions || {},
        chats: parsed.chats || {},
        customRestaurants: parsed.customRestaurants || [],
        extraReviews: parsed.extraReviews || {}
      };
    }
  } catch (e) {
    console.error("Error leyendo store:", e.message);
  }
  return { users: [], sessions: {}, chats: {}, customRestaurants: [], extraReviews: {} };
}

function writeStore(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (e) {
    console.error("Error guardando store:", e.message);
  }
}

function hashPass(pass) {
  return crypto.createHash("sha256").update(String(pass) + "_saboria_salt").digest("hex");
}

function getUserFromReq(req, store) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !store.sessions[token]) return null;
  const userId = store.sessions[token];
  return store.users.find((u) => u.id === userId) || null;
}

// --- ENDPOINTS DE AUTENTICACIÓN ---
app.post("/api/auth/register", (req, res) => {
  const { nombre, email, password } = req.body || {};
  if (!nombre || !email || !password || String(password).length < 4) {
    return res.status(400).json({ ok: false, error: "Completá nombre, email y contraseña (mín. 4 caracteres)." });
  }
  const store = readStore();
  const cleanEmail = String(email).trim().toLowerCase();
  if (store.users.some((u) => u.email === cleanEmail)) {
    return res.status(409).json({ ok: false, error: "Ese correo ya está registrado." });
  }
  const user = {
    id: "u_" + Date.now(),
    nombre: String(nombre).trim(),
    email: cleanEmail,
    passHash: hashPass(password),
    favs: [],
    createdAt: new Date().toISOString()
  };
  store.users.push(user);
  const token = crypto.randomBytes(24).toString("hex");
  store.sessions[token] = user.id;
  store.chats[user.id] = store.chats[user.id] || [];
  writeStore(store);

  res.json({
    ok: true,
    token,
    user: { id: user.id, nombre: user.nombre, email: user.email, favs: user.favs },
    chats: store.chats[user.id]
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const store = readStore();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const user = store.users.find((u) => u.email === cleanEmail && u.passHash === hashPass(password));
  if (!user) {
    return res.status(401).json({ ok: false, error: "Correo o contraseña incorrectos." });
  }
  const token = crypto.randomBytes(24).toString("hex");
  store.sessions[token] = user.id;
  writeStore(store);

  res.json({
    ok: true,
    token,
    user: { id: user.id, nombre: user.nombre, email: user.email, favs: user.favs || [] },
    chats: store.chats[user.id] || []
  });
});

app.get("/api/auth/me", (req, res) => {
  const store = readStore();
  const user = getUserFromReq(req, store);
  if (!user) return res.status(401).json({ ok: false });
  res.json({
    ok: true,
    user: { id: user.id, nombre: user.nombre, email: user.email, favs: user.favs || [] },
    chats: store.chats[user.id] || []
  });
});

app.post("/api/auth/logout", (req, res) => {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const store = readStore();
  if (token && store.sessions[token]) {
    delete store.sessions[token];
    writeStore(store);
  }
  res.json({ ok: true });
});

// --- SINCRONIZAR FAVORITOS Y CHATS DEL USUARIO ---
app.post("/api/user/favs", (req, res) => {
  const store = readStore();
  const user = getUserFromReq(req, store);
  if (!user) return res.status(401).json({ ok: false });
  user.favs = Array.isArray(req.body?.favs) ? req.body.favs : [];
  writeStore(store);
  res.json({ ok: true, favs: user.favs });
});

app.post("/api/user/chats", (req, res) => {
  const store = readStore();
  const user = getUserFromReq(req, store);
  if (!user) return res.status(401).json({ ok: false });
  store.chats[user.id] = Array.isArray(req.body?.chats) ? req.body.chats.slice(0, 40) : [];
  writeStore(store);
  res.json({ ok: true });
});

// --- IA ANTHROPIC CLAUDE ---
async function llamarClaude(systemPrompt, messagesArray) {
  if (!ANTHROPIC_KEY) {
    throw new Error("Falta configurar ANTHROPIC_API_KEY");
  }
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 700,
      system: systemPrompt,
      messages: messagesArray
    })
  });
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error?.message || `Error HTTP ${resp.status}`);
  }
  return data.content?.[0]?.text || "";
}

app.get("/api/config", (req, res) => {
  res.json({
    ok: true,
    anthropicConfigured: Boolean(ANTHROPIC_KEY),
    keyPrefix: ANTHROPIC_KEY ? ANTHROPIC_KEY.slice(0, 10) + "..." : null
  });
});

app.post("/api/ai/test", async (req, res) => {
  try {
    const respuesta = await llamarClaude(
      "Sos un asistente gastronómico de Buenos Aires. Respondé en una oración corta.",
      [{ role: "user", content: req.body?.mensaje || "Decime hola y confirmá que estás conectado." }]
    );
    res.json({ ok: true, respuesta });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/chat", async (req, res) => {
  try {
    const { mensaje, historial, restaurantes } = req.body || {};
    const contexto = (restaurantes || [])
      .slice(0, 25)
      .map(
        (r) =>
          `- ID:${r.id} | ${r.nombre} | Barrio: ${r.barrio} | Dirección: ${r.direccion} | Cocina: ${r.tipos.join(", ")} | Precio: ${r.precio} (~$${r.promedio}) | Rating: ${r.rating} | Reseñas: ${r.resenas.map((x) => x.t).join(" / ")}`
      )
      .join("\n");

    const system = `Sos SaborIA, un asesor gastronómico experto de la Ciudad Autónoma de Buenos Aires (CABA).
Tu tarea es recomendar ÚNICAMENTE restaurantes de la lista proporcionada abajo que coincidan con el barrio, cocina, presupuesto o antojo del usuario.
Reglas estrictas:
1. No inventes locales fuera de la lista. Si ninguno de la lista coincide con lo pedido, decilo con honestidad y sugerí las opciones más cercanas de la lista.
2. Elegí hasta 3 ganadores y explicá por qué los elegiste citando sus platos, ubicación o reseñas.
3. Respondé en español rioplatense claro, cercano y bien estructurado.
4. Al final de tu respuesta, agregá SIEMPRE una última línea exacta con los IDs elegidos en este formato:
IDS_RECOMENDADOS: id1,id2,id3

Locales candidatos en CABA:
${contexto}`;

    const msgs = [];
    if (Array.isArray(historial)) {
      historial.slice(-6).forEach((m) => {
        if (m.role === "user" || m.role === "assistant") {
          msgs.push({ role: m.role, content: String(m.text || m.content || "") });
        }
      });
    }
    msgs.push({ role: "user", content: String(mensaje || "") });

    const reply = await llamarClaude(system, msgs);
    res.json({ ok: true, reply });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`SaborIA Pro corriendo en http://localhost:${PORT}`);
  console.log(`Anthropic API Key detectada: ${ANTHROPIC_KEY ? "SÍ" : "NO"}`);
});
