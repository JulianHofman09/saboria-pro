/* SaborIA · Features v3: ruleta, cerca de mí, auth mock, nube, nube de keywords, IA resumen */
const API = ()=>{
  const custom=localStorage.getItem("saboria_api_base");
  if(custom) return custom.replace(/\/$/, "");
  // en producción el backend sirve el front: usar mismo origen (/api/...)
  if(location.hostname && location.hostname!=="" && !location.href.startsWith("file:")) return "";
  return "http://localhost:3001";
};

// ---- usuario mock (futura auth Google) ----
function currentUser(){ try{return JSON.parse(localStorage.getItem("saboria_user")||"null");}catch{return null;} }
function loginMock(){
  const u={name:"Invitado Foodie",email:"invitado@saboria.app",avatar:"🧑‍🍳",plan:"free"};
  localStorage.setItem("saboria_user",JSON.stringify(u)); renderUser(); toast("👋 Sesión iniciada (mock). Próximo: Google OAuth");
}
function logout(){ localStorage.removeItem("saboria_user"); renderUser(); }
function renderUser(){
  const u=currentUser(); const el=$("userBox"); if(!el) return;
  el.innerHTML=u?`<span>${u.avatar} ${esc(u.name)}</span> <button class="btn" onclick="logout()">Salir</button>`
    :`<button class="btn primary" onclick="loginMock()">🔑 Entrar (demo)</button> <span class="mut">favs en nube cuando haya backend</span>`;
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
// re-bindear: las cards llaman a abrirDetalle -> redirigir a IA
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
