/* ============================================================
   SaborIA · Motor del Agente (NLP + scoring + conversación)
   - Extrae intents: barrio, tipo, precio, ambiente, extras, keywords, negaciones
   - Scoring: filtros duros + ranking por rating y matches en reseñas
   - Explica cada recomendación (trazabilidad)
   ============================================================ */

const norm = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

const SINONIMOS_TIPO = {
  "parrilla":["parrilla","asado","carne","bife","chorizo","vacio","ojo de bife","achuras"],
  "sushi":["sushi","rolls","roll","sashimi","omakase","makis"],
  "nikkei":["nikkei","tiradito"],
  "italiana":["italiana","pasta","sorrentinos","ravioles","risotto","lasagna","gnocchi","ñoquis"],
  "pizzería":["pizza","pizzeria","muzza","fugazza","napolitana","masa madre","picsa"],
  "mexicana":["mexicana","tacos","burrito","quesadilla","margarita","guacamole","nachos"],
  "peruana":["peruana","ceviche","lomo saltado","pisco","causa","tiradito"],
  "veggie":["veggie","vegano","vegana","vegetariano","plant based","bowls","ensalada"],
  "saludable":["saludable","sano","light","organico","poke","poké","dieta","fit"],
  "bodegón":["bodegon","milanga","milanesa","tortilla","vermouth","casero","abundante"],
  "francesa":["francesa","frances","croissant","magret","bistro","brunch frances"],
  "española":["española","español","paella","pintxos","tortilla española","jamon","txuleta"],
  "cervecería":["cerveceria","birra","cerveza","hamburguesa","burger","bar"],
  "hamburguesería":["hamburguesa","burger","papas fritas"],
  "brunch":["brunch","desayuno","merienda","cafe","café","croissant","avocado"],
  "asiática":["asiatica","ramen","pho","pad thai","wok","banh mi","vietnamita","china","japonesa"],
  "argentina contemporánea":["autor","degustacion","gourmet","pizarra","estacional","moderna argentina"],
};

const CLAVES_DETECTABLES = ["crujiente","jugoso","fresco","picante","romantico","terraza","vino","vegano","saludable","familiar","tranquilo","moderno","bife","pasta","ceviche","tacos","birra","milanga","muzza","mariscos","gluten","elegante","abundante","informal","clasico","barato","premium","vista","brunch","cafe","pisco","malbec","masa madre","omakase","ramen","poke","ceviche","vermouth"," Casero".trim().toLowerCase(),"parrilla","salmón".normalize?"salmon":"salmon","terraza","pet friendly"];

class SaborAgent {
  constructor(){ this.reset(); }
  reset(){ this.estado={barrios:[],tipos:[],precios:[],ratingMin:0,ambientes:[],extras:[],keywords:[],excluir:[],maxPlata:null,texto:""}; this.paso=0; return this.estado; }

  parse(texto){
    const t=norm(texto); this.estado.texto=texto;
    const all=DB.getAll();
    const barrios=[...new Set(all.map(r=>norm(r.barrio)))];
    // 1) barrios
    const mapaBarrio={}; all.forEach(r=>mapaBarrio[norm(r.barrio)]=r.barrio);
    Object.keys(mapaBarrio).forEach(nb=>{
      if(t.includes(nb)) this._add("barrios",mapaBarrio[nb]);
      // alias comunes
      if(nb.includes("palermo")&&t.includes("soho")) this._add("barrios",mapaBarrio[nb]);
      if(nb.includes("puerto madero")&&(t.includes("madero")||t.includes("puerto"))) this._add("barrios",mapaBarrio[nb]);
    });
    // 2) tipos por sinónimos
    Object.entries(SINONIMOS_TIPO).forEach(([canon,sins])=>{
      if(sins.some(s=>t.includes(norm(s)))){
        // mapear al nombre real de tipo si existe
        const reales=[...new Set(all.flatMap(r=>r.tipos))];
        const match= reales.find(rt=>norm(rt)===norm(canon)||norm(rt).includes(norm(canon))||norm(canon).includes(norm(rt)));
        this._add("tipos", match||canon);
      }
    });
    // 3) precio
    if(/\$ ?\$ ?\$|lujo|premium|gourmet|caro|alta gama|fancy|top/.test(t)) this._add("precios","$$$");
    if(/\$ ?\$|medio|moderado|no muy car|intermedio|tranqui de precio/.test(t)) this._add("precios","$$");
    if(/(^|\W)\$( |$)|barato|economico|barata|billetera|ahorro|estudiante|poco dinero/.test(t)) this._add("precios","$");
    const m=t.match(/hasta\s?\$?\s?(\d[\d\.]*)/); if(m) this.estado.maxPlata=parseInt(m[1].replace(/\./g,""));
    const m2=t.match(/menos de\s?\$?\s?(\d[\d\.]*)/); if(m2) this.estado.maxPlata=parseInt(m2[1].replace(/\./g,""));
    // 4) rating
    const mr=t.match(/([345]([.,]\d)?)\s?estrellas?/); if(mr) this.estado.ratingMin=parseFloat(mr[1].replace(",","."));
    if(t.includes("bien puntuado")||t.includes("mejor puntuado")||t.includes("top")) this.estado.ratingMin=Math.max(this.estado.ratingMin,4.5);
    // 5) ambientes
    ["romantico","con amigos","familiar","ocasion especial","tranquilo","moderno","informal","clasico","turistico","negocios","saludable"].forEach(a=>{
      if(t.includes(norm(a))) this._add("ambientes",a);
    });
    if(t.includes("pareja")||t.includes("cita")||t.includes("aniversario")) this._add("ambientes","romantico");
    if(t.includes("previa")||t.includes("amigos")) this._add("ambientes","con amigos");
    if(t.includes("familia")||t.includes("chicos")||t.includes("niños")||t.includes("ninos")) this._add("ambientes","familiar");
    // 6) extras
    const exMap={"terraza":"terraza","patio":"terraza","aire libre":"terraza","mascota":"pet friendly","mascotas":"pet friendly","perro":"pet friendly","pet friendly":"pet friendly","veggie":"veggie","vegetariano":"veggie","vegano":"veggie","celiaco":"sin gluten","gluten":"sin gluten","sin tacc":"sin gluten","delivery":"delivery","envio":"delivery","reserva":"reserva","reservar":"reserva","vino":"vino","malbec":"vino","vista":"vista","rio":"vista","dique":"vista","brunch":"brunch","cafe de especialidad":"café","pisco":"pisco","picante":"picante"};
    Object.entries(exMap).forEach(([k,v])=>{ if(t.includes(norm(k))) this._add("extras",v); });
    // 7) keywords libres (palabras con sentido gastronómico)
    const STOP=new Set("quiero,quiero,quieren,para,restaurante,restorant,comer,cenar,almorzar,buscar,busco,barrio,tipo,precio,bueno,buena,algo,alla,alla,aqui,dame,recomienda,recomendame,necesito,cerca,donde,estoy,hola,gracias,otro,otra,tanda,opcion,mejor,tres,quiero,come,coma,gusta,antojo,tengo,ganas,hoy,noche,mañana,fin,semana,super,alla".split(","));
    t.split(/[^a-zñ]+/).filter(w=>w.length>=4&&!STOP.has(w)).forEach(w=>{
      if(this.estado.keywords.length<10 && !this.estado.keywords.includes(w)) this.estado.keywords.push(w);
    });
    // 8) negaciones: "no quiero X / sin X / odio X / menos X"
    const neg=t.split(/no quiero|no me gusta|odio|detesto|menos|sin |evitar|que no sea/);
    if(neg.length>1){ neg.slice(1).join(" ").split(/[,y.]/).map(s=>s.trim()).filter(s=>s.length>2&&s.length<25).forEach(s=>{ if(!this.estado.excluir.includes(s)) this.estado.excluir.push(s); }); }
    // "cualquiera / da igual" limpia el paso actual
    if(t.includes("cualquiera")||t.includes("da igual")||t.includes("me da lo mismo")||t.includes("todo bien")){
      if(this.paso===1) this.estado.barrios=[];
      if(this.paso===2) this.estado.tipos=[];
      if(this.paso===3) this.estado.precios=[];
    }
    return this.estado;
  }
  _add(k,v){ if(!this.estado[k].includes(v)) this.estado[k].push(v); }

  filtrar(){
    let lista=DB.getAll();
    const e=this.estado;
    if(e.barrios.length) lista=lista.filter(r=>e.barrios.includes(r.barrio));
    if(e.tipos.length) lista=lista.filter(r=>r.tipos.some(t=>e.tipos.includes(t)));
    if(e.precios.length) lista=lista.filter(r=>e.precios.includes(r.precio));
    if(e.maxPlata) lista=lista.filter(r=>(r.promedio||999999)<=e.maxPlata);
    if(e.ratingMin) lista=lista.filter(r=>r.rating>=e.ratingMin);
    if(e.ambientes.length) lista=lista.filter(r=>e.ambientes.some(a=>r.ambiente.map(norm).includes(norm(a))));
    if(e.extras.length) lista=lista.filter(r=>e.extras.every(x=> (r.extras.map(norm).includes(norm(x))||r.keywords.join(" ").toLowerCase().includes(x)||r.ambiente.join(" ").toLowerCase().includes(x))));
    if(e.excluir.length){
      const ex=e.excluir.join("|");
      lista=lista.filter(r=>!norm(r.nombre+" "+r.tipos.join(" ")+" "+r.keywords.join(" ")).match(new RegExp(ex)));
    }
    return {lista, relajada:false};
  }

  rankear(lista){
    const e=this.estado;
    return lista.map(r=>{
      let score=r.rating*10; const hits=[];
      e.keywords.forEach(k=>{
        const kn=norm(k);
        if(kn.length<3) return;
        const blob=norm(r.nombre+" "+r.tipos.join(" ")+" "+r.keywords.join(" ")+" "+r.resenas.map(x=>x.t).join(" ")+" "+r.ambiente.join(" ")+" "+r.extras.join(" "));
        if(blob.includes(kn)){ score+=9; hits.push(k); }
      });
      e.ambientes.forEach(a=>{ if(r.ambiente.map(norm).includes(norm(a))){score+=5; if(!hits.includes(a)) hits.push(a);} });
      e.extras.forEach(x=>{ if(r.extras.map(norm).includes(norm(x))){score+=4; if(!hits.includes(x)) hits.push(x);} });
      return {...r,score:Math.round(score),hits:[...new Set(hits)].slice(0,5)};
    }).sort((a,b)=>b.score-a.score);
  }

  recomendar(n=3){
    let {lista}=this.filtrar();
    let relajada=null;
    if(lista.length<n){
      // relajar en cascada: primero extras, luego ambientes, luego tipos
      const e=this.estado; const backup={...e,extras:[...e.extras],ambientes:[...e.ambientes],tipos:[...e.tipos]};
      if(e.extras.length){ e.extras=[]; lista=this.filtrar().lista; relajada="Ignoré extras puntuales para llegar a 3 opciones."; }
      if(lista.length<n && e.ambientes.length){ e.ambientes=[]; lista=this.filtrar().lista; relajada="Relajé el filtro de ambiente."; }
      if(lista.length<n && e.tipos.length){ e.tipos=[]; lista=this.filtrar().lista; relajada="Amplié a otros tipos de cocina en tu barrio/precio."; }
      if(lista.length<n && e.barrios.length){ e.barrios=[]; lista=this.filtrar().lista; relajada="Amplié a otros barrios (mismo precio)."; }
      if(!lista.length){ Object.assign(e,backup); lista=DB.getAll(); relajada="Sin coincidencias estrictas: te muestro lo mejor rankeado."; }
    }
    const top=this.rankear(lista).slice(0,n);
    return {top, total:lista.length, relajada};
  }

  resumen(){
    const e=this.estado; const f=v=>v.length?v.join(" + "):"—";
    return {barrio:f(e.barrios),tipo:f(e.tipos),precio:f(e.precios),rating:e.ratingMin||"—",ambiente:f(e.ambientes),extras:f(e.extras),claves:e.keywords.slice(0,6).join(", ")||"—"};
  }

  siguientePregunta(){
    const e=this.estado;
    if(!e.barrios.length && this.paso<=1){ this.paso=1; return {paso:1, html:"📍 <b>Paso 1/4 — ¿Barrio?</b> Palermo, Belgrano, Recoleta, San Telmo, Puerto Madero, Villa Crespo, Chacarita, Caballito, La Boca o Centro.", quicks:["Palermo","Belgrano","San Telmo","Recoleta","Cualquiera"]}; }
    if(!e.tipos.length && this.paso<=2){ this.paso=2; return {paso:2, html:"🍽️ <b>Paso 2/4 — ¿Qué cocina?</b> Parrilla, sushi, italiana, mexicana, peruana, veggie, bodegón, brunch…", quicks:["Parrilla","Sushi","Italiana","Veggie","Mexicana","Cualquiera"]}; }
    if(!e.precios.length && !e.maxPlata && this.paso<=3){ this.paso=3; return {paso:3, html:"💰 <b>Paso 3/4 — ¿Presupuesto?</b> $ económico (~$6k) · $$ medio (~$10k) · $$$ premium ($15k+). También podés decir <i>'hasta 8000'</i>.", quicks:["$ económico","$$ medio","$$$ premium","Cualquiera"]}; }
    if(this.paso<=4){ this.paso=4; return {paso:4, html:"✨ <b>Paso 4/4 — Antojo en una frase</b> con palabras clave de reseñas: <i>romántico con vino, crujiente, picante, terraza, familiar, tranquilo…</i> (podés sumar: terraza, pet friendly, sin gluten)", quicks:["romántico con vino","crujiente y barato","terraza con amigos","picante","familiar tranquilo","Ver resultados"]}; }
    this.paso=5; return {paso:5, html:"🎯 Ya tengo tu perfil. Genero tus 3 ganadores…", quicks:["Otra tanda","Más barato","Reiniciar"]};
  }
}
const agent = new SaborAgent();
