import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, "..");

// Carga manual de .env sin dependencias externas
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
app.use(express.json());
app.use(express.static(ROOT_DIR));

// Función auxiliar para llamar a Claude (Anthropic)
async function llamarClaude(systemPrompt, userMessage) {
  if (!ANTHROPIC_KEY) {
    throw new Error("Falta configurar ANTHROPIC_API_KEY en backend/.env");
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
      max_tokens: 600,
      system: systemPrompt,
      messages: [{ role: "user", content: userMessage }]
    })
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data.error?.message || `Error HTTP ${resp.status}`);
  }
  return data.content?.[0]?.text || "";
}

// 1. Verificar estado del servidor y de la clave
app.get("/api/config", (req, res) => {
  res.json({
    ok: true,
    anthropicConfigured: Boolean(ANTHROPIC_KEY),
    keyPrefix: ANTHROPIC_KEY ? ANTHROPIC_KEY.slice(0, 10) + "..." : null
  });
});

// 2. Endpoint de prueba directa de IA
app.post("/api/ai/test", async (req, res) => {
  try {
    const respuesta = await llamarClaude(
      "Sos un asistente gastronómico de Buenos Aires. Respondé en una oración corta.",
      req.body?.mensaje || "Decime hola y confirmá que estás conectado."
    );
    res.json({ ok: true, respuesta });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// 3. Endpoint para conectar el chat principal con Claude + tu lista de restaurantes
app.post("/api/chat", async (req, res) => {
  try {
    const { mensaje, restaurantes } = req.body;
    const contexto = (restaurantes || [])
      .slice(0, 36)
      .map(
        (r) =>
          `- ID:${r.id} | ${r.nombre} | Barrio: ${r.barrio} | Cocina: ${r.tipos.join(", ")} | Precio: ${r.precio} (~$${r.promedio}) | Rating: ${r.rating} | Reseñas: ${r.resenas.map((x) => x.t).join(" / ")}`
      )
      .join("\n");

    const system = `Sos SaborIA, un experto gastronómico de CABA.
Tu trabajo es recomendar ÚNICAMENTE restaurantes de la lista proporcionada abajo que coincidan con el barrio, comida, presupuesto o antojo del usuario.
No inventes restaurantes fuera de la lista. Elegí hasta 3 opciones ideales y explicá por qué las elegiste citando detalles de sus reseñas.
Respondé siempre en español rioplatense claro y amigable, y al final devolvé una línea exacta con formato: IDS_RECOMENDADOS: id1,id2,id3

Lista disponible en CABA:
${contexto}`;

    const reply = await llamarClaude(system, mensaje);
    res.json({ ok: true, reply });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`SaborIA corriendo en http://localhost:${PORT}`);
  console.log(`Anthropic API Key detectada: ${ANTHROPIC_KEY ? "SÍ (" + ANTHROPIC_KEY.slice(0, 10) + "...)" : "NO"}`);
});