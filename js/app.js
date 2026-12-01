/* SaborIA Pro · UI controller */
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function toast(m){ const t=$("toast"); t.textContent=m; t.style.display="block"; setTimeout(()=>t.style.display="none",2200); }
function hl(texto,keys){ let o=esc(texto); (keys||[]).forEach(k=>{ if(!k||k.length<3)return; try{o=o.replace(new RegExp(`(${k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")})`,"gi"),"<mark>$1</mark>");}catch{}}); return o; }

// ---------- navegación ----------
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("nav button").forEach(x=>x.classList.remove("active"));
  b.classList.add("active");
  document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));
  $("view-"+b.dataset.view).classList.add("active");
  if(b.dataset.view==="explorar") renderTodos();
  if(b.dataset.view==="favs") renderFavs();
  if(b.dataset.view==="hist") renderHist();
  if(b.dataset.view==="admin") renderAdmin();
});

// ---------- chips agente ----------
let F={q:"",barrios:new Set(),tipos:new Set(),precios:new Set(),extras:new Set()};
function chipRow(el,items,selSet,onCh){
  const c=$(el); c.innerHTML="";
  items.forEach(v=>{ const d=document.createElement("div"); d.className="chip"+(selSet.has(v)?" on":"");
    d.textContent=v; d.onclick=()=>{ selSet.has(v)?selSet.delete(v):selSet.add(v); onCh&&onCh(); }; c.appendChild(d); });
}
function syncAgentChips(){
  const fac=DB.facets();
  const single=(el,items,get,set)=>{ const c=$(el); c.innerHTML="";
    items.forEach(v=>{ const d=document.createElement("div"); d.className="chip"+(get().includes(v)?" on":"");
      d.textContent=v; d.onclick=()=>{ set(v); addUser(v); procesar(v); syncAgentChips(); }; c.appendChild(d); }); };
  single("cBarrio",fac.barrios,()=>agent.estado.barrios,v=>{agent.estado.barrios=agent.estado.barrios.includes(v)?[]:[v];});
  single("cTipo",fac.tipos.slice(0,14),()=>agent.estado.tipos,v=>{agent.estado.tipos=agent.estado.tipos.includes(v)?[]:[v];});
  single("cPrecio",["$","$$","$$$"],()=>agent.estado.precios,v=>{agent.estado.precios=agent.estado.precios.includes(v)?[]:[v];});
  const ca=$("cAmb"); ca.innerHTML="";
  ["romantico","con amigos","familiar","tranquilo","moderno","ocasión especial"].forEach(v=>{
    const d=document.createElement("div"); d.className="chip"+(agent.estado.ambientes.map(a=>a.toLowerCase()).includes(v)?" on":"");
    d.textContent=v; d.onclick=()=>{ agent.estado.ambientes=[v]; agent.estado.keywords.push(v); addUser(v); procesar(v); syncAgentChips(); }; ca.appendChild(d); });
  const r=agent.resumen();
  $("perfilTxt").innerHTML=`Perfil → 📍${esc(r.barrio)} · 🍽️${esc(r.tipo)} · 💰${esc(r.precio)} · 🎭${esc(r.ambiente)} · 🔑${esc(r.claves)}`;
}

// ---------- chat ----------
function addMsg(html,who="bot",quicks=[]){
  const box=$("messages"); const d=document.createElement("div"); d.className="msg "+who; d.innerHTML=html; box.appendChild(d);
  if(quicks.length){ const q=document.createElement("div"); q.className="quick";
    quicks.forEach(t=>{ const b=document.createElement("button"); b.textContent=t; b.onclick=()=>{addUser(t); procesar(t);}; q.appendChild(b); });
    box.appendChild(q); }
  box.scrollTop=box.scrollHeight;
}
function addUser(t){ const box=$("messages"); const d=document.createElement("div"); d.className="msg user"; d.textContent=t; box.appendChild(d); box.scrollTop=box.scrollHeight; }

function inicioChat(){
  $("messages").innerHTML="";
  addMsg("👋 ¡Hola! Soy <b>SaborIA</b>. Te filtro por <b>barrio, cocina, precio, rating y ambiente</b> + <b>palabras clave en reseñas</b> y te doy <b>3 ganadores explicados</b>. Podés escribir todo junto o ir paso a paso.");
  const p=agent.siguientePregunta(); addMsg(p.html,"bot",p.quicks);
}
function procesar(texto){
  const t=texto.toLowerCase();
  if(t.includes("reiniciar")||t.includes("empezar")){ reiniciarChat(); return; }
  if(t.includes("otra tanda")||t.includes("otros")){ verTop(true,true); return; }
  if(t.includes("mas barato")||t.includes("más barato")){ agent.estado.precios=["$"]; verTop(true); return; }
  if(t.includes("ver resultados")){ verTop(true); return; }
  agent.parse(texto);
  // avanzar pasos
  if(agent.paso===1&&(agent.estado.barrios.length||t.includes("cualquiera"))) agent.paso=2;
  else if(agent.paso===2&&(agent.estado.tipos.length||t.includes("cualquiera"))) agent.paso=3;
  else if(agent.paso===3&&(agent.estado.precios.length||agent.estado.maxPlata||t.includes("cualquiera"))) agent.paso=4;
  else if(agent.paso>=4){ verTop(true); return; }
  const p=agent.siguientePregunta(); addMsg(p.html,"bot",p.quicks); syncAgentChips();
}
function enviarChat(){ const i=$("input"); const v=i.value.trim(); if(!v)return; addUser(v); i.value=""; procesar(v); }
function reiniciarChat(){ agent.reset(); syncAgentChips(); $("results").innerHTML=`<div class="empty">👋 Conversación reiniciada.</div>`; $("resCount").textContent=""; inicioChat(); }

function cardHTML(r,i,keys){
  const medal=["🥇","🥈","🥉"][i]||"⭐";
  const favs=DB.favs(); const isFav=favs.includes(r.id);
  const why=r.hits?.length?`Coincide con <b>${esc(r.hits.slice(0,3).join(", "))}</b> en reseñas.`:`Mejor score por rating ★${r.rating} (${r.nResenas} reseñas).`;
  return `<div class="res-card"><div class="emoji">${r.emoji||"🍽️"}</div><div>
    <div class="row"><h3 style="margin:0">${medal} ${esc(r.nombre)}</h3>
    <span class="fav ${isFav?"on":""}" onclick="toggleFav('${r.id}');event.stopPropagation()">${isFav?"❤️":"🤍"}</span></div>
    <div class="meta"><span class="stars">★ ${r.rating}</span><span class="mut">(${r.nResenas})</span>
    <span class="tag">📍 ${esc(r.barrio)}</span><span class="tag">${esc(r.tipos.join(" · "))}</span>
    <span class="tag">${r.precio==="$$$"? "💎 $$$":r.precio==="$$"?"💰 $$":"🪙 $" } · ~$${(r.promedio||0).toLocaleString("es-AR")}</span></div>
    <div class="why">✨ <b>Por qué:</b> ${why} <span class="mut">Score ${r.score}</span></div>
    ${r.resenas.slice(0,2).map(x=>`<div class="rev">“${hl(x.t,r.hits)}” — <b>${esc(x.a)} ★${x.r}</b></div>`).join("")}
    <div class="btns"><a class="btn primary" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(r.nombre+" "+r.barrio+" restaurante")}">📍 Maps</a>
    <button class="btn" onclick="abrirDetalle('${r.id}')">Ver detalle + reseñas</button>
    <button class="btn" onclick="similarA('${r.id}')">Quiero algo así</button></div></div></div>`;
}
function verTop(forzar=false,shuffle=false){
  let {top,total,relajada}=agent.recomendar(3);
  if(shuffle){ const {top:t2}=agent.recomendar(6); top=t2.sort(()=>Math.random()-.5).slice(0,3); }
  const box=$("results"); box.innerHTML="";
  if(relajada) box.innerHTML+=`<div class="mut" style="margin-bottom:8px">💡 ${esc(relajada)}</div>`;
  box.innerHTML+=top.map((r,i)=>cardHTML(r,i,agent.estado.keywords)).join("");
  const r=agent.resumen();
  $("resCount").textContent=`${total} coinciden · ${r.barrio} · ${r.tipo} · ${r.precio}`;
  syncAgentChips();
  if(forzar){ const p={html:`🎯 Analicé <b>${total} candidatos</b> y rankeé por tus claves (<b>${esc(r.claves)}</b>). Tus 3 ganadores 👆`,quicks:["Otra tanda","Más barato","Reiniciar"]}; addMsg(p.html,"bot",p.quicks);
    DB.pushHist({q:agent.estado.texto,resumen:`${r.barrio} · ${r.tipo} · ${r.precio} · ${r.claves}`,top:top.map(x=>x.id)}); }
  updateFavCount();
}
function similarA(id){ const r=DB.getById(id); addUser("Quiero algo así: "+r.tipos[0]); agent.estado.tipos=[...r.tipos.slice(0,1)]; verTop(true); }

// ---------- explorar ----------
function renderTodos(){
  const fac=DB.facets();
  if(!$("eBarrio").dataset.init){
    chipRow("eBarrio",fac.barrios,F.barrios,renderTodos);
    chipRow("eTipo",fac.tipos,F.tipos,renderTodos);
    chipRow("ePrecio",["$","$$","$$$"],F.precios,renderTodos);
    chipRow("eExtra",["terraza","veggie","sin gluten","pet friendly","delivery","vino","vista","reserva"],F.extras,renderTodos);
    $("eBarrio").dataset.init="1";
  }
  const q=($("q").value||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  let lista=DB.getAll().filter(r=>{
    if(F.barrios.size&&!F.barrios.has(r.barrio))return false;
    if(F.tipos.size&&!r.tipos.some(t=>F.tipos.has(t)))return false;
    if(F.precios.size&&!F.precios.has(r.precio))return false;
    if(F.extras.size&&![...F.extras].every(x=> (r.extras.join(" ")+" "+r.keywords.join(" ")+" "+r.ambiente.join(" ")).toLowerCase().includes(x.toLowerCase())))return false;
    if(parseFloat($("rmin").value)>0&&r.rating<parseFloat($("rmin").value))return false;
    if(q){ const blob=(r.nombre+" "+r.barrio+" "+r.tipos.join(" ")+" "+r.keywords.join(" ")+" "+r.resenas.map(x=>x.t).join(" ")).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); if(!blob.includes(q))return false; }
    return true;
  });
  const s=$("sort").value;
  if(s==="rating")lista.sort((a,b)=>b.rating-a.rating);
  else if(s==="barato")lista.sort((a,b)=>(a.promedio||0)-(b.promedio||0));
  else if(s==="resenas")lista.sort((a,b)=>b.nResenas-a.nResenas);
  else lista.sort((a,b)=>b.rating-a.rating);
  $("todosCount").textContent=`${lista.length} restaurantes · DB total ${DB.getAll().length}`;
  $("gridTodos").innerHTML=lista.map(r=>miniCard(r)).join("")||`<div class="empty">Sin resultados. Probá relajar filtros.</div>`;
}
function miniCard(r){
  const favs=DB.favs();
  return `<div class="mini"><div class="row"><span style="font-size:34px">${r.emoji||"🍽️"}</span>
  <div><b>${esc(r.nombre)}</b><div class="mut">★ ${r.rating} (${r.nResenas}) · ${esc(r.barrio)} · ${r.precio}</div></div>
  <span style="flex:1"></span><span class="fav ${favs.includes(r.id)?"on":""}" onclick="toggleFav('${r.id}')">${favs.includes(r.id)?"❤️":"🤍"}</span></div>
  <div class="meta"><span class="tag">${esc(r.tipos.join(" · "))}</span><span class="tag">~$${(r.promedio||0).toLocaleString("es-AR")}</span></div>
  <div class="mut">${esc(r.descripcion||"")}</div>
  <div class="btns"><button class="btn primary" onclick="abrirDetalle('${r.id}')">Detalle</button>
  <a class="btn" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(r.nombre+" "+r.barrio)}">Maps</a></div></div>`;
}

// ---------- favs ----------
function toggleFav(id){ DB.toggleFav(id); updateFavCount(); verTopLigero(); renderFavs(); if($("view-explorar").classList.contains("active"))renderTodos(); toast("❤️ Favoritos actualizados"); }
function verTopLigero(){ if($("results").querySelector(".res-card")) verTop(false); }
function updateFavCount(){ const n=DB.favs().length; $("favCount").textContent=n?`(${n})`:""; }
function renderFavs(){
  const favs=DB.favs().map(id=>DB.getById(id)).filter(Boolean);
  $("gridFavs").innerHTML=favs.length?favs.map(r=>miniCard(r)).join(""):`<div class="empty">Todavía no tenés favoritos. Tocá 🤍 en cualquier resultado.</div>`;
}

// ---------- historial + stats ----------
function renderHist(){
  const all=DB.getAll();
  $("kpis").innerHTML=`
    <div><div class="mut">Restaurantes</div><b>${all.length}</b></div>
    <div><div class="mut">Rating prom.</div><b>${(all.reduce((s,r)=>s+r.rating,0)/all.length).toFixed(1)} ★</b></div>
    <div><div class="mut">Barrios</div><b>${new Set(all.map(r=>r.barrio)).size}</b></div>
    <div><div class="mut">Consultas</div><b>${DB.hist().length}</b></div>
    <div><div class="mut">Favoritos</div><b>${DB.favs().length}</b></div>`;
  const h=DB.hist();
  $("histList").innerHTML=h.length?h.map(x=>`<div class="rev">“${esc(x.q||x.resumen)}” → <b>${x.top.map(id=>esc(DB.getById(id)?.nombre||id)).join(" · ")}</b><div class="mut">${new Date(x.fecha).toLocaleString("es-AR")}</div></div>`).join(""):`<div class="empty">Sin consultas todavía. Usá el agente.</div>`;
}
function limpiarHist(){ DB.clearHist(); renderHist(); }

// ---------- detalle + reseñas ----------
function abrirDetalle(id){
  const r=DB.getById(id); if(!r)return;
  $("modalBox").innerHTML=`
    <div class="row"><span style="font-size:46px">${r.emoji}</span><div><h2 style="margin:0">${esc(r.nombre)}</h2>
    <div class="mut">★ ${r.rating} · ${r.nResenas} reseñas · 📍 ${esc(r.direccion||r.barrio)} · ${esc(r.horario||"")}</div></div></div>
    <div class="meta"><span class="tag">📍 ${esc(r.barrio)}</span><span class="tag">${esc(r.tipos.join(" · "))}</span><span class="tag">${r.precio} ~$${(r.promedio||0).toLocaleString("es-AR")}</span>${r.ambiente.map(a=>`<span class="tag">🎭 ${esc(a)}</span>`).join("")}${r.extras.map(e=>`<span class="tag">✓ ${esc(e)}</span>`).join("")}</div>
    <p>${esc(r.descripcion||"")}</p>
    <h4>💬 Reseñas (${r.resenas.length})</h4>
    ${r.resenas.map(x=>`<div class="rev">“${esc(x.t)}” — <b>${esc(x.a)} ★${x.r}</b> <span class="mut">${esc(x.f||"")}</span></div>`).join("")}
    <h4>✍️ Dejá tu reseña (alimenta al agente)</h4>
    <div class="row"><select id="nr"><option value="5">★★★★★ 5</option><option value="4">★★★★ 4</option><option value="3">★★★ 3</option></select>
    <input id="nt" placeholder="Ej: la provoleta jugosa, terraza hermosa…" style="flex:1;min-width:200px"></div>
    <div class="btns"><button class="btn acc" onclick="guardarResena('${r.id}')">Publicar reseña</button>
    <a class="btn primary" target="_blank" href="https://www.google.com/maps/search/${encodeURIComponent(r.nombre+" "+r.barrio)}">📍 Abrir en Maps</a>
    <button class="btn" onclick="cerrarModal()">Cerrar</button></div>`;
  $("modal").classList.add("open");
}
function guardarResena(id){ const t=$("nt").value.trim(); if(!t){toast("Escribí la reseña primero");return;} DB.addReview(id,{t,r:parseInt($("nr").value)}); cerrarModal(); toast("✅ ¡Reseña guardada! Ya influye en el ranking"); verTopLigero(); }
function cerrarModal(){ $("modal").classList.remove("open"); }
$("modal").addEventListener("click",e=>{ if(e.target.id==="modal") cerrarModal(); });

// ---------- admin ----------
function renderAdmin(){
  const all=DB.getAll();
  $("dbInfo").textContent=`${all.length} restaurantes (${all.filter(r=>String(r.id).startsWith("c")).length} agregados por vos) · ${all.reduce((s,r)=>s+r.resenas.length,0)} reseñas totales`;
  $("admTable").innerHTML=all.map(r=>`<tr><td>${r.emoji} ${esc(r.nombre)}</td><td>${esc(r.barrio)}</td><td>★${r.rating}</td><td>${String(r.id).startsWith("c")?`<button class="btn" onclick="borrarRest('${r.id}')">Borrar</button>`:`<span class="mut">seed</span>`}</td></tr>`).join("");
}
function agregarRest(){
  const g=id=>$(id).value.trim();
  if(!g("aNombre")||!g("aBarrio")||!g("aTipos")){toast("Completá nombre, barrio y tipos");return;}
  DB.add({nombre:g("aNombre"),barrio:g("aBarrio"),zona:"Custom",tipos:g("aTipos").split(",").map(s=>s.trim()).filter(Boolean),
    precio:$("aPrecio").value,promedio:parseInt(g("aProm"))||8000,rating:parseFloat(g("aRating"))||4.2,nResenas:1,
    direccion:g("aDir"),descripcion:g("aDesc")||"Agregado por el admin.",emoji:"🍽️",
    ambiente:g("aAmb")?g("aAmb").split(",").map(s=>s.trim()):["moderno"],extras:g("aExt")?g("aExt").split(",").map(s=>s.trim()):[],
    keywords:g("aKw")?g("aKw").split(",").map(s=>s.trim()):[],resenas:g("aRev")?g("aRev").split("\n").map(t=>({t,a:"Admin",r:5,f:"ahora"})):[{t:"Lugar nuevo en la app.",a:"Admin",r:4,f:"ahora"}]});
  ["aNombre","aBarrio","aTipos","aProm","aRating","aDir","aDesc","aAmb","aExt","aKw","aRev"].forEach(id=>$(id).value="");
  renderAdmin(); syncAgentChips(); toast("✅ Agregado a la DB");
}
function borrarRest(id){ DB.remove(id); renderAdmin(); toast("Borrado"); }
function resetDB(){ DB.resetCustom(); renderAdmin(); toast("DB custom limpia"); }
function exportar(){ const blob=new Blob([DB.exportJSON()],{type:"application/json"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="saboria-db.json"; a.click(); }
function importar(ev){ const f=ev.target.files[0]; if(!f)return; const rd=new FileReader(); rd.onload=()=>{ try{ const n=DB.importJSON(rd.result); renderAdmin(); toast(`✅ Importados ${n}`);}catch{toast("❌ JSON inválido");} }; rd.readAsText(f); }

// ---------- init ----------
syncAgentChips(); inicioChat(); updateFavCount();

/* === CONEXIÓN CON CLAUDE (/api/chat) === */
const _enviarChatLocal = typeof enviarChat === "function" ? enviarChat : null;

window.enviarChat = async function () {
  const inp = document.getElementById("input");
  const txt = inp ? inp.value.trim() : "";
  if (!txt) return;

  const low = txt.toLowerCase();
  if (low.includes("reiniciar") || low.includes("empezar")) {
    inp.value = "";
    if (typeof reiniciarChat === "function") reiniciarChat();
    return;
  }

  addUser(txt);
  inp.value = "";

  // Sincronizar filtros locales
  if (typeof agent !== "undefined") {
    agent.parse(txt);
    if (typeof syncAgentChips === "function") syncAgentChips();
  }

  // Mensaje temporal de carga
  const box = document.getElementById("messages");
  const loading = document.createElement("div");
  loading.className = "msg bot";
  loading.innerHTML = "⏳ <i>Pensando recomendación con IA...</i>";
  box.appendChild(loading);
  box.scrollTop = box.scrollHeight;

  try {
    const resp = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mensaje: txt,
        restaurantes: typeof DB !== "undefined" ? DB.getAll() : []
      })
    });
    const data = await resp.json();
    loading.remove();

    if (!data.ok) throw new Error(data.error || "Error en /api/chat");

    let reply = data.reply || "";
    let ids = [];
    const match = reply.match(/IDS_RECOMENDADOS:\s*([a-zA-Z0-9, _-]+)/i);
    if (match) {
      ids = match[1].split(",").map(s => s.trim()).filter(Boolean);
      reply = reply.replace(match[0], "").trim();
    }

    addMsg(esc(reply).replace(/\n/g, "<br>"), "bot", ["Más barato", "Otra tanda", "Reiniciar"]);

    // Mostrar las 3 tarjetas recomendadas a la derecha
    const elegidos = ids.map(id => DB.getById(id)).filter(Boolean);
    if (elegidos.length && typeof cardHTML === "function") {
      const resBox = document.getElementById("results");
      resBox.innerHTML = elegidos.map((r, i) => cardHTML(r, i, agent?.estado?.keywords || [])).join("");
      const rc = document.getElementById("resCount");
      if (rc) rc.textContent = `${elegidos.length} recomendados por IA`;
    } else if (typeof verTop === "function") {
      verTop(false);
    }
  } catch (err) {
    loading.remove();
    console.warn("Fallback local:", err.message);
    if (typeof verTop === "function") verTop(true);
  }
};