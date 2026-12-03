/* SaborIA · Features v4: modo invitado limpio, cuentas con chats guardados, ruleta, cerca de mí, nube e IA */
const API = ()=>{
  const custom=localStorage.getItem("saboria_api_base");
  if(custom) return custom.replace(/\/$/, "");
  if(location.hostname && location.hostname!=="" && !location.href.startsWith("file:")) return "";
  return "http://localhost:3001";
};

// ---- Autenticación (Invitado vs Cuenta Logueada) ----
function currentUser(){
  try {
    const u = JSON.parse(localStorage.getItem("saboria_user") || "null");
    return (u && u.email) ? u : null;
  } catch { return null; }
}

function loginMock(){
  const email = prompt("Ingresá tu email para iniciar sesión y guardar tus chats y favoritos:", "");
  if (!email) return;
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail.includes("@")) {
    toast("⚠️ Ingresá un email válido (ej: nombre@gmail.com)");
    return;
  }
  const name = cleanEmail.split("@")[0];
  const u = { name, email: cleanEmail, avatar: "🧑‍🍳", plan: "pro" };
  localStorage.setItem("saboria_user", JSON.stringify(u));
  sessionStorage.removeItem("saboria_guest_favs");
  renderUser();
  updateFavCount();
  if ($("view-hist")?.classList.contains("active")) renderHist();
  if ($("view-favs")?.classList.contains("active")) renderFavs();
  toast(`👋 Sesión iniciada como ${name}. Tus chats se guardan en esta cuenta.`);
}

function logout(){
  localStorage.removeItem("saboria_user");
  sessionStorage.removeItem("saboria_guest_favs");
  renderUser();
  updateFavCount();
  if (typeof reiniciarChat === "function") reiniciarChat();
  if ($("view-hist")?.classList.contains("active")) renderHist();
  if ($("view-favs")?.classList.contains("active")) renderFavs();
  toast("🔒 Cerraste sesión · Ahora estás en modo invitado limpio");
}

function renderUser(){
  const u = currentUser();
  const el = $("userBox");
  if (!el) return;
  el.innerHTML = u
    ? `<span>${u.avatar} <b>${esc(u.name)}</b> <span class="mut">(${esc(u.email)})</span></span> <button class="btn" onclick="logout()">Cerrar sesión</button>`
    : `<span class="mut">👤 Modo invitado · Iniciá sesión para guardar tus chats y favoritos</span> <button class="btn primary" onclick="loginMock()">🔑 Iniciar sesión</button>`;
}

// ---- Mejora de Historial: muestra aviso en invitado y permite restaurar chats en cuenta ----
const _origRenderHist = typeof renderHist === "function" ? renderHist : null;
window.renderHist = function(){
  if (_origRenderHist) _origRenderHist();
  const u = currentUser();
  const listEl = $("histList");
  if (!listEl) return;

  if (!u) {
    listEl.innerHTML = `<div class="empty">👤 Estás en <b>modo invitado</b>. Ningún chat previo se guarda ni se muestra acá.<br><br><button class="btn primary" onclick="loginMock()">🔑 Iniciar sesión para guardar tus chats</button></div>`;
    return;
  }

  const h = DB.hist();
  if (!h.length) {
    listEl.innerHTML = `<div class="empty">Todavía no tenés chats guardados en <b>${esc(u.email)}</b>. Probá pedirle recomendaciones al agente.</div>`;
    return;
  }

  listEl.innerHTML = h.map((x, idx) => `
    <div class="rev">
      <div class="row">
        <div>“${esc(x.q || x.resumen)}” → <b>${(x.top || []).map(id => esc(DB.getById(id)?.nombre || id)).join(" · ")}</b></div>
        <span style="flex:1"></span>
        ${x.chatHTML ? `<button class="btn primary" onclick="restaurarChat(${idx})">💬 Abrir chat</button>` : ""}
      </div>
      <div class="mut">${new Date(x.fecha).toLocaleString("es-AR")}</div>
    </div>
  `).join("");
};

function restaurarChat(idx){
  const h = DB.hist();
  const item = h[idx];
  if (!item) return;
  document.querySelector('nav button[data-view="chat"]')?.click();
  if (item.estado && typeof agent !== "undefined") {
    agent.estado = JSON.parse(JSON.stringify(item.estado));
  }
  if (item.chatHTML && $("messages")) {
    $("messages").innerHTML = item.chatHTML;
    $("messages").scrollTop = $("messages").scrollHeight;
  }
  if (typeof verTop === "function") verTop(false);
  toast("💬 Chat restaurado");
}

// ---- ruleta ----
function ruleta(){
  const lista=DB.getAll();
  const box=$("ruletaBox"); box.innerHTML=`<div style="font-size:54px">🎰</div><div class="mut">Girando…</div>`;
  let i=0; const iv=setInterval(()=>{
    box.innerHTML=`<div style="font-size:54px">${lista[Math.floor(Math.random()*lista.length)].emoji}</div><div class="mut">${esc(lista[Math.floor(Math.random()*lista.length)].nombre)}…</div>`;
    if(++i>10){ clearInterval(iv);
      const g=lista[Math.floor(Math.random()*lista.length)];
      box.innerHTML=`<div style="font-size:54px">${g.emoji}</div><h3 style="margin:6px 0">${esc(g.nombre)}</h3><div class="mut">★${g.rating} · ${esc(g.barrio)} · ${g.precio}</div>
      <div class="btns" style="justify-content:center"><button class="btn acc" onclick="abrirDetalle('${g.id}')">Ver y ¡vamos! 🍽️</button><button class="btn" onclick="ruleta()">↻ Otra</button></div>`;
      DB.pushHist({q:"🎰 ruleta random",resumen:g.nombre,top:[g.id]});
    }
  },120);
}

// ---- cerca de mí ----
async function cercaDeMi(){
  const box=$("cercaBox"); box.innerHTML=`<div class="mut">📍 Pidiendo ubicación…</div>`;
  const pos=await pedirUbicacion();
  let lista=DB.getAll();
  if(pos){ lista=enrichWithDist(lista,pos.lat,pos.lng); box.innerHTML=`<div class="mut">📍 A ${pos.lat.toFixed(3)}, ${pos.lng.toFixed(3)} · ordenados por distancia</div>`+lista.slice(0,6).map(r=>miniCardCerca(r)).join(""); }
  else{ box.innerHTML=`<div class="mut">Sin GPS (permiso denegado). Te muestro por barrio + botón Maps con ruta.</div>`+lista.slice(0,6).map(r=>miniCardCerca(r)).join(""); }
}
function miniCardCerca(r){
  return `<div class="mini"><b>${r.emoji} ${esc(r.nombre)}</b><div class="mut">${r._km!=null?`📏 ${r._km.toFixed(1)} km · `:""}★${r.rating} · ${esc(r.barrio)}</div>
  <div class="btns"><button class="btn primary" onclick="abrirDetalle('${r.id}')">Detalle</button><a class="btn" target="_blank" href="${mapsDir(r)}">🧭 Cómo llegar</a></div></div>`;
}

// ---- nube de keywords ----
function renderNube(){
  const el=$("nube"); if(!el) return;
  const top=nubeKeywords(DB.getAll());
  el.innerHTML=top.map(([w,n])=>`<span class="chip" style="font-size:${11+Math.min(n,8)}px" onclick="buscarKeyword('${esc(w)}')">${esc(w)} <span class="mut">×${n}</span></span>`).join("");
}
function buscarKeyword(w){ document.querySelector('nav button[data-view="explorar"]').click(); $("q").value=w; renderTodos(); }

// ---- resumen IA en modal detalle (mejora abrirDetalle) ----
const _abrirDetalle=typeof abrirDetalle!=="undefined"?abrirDetalle:null;
async function detalleConIA(id){
  if(_abrirDetalle) _abrirDetalle(id);
  const r=DB.getById(id); if(!r) return;
  const box=$("modalBox"); const div=document.createElement("div");
  div.innerHTML=`<div class="why">🤖 <b>Resumiendo reseñas con IA…</b></div>`; box.appendChild(div);
  const {txt,fuente}=await resumenIA(r);
  div.innerHTML=`<div class="why">🤖 <b>Resumen IA (${fuente}):</b> ${esc(txt)}</div>
  <div class="mut">📍 <a target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(r.nombre+" "+(r.direccion||r.barrio))}">Ver en Google Maps</a> · 🧭 <a target="_blank" href="${mapsDir(r)}">Cómo llegar</a></div>
  <iframe title="mapa" style="width:100%;height:220px;border:0;border-radius:14px;margin-top:8px" loading="lazy" src="${mapsEmbed(r)}"></iframe>`;
}
window.abrirDetalle=detalleConIA;

// ---- API base + sync nube ----
function renderApiBox(){
  const el=$("apiBox"); if(!el) return;
  el.innerHTML=`<label>API backend URL</label><div class="row"><input id="apiUrl" style="flex:1" value="${esc(localStorage.getItem("saboria_api_base")||"http://localhost:3001")}"><button class="btn primary" onclick="guardarApi()">Conectar</button><button class="btn" onclick="probarApi()">Probar</button></div><div class="mut" id="apiMsg">El front funciona 100% offline. Si levantás <b>backend/</b>, se habilita OpenAI + nube.</div>`;
}
function guardarApi(){ localStorage.setItem("saboria_api_base",$("apiUrl").value.trim()); toast("API guardada"); }
async function probarApi(){
  try{ const r=await fetch(API()+"/api/health"); const j=await r.json(); $("apiMsg").textContent=`✅ Conectado: ${j.total} restaurantes en backend · ${j.time}`; }
  catch{ $("apiMsg").textContent="❌ No responde. Corré: cd backend && npm i && npm start"; }
}

// init features cuando carga
window.addEventListener("load",()=>{ renderUser(); renderNube(); renderApiBox(); });