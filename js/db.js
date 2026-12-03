/* ============================================================
   SaborIA · Capa de Datos (DB)
   - DB seed con 30 restaurantes de BA
   - Modo Invitado: arranca siempre limpio y no persiste historial
   - Modo Cuenta: guarda favoritos, historial y chats por usuario
   ============================================================ */

   const SEED = [
    {id:"r01",nombre:"Don Julio",barrio:"Palermo",zona:"Norte",tipos:["Parrilla"],precio:"$$$",promedio:18000,rating:4.9,nResenas:8421,direccion:"Guatemala 4691",horario:"12-16 / 19-00",tel:"+54 11 4832-6058",delivery:false,emoji:"🔥",descripcion:"Parrilla premium de fama mundial, carne de pastura y cava de vinos.",ambiente:["romántico","ocasión especial","turístico"],extras:["reserva","vino","lomo"],keywords:["bife de chorizo","jugoso","premium","malbec","ocasión especial","romántico"],resenas:[{t:"El bife de chorizo más jugoso de BA, malbec increíble. Ideal ocasión especial.",a:"Sofía M.",r:5,f:"2026-08"},{t:"Carne premium a punto perfecto, romántico aunque turístico. Reservar.",a:"Diego R.",r:5,f:"2026-09"}]},
    {id:"r02",nombre:"La Cabrera",barrio:"Palermo",zona:"Norte",tipos:["Parrilla"],precio:"$$",promedio:12000,rating:4.8,nResenas:6102,direccion:"Cabrera 5099",horario:"12-00",tel:"+54 11 4831-7002",delivery:true,emoji:"🥩",descripcion:"Ojo de bife y lomo con guarniciones abundantes.",ambiente:["romántico","familiar","con amigos"],extras:["vino","reserva"],keywords:["ojo de bife","jugoso","lomo","porciones generosas","vino"],resenas:[{t:"Ojo de bife jugoso con porciones generosas, gran vino.",a:"Martín P.",r:5,f:"2026-07"},{t:"Servicio atento, parrilla a punto, perfecto familiar.",a:"Luz A.",r:4,f:"2026-10"}]},
    {id:"r03",nombre:"Osaka",barrio:"Palermo",zona:"Norte",tipos:["Sushi","Nikkei","Peruana"],precio:"$$$",promedio:16000,rating:4.8,nResenas:3200,direccion:"Soler 5608",horario:"19-00",tel:"+54 11 4775-6964",delivery:false,emoji:"🐟",descripcion:"Nikkei de autor: tiraditos, rolls y pisco.",ambiente:["ocasión especial","moderno","romántico"],extras:["reserva","barra"],keywords:["tiradito","nikkei","fresco","picante","premium","salmón"],resenas:[{t:"Tiradito nikkei fresco con toque picante, experiencia premium.",a:"Valen T.",r:5,f:"2026-09"},{t:"Salmón fresquísimo, fusión perfecta para ocasión especial.",a:"Kenji S.",r:5,f:"2026-06"}]},
    {id:"r04",nombre:"SushiClub Palermo",barrio:"Palermo",zona:"Norte",tipos:["Sushi"],precio:"$$",promedio:9500,rating:4.5,nResenas:4100,direccion:"Alem 4280",horario:"12-23",tel:"+54 11 4777-1111",delivery:true,emoji:"🍣",descripcion:"Cadena de sushi fresco, ideal con amigos.",ambiente:["con amigos","moderno","informal"],extras:["delivery","barra"],keywords:["rolls crujientes","salmón","fresco","moderno","hot roll"],resenas:[{t:"Hot roll crujiente de salmón fresco, ideal con amigos.",a:"Cami L.",r:4,f:"2026-08"},{t:"Buena relación precio calidad, ambiente moderno.",a:"Nico B.",r:4,f:"2026-11"}]},
    {id:"r05",nombre:"Guerrín",barrio:"Centro",zona:"Centro",tipos:["Pizzería","Italiana"],precio:"$",promedio:5500,rating:4.6,nResenas:9800,direccion:"Av. Corrientes 1368",horario:"11-01",tel:"+54 11 4371-8141",delivery:true,emoji:"🍕",descripcion:"Templo de la muzza porteña desde 1932.",ambiente:["familiar","rápido","informal"],extras:["delivery","familiar"],keywords:["muzza","crujiente","económico","fugazza","porciones generosas"],resenas:[{t:"Muzza crujiente y económica, porciones generosas.",a:"Pablo G.",r:5,f:"2026-05"},{t:"Clásico familiar para ir rápido, bien argentino.",a:"Marta S.",r:4,f:"2026-09"}]},
    {id:"r06",nombre:"Picsa",barrio:"Palermo",zona:"Norte",tipos:["Pizzería","Italiana"],precio:"$",promedio:6000,rating:4.5,nResenas:2800,direccion:"Nicaragua 4890",horario:"18-00",tel:"+54 11 4833-2211",delivery:true,emoji:"🍕",descripcion:"Napolitana de masa madre, horno a leña.",ambiente:["moderno","informal","con amigos"],extras:["delivery","veggie"],keywords:["masa madre","crujiente","napolitana","económico","margarita"],resenas:[{t:"Masa madre crujiente estilo napolitana, moderna y económica.",a:"Flor H.",r:5,f:"2026-10"},{t:"La margarita crujiente es un gol.",a:"Tomi D.",r:4,f:"2026-11"}]},
    {id:"r07",nombre:"La Brigada",barrio:"San Telmo",zona:"Sur",tipos:["Parrilla"],precio:"$$",promedio:11000,rating:4.7,nResenas:5300,direccion:"Estados Unidos 465",horario:"12-23",tel:"+54 11 4361-4685",delivery:false,emoji:"⚽",descripcion:"Bodegón-parrilla futbolero, entraña famosa.",ambiente:["familiar","clásico","futbolero"],extras:["vino","familiar"],keywords:["provoleta","entraña","jugoso","tradicional","vino"],resenas:[{t:"Provoleta jugosa y entraña tradicional, familiar.",a:"Jorge C.",r:5,f:"2026-07"},{t:"Gran vino de la casa, domingo en familia.",a:"Ana K.",r:4,f:"2026-08"}]},
    {id:"r08",nombre:"El Desnivel",barrio:"San Telmo",zona:"Sur",tipos:["Parrilla","Bodegón"],precio:"$",promedio:7000,rating:4.5,nResenas:4900,direccion:"Defensa 855",horario:"11-23",tel:"+54 11 4300-9080",delivery:false,emoji:"🥓",descripcion:"Bodegón económico con bife a caballo gigante.",ambiente:["familiar","económico","turístico"],extras:["económico"],keywords:["bife","económico","abundante","bondiola","casero"],resenas:[{t:"Abundante y económico, el bife a caballo es gigante.",a:"Rochi F.",r:4,f:"2026-06"},{t:"Casero, turístico pero auténtico.",a:"John D.",r:4,f:"2026-09"}]},
    {id:"r09",nombre:"Hierbabuena",barrio:"Recoleta",zona:"Norte",tipos:["Veggie","Saludable"],precio:"$$",promedio:8000,rating:4.4,nResenas:1900,direccion:"Av. Castex 4390",horario:"9-23",tel:"+54 11 4807-7700",delivery:true,emoji:"🌱",descripcion:"Veggie con terraza verde y bowls.",ambiente:["tranquilo","saludable","romántico"],extras:["terraza","veggie","sin gluten","pet friendly"],keywords:["vegano","saludable","fresco","terraza","sin gluten","bowls"],resenas:[{t:"Bowls veganos frescos y saludables, terraza tranquila.",a:"Juli N.",r:5,f:"2026-08"},{t:"Opciones sin gluten, todo fresco y liviano.",a:"Belu Q.",r:4,f:"2026-10"}]},
    {id:"r10",nombre:"Tanta",barrio:"Recoleta",zona:"Norte",tipos:["Peruana"],precio:"$$",promedio:10500,rating:4.5,nResenas:2600,direccion:"Esmeralda 938",horario:"12-23",tel:"+54 11 4328-2323",delivery:true,emoji:"🇵🇪",descripcion:"Cocina peruana de Gastón Acurio.",ambiente:["familiar","moderno"],extras:["delivery","pisco"],keywords:["ceviche","picante","lomo saltado","fresco","pisco"],resenas:[{t:"Ceviche fresco con picante justo, lomo saltado top.",a:"Lucía V.",r:5,f:"2026-09"},{t:"Pisco sour rico, familiar moderno.",a:"Andrés M.",r:4,f:"2026-07"}]},
    {id:"r11",nombre:"Roux",barrio:"Recoleta",zona:"Norte",tipos:["Francesa"],precio:"$$$",promedio:17000,rating:4.7,nResenas:1400,direccion:"Peña 2300",horario:"19-00",tel:"+54 11 4805-6794",delivery:false,emoji:"🦆",descripcion:"Bistró francés elegante, magret y vinos.",ambiente:["romántico","ocasión especial","tranquilo"],extras:["reserva","vino"],keywords:["magret","elegante","vino","romántico","ocasión especial"],resenas:[{t:"Magret elegante con gran vino, romántico y tranquilo.",a:"Clara B.",r:5,f:"2026-10"},{t:"Ocasión especial, servicio impecable.",a:"Fede Z.",r:5,f:"2026-08"}]},
    {id:"r12",nombre:"Fábrica de Tacos",barrio:"Belgrano",zona:"Norte",tipos:["Mexicana"],precio:"$",promedio:6000,rating:4.4,nResenas:3100,direccion:"Juramento 1666",horario:"12-00",tel:"+54 11 4788-9000",delivery:true,emoji:"🌮",descripcion:"Taquería divertida, margaritas y guaca.",ambiente:["con amigos","informal"],extras:["delivery","picante"],keywords:["tacos","picante","guacamole","margarita","económico"],resenas:[{t:"Tacos picantes con guacamole fresco y margarita económica.",a:"Santi O.",r:4,f:"2026-09"},{t:"Ideal con amigos, informal y divertido.",a:"Mica R.",r:4,f:"2026-11"}]},
    {id:"r13",nombre:"Las Pizarras",barrio:"Belgrano",zona:"Norte",tipos:["Argentina contemporánea"],precio:"$$",promedio:11500,rating:4.7,nResenas:2200,direccion:"Sucre 2294",horario:"19-00",tel:"+54 11 4786-5769",delivery:false,emoji:"🍷",descripcion:"Menú de pizarra estacional, íntimo.",ambiente:["romántico","tranquilo"],extras:["reserva","vino"],keywords:["pizarra","estacional","vino","tranquilo","romántico"],resenas:[{t:"Pizarra estacional, tranquilo y romántico, gran vino.",a:"Elena P.",r:5,f:"2026-08"},{t:"Platos creativos, ideal en pareja.",a:"Gonza L.",r:5,f:"2026-10"}]},
    {id:"r14",nombre:"Il Matterello",barrio:"La Boca",zona:"Sur",tipos:["Italiana"],precio:"$$",promedio:9000,rating:4.6,nResenas:2700,direccion:"Martín Rodríguez 378",horario:"12-23",tel:"+54 11 4307-0529",delivery:false,emoji:"🍝",descripcion:"Sorrentinos legendarios de La Boca.",ambiente:["familiar","clásico"],extras:["familiar","vino"],keywords:["sorrentinos","pasta casera","familiar","abundante","vino"],resenas:[{t:"Sorrentinos de pasta casera abundantes, familiar.",a:"Nonna E.",r:5,f:"2026-07"},{t:"Vino de la casa y pastas que abrazan.",a:"Hugo T.",r:4,f:"2026-09"}]},
    {id:"r15",nombre:"El Preferido",barrio:"Palermo",zona:"Norte",tipos:["Bodegón","Argentina contemporánea"],precio:"$$",promedio:10000,rating:4.6,nResenas:3500,direccion:"Borges 2108",horario:"12-00",tel:"+54 11 4774-6585",delivery:false,emoji:"🍝",descripcion:"Bodegón renovado: tortilla, milanga y vermouth.",ambiente:["romántico","clásico","moderno"],extras:["vermouth","vino"],keywords:["milanga","tortilla","vermouth","clásico","romántico"],resenas:[{t:"Tortilla y milanga clásicas, vermouth y vino.",a:"Ivo S.",r:5,f:"2026-10"},{t:"Bodegón renovado, clásico porteño hermoso.",a:"Delfi C.",r:4,f:"2026-08"}]},
    {id:"r16",nombre:"La Cervecería",barrio:"Belgrano",zona:"Norte",tipos:["Cervecería","Hamburguesería"],precio:"$",promedio:6500,rating:4.3,nResenas:1800,direccion:"Juramento 2600",horario:"17-01",tel:"+54 11 4789-1122",delivery:true,emoji:"🍺",descripcion:"Birra artesanal y burgers con terraza.",ambiente:["con amigos","informal"],extras:["terraza","delivery","pet friendly"],keywords:["birra","hamburguesa crujiente","terraza","económico","con amigos"],resenas:[{t:"Birra y hamburguesa crujiente, terraza ideal.",a:"Lean W.",r:4,f:"2026-09"},{t:"Económico e informal, perfecto previa.",a:"Tati U.",r:4,f:"2026-11"}]},
    {id:"r17",nombre:"Narda Comedor",barrio:"Belgrano",zona:"Norte",tipos:["Saludable","Veggie"],precio:"$$",promedio:8500,rating:4.5,nResenas:2000,direccion:"Sucre 664",horario:"9-23",tel:"+54 11 4787-3300",delivery:true,emoji:"🥗",descripcion:"Cocina natural, orgánica y luminosa.",ambiente:["saludable","tranquilo","familiar"],extras:["veggie","sin gluten","delivery"],keywords:["orgánico","fresco","saludable","ensalada","tranquilo"],resenas:[{t:"Ensaladas orgánicas frescas, tranquilo y luminoso.",a:"Pau J.",r:5,f:"2026-08"},{t:"Saludable real, sin vueltas.",a:"Maru D.",r:4,f:"2026-10"}]},
    {id:"r18",nombre:"Chuí",barrio:"Colegiales",zona:"Norte",tipos:["Veggie","Saludable"],precio:"$$",promedio:9000,rating:4.6,nResenas:1500,direccion:"Conde 1010",horario:"12-23",tel:"+54 11 4555-8899",delivery:true,emoji:"🥦",descripcion:"Alta cocina vegetal, original y sabrosa.",ambiente:["moderno","tranquilo","romántico"],extras:["veggie","sin gluten","reserva"],keywords:["vegetal","creativo","fresco","saludable","original"],resenas:[{t:"Vegetal creativo que sorprende hasta carnívoros.",a:"Sole F.",r:5,f:"2026-09"},{t:"Fresco, original y hermoso plato.",a:"Rama K.",r:5,f:"2026-11"}]},
    {id:"r19",nombre:"Sagardi",barrio:"San Telmo",zona:"Sur",tipos:["Española"],precio:"$$$",promedio:15000,rating:4.6,nResenas:1700,direccion:"Humberto Primo 319",horario:"12-00",tel:"+54 11 4361-7737",delivery:false,emoji:"🥘",descripcion:"Vasca: pintxos, txuleta y sidra.",ambiente:["ocasión especial","clásico"],extras:["reserva","vino"],keywords:["pintxos","txuleta","tortilla","jamón","elegante"],resenas:[{t:"Txuleta perfecta y pintxos variados, elegante.",a:"Aitor G.",r:5,f:"2026-07"},{t:"Lindo para ocasión especial en San Telmo.",a:"Nati E.",r:4,f:"2026-10"}]},
    {id:"r20",nombre:"Miramar",barrio:"San Telmo",zona:"Sur",tipos:["Española","Bodegón"],precio:"$$",promedio:8500,rating:4.5,nResenas:2300,direccion:"Av. San Juan 1999",horario:"11-00",tel:"+54 11 4304-3421",delivery:false,emoji:"🦐",descripcion:"Bodegón español histórico, tortilla y mariscos.",ambiente:["familiar","clásico"],extras:["vino","familiar"],keywords:["tortilla","rabas","mariscos","casero","abundante"],resenas:[{t:"Rabas y tortilla caseras, abundante bodegón.",a:"Manu L.",r:4,f:"2026-08"},{t:"Clásico que nunca falla.",a:"Irma S.",r:5,f:"2026-06"}]},
    {id:"r21",nombre:"Cabaña Las Lilas",barrio:"Puerto Madero",zona:"Este",tipos:["Parrilla"],precio:"$$$",promedio:20000,rating:4.7,nResenas:3900,direccion:"Alicia Moreau 516",horario:"12-00",tel:"+54 11 4313-1336",delivery:false,emoji:"🥩",descripcion:"Parrilla top con vista al dique.",ambiente:["ocasión especial","romántico","negocios"],extras:["reserva","vista","vino"],keywords:["lomo","vista","premium","elegante","vino"],resenas:[{t:"Lomo premium con vista al dique, elegante.",a:"Carlos H.",r:5,f:"2026-09"},{t:"Ideal negocios y ocasión especial.",a:"Laura N.",r:4,f:"2026-10"}]},
    {id:"r22",nombre:"Italpast",barrio:"Puerto Madero",zona:"Este",tipos:["Italiana"],precio:"$$$",promedio:14000,rating:4.4,nResenas:1600,direccion:"Olga Cossettini 1182",horario:"12-23",tel:"+54 11 4319-6655",delivery:false,emoji:"🍝",descripcion:"Italiana vista río, pastas y risottos.",ambiente:["romántico","ocasión especial"],extras:["vista","reserva"],keywords:["risotto","pasta","vista","romántico","elegante"],resenas:[{t:"Risotto con vista, romántico.",a:"Vicky A.",r:4,f:"2026-08"},{t:"Pasta correcta, lugar hermoso.",a:"Bruno Y.",r:4,f:"2026-11"}]},
    {id:"r23",nombre:"Oui Oui",barrio:"Villa Crespo",zona:"Norte",tipos:["Francesa","Brunch"],precio:"$$",promedio:7500,rating:4.5,nResenas:1300,direccion:"Nicaragua 6068",horario:"9-20",tel:"+54 11 4777-4455",delivery:false,emoji:"🥐",descripcion:"Brunch francés, croissants y café de especialidad.",ambiente:["tranquilo","moderno","con amigos"],extras:["brunch","pet friendly","café"],keywords:["croissant","brunch","café","tranquilo","dulce"],resenas:[{t:"Croissant perfecto y brunch tranquilo.",a:"Agus I.",r:5,f:"2026-09"},{t:"Café de especialidad, ideal mañana.",a:"Joaquín O.",r:4,f:"2026-10"}]},
    {id:"r24",nombre:"MADRE Rojas",barrio:"Villa Crespo",zona:"Norte",tipos:["Pizzería"],precio:"$$",promedio:8000,rating:4.6,nResenas:1100,direccion:"Rojas 1600",horario:"18-00",tel:"+54 11 4777-9988",delivery:true,emoji:"🍕",descripcion:"Pizza de autor con ingredientes agroecológicos.",ambiente:["moderno","con amigos"],extras:["delivery","veggie"],keywords:["masa madre","agroecológico","crujiente","moderno"],resenas:[{t:"Masa madre crujiente con ingredientes top.",a:"Feli X.",r:5,f:"2026-10"},{t:"Moderna y rica, buena veggie.",a:"Cata P.",r:4,f:"2026-11"}]},
    {id:"r25",nombre:"Kona",barrio:"Chacarita",zona:"Norte",tipos:["Hawaiana","Saludable"],precio:"$",promedio:6500,rating:4.4,nResenas:900,direccion:"Guzmán 510",horario:"11-23",tel:"+54 11 4554-3322",delivery:true,emoji:"🍍",descripcion:"Poké bowls frescos y personalizables.",ambiente:["informal","saludable","moderno"],extras:["delivery","veggie","sin gluten"],keywords:["poké","salmón","fresco","saludable","bowls"],resenas:[{t:"Poké de salmón fresco, saludable y rápido.",a:"Dani Q.",r:4,f:"2026-09"},{t:"Bowls generosos y frescos.",a:"Luli G.",r:4,f:"2026-11"}]},
    {id:"r26",nombre:"Anchoíta",barrio:"Chacarita",zona:"Norte",tipos:["Argentina contemporánea"],precio:"$$$",promedio:16500,rating:4.8,nResenas:1200,direccion:"Guzmán 1252",horario:"19-00",tel:"+54 11 4555-6655",delivery:false,emoji:"🍽️",descripcion:"Cocina de autor, embutidos propios y vinos.",ambiente:["ocasión especial","moderno","romántico"],extras:["reserva","vino"],keywords:["autor","embutidos","degustación","creativo","vino"],resenas:[{t:"Menú degustación creativo, de lo mejor de BA.",a:"Gourmet B.",r:5,f:"2026-10"},{t:"Embutidos propios increíbles.",a:"Seba V.",r:5,f:"2026-08"}]},
    {id:"r27",nombre:"Banh Mi",barrio:"Caballito",zona:"Oeste",tipos:["Asiática","Vietnamita"],precio:"$",promedio:5500,rating:4.5,nResenas:800,direccion:"Rivadavia 5100",horario:"11-23",tel:"+54 11 4433-2211",delivery:true,emoji:"🥖",descripcion:"Vietnamita económico: pho y banh mi.",ambiente:["informal","moderno"],extras:["delivery","picante"],keywords:["pho","banh mi","picante","económico","exótico"],resenas:[{t:"Pho picante espectacular y económico.",a:"Mao L.",r:5,f:"2026-09"},{t:"Exótico, fresco y barato.",a:"Tomy C.",r:4,f:"2026-11"}]},
    {id:"r28",nombre:"El Gran Paraíso",barrio:"Caballito",zona:"Oeste",tipos:["Parrilla","Bodegón"],precio:"$",promedio:7000,rating:4.4,nResenas:1600,direccion:"Garay 200",horario:"12-23",tel:"+54 11 4941-2233",delivery:false,emoji:"🍖",descripcion:"Parrilla de barrio, abundante y barata.",ambiente:["familiar","clásico"],extras:["familiar","económico"],keywords:["asado","abundante","económico","casero","vacio"],resenas:[{t:"Vacío abundante y económico, bien de barrio.",a:"Pepe M.",r:4,f:"2026-07"},{t:"Casero y familiar.",a:"Nora J.",r:4,f:"2026-10"}]},
    {id:"r29",nombre:"Yuzu",barrio:"Belgrano",zona:"Norte",tipos:["Sushi","Asiática"],precio:"$$",promedio:9800,rating:4.6,nResenas:1400,direccion:"Blanco Encalada 1600",horario:"12-23",tel:"+54 11 4788-4455",delivery:true,emoji:"🍱",descripcion:"Omakase accesible y ramen.",ambiente:["moderno","con amigos","tranquilo"],extras:["delivery","omakase"],keywords:["omakase","ramen","fresco","salmón","moderno"],resenas:[{t:"Omakase fresco a buen precio, ramen top.",a:"Aki N.",r:5,f:"2026-10"},{t:"Salmón fresco, moderno y tranquilo.",a:"Flor S.",r:4,f:"2026-11"}]},
    {id:"r30",nombre:"La Alacena",barrio:"Palermo",zona:"Norte",tipos:["Argentina contemporánea","Brunch"],precio:"$$",promedio:8200,rating:4.6,nResenas:1800,direccion:"Gurruchaga 1480",horario:"9-00",tel:"+54 11 4831-2290",delivery:false,emoji:"🥑",descripcion:"Brunch y café de especialidad, patio lindo.",ambiente:["moderno","tranquilo","con amigos"],extras:["brunch","terraza","pet friendly","café"],keywords:["brunch","café","avocado","terraza","tranquilo"],resenas:[{t:"Brunch con avocado y café excelente, terraza.",a:"Cande B.",r:5,f:"2026-09"},{t:"Patio tranquilo ideal finde.",a:"Nacho F.",r:4,f:"2026-11"}]}
    ];
    
    /* ---------- Store con separación Invitado vs. Cuenta Logueada ---------- */
    const LS_KEYS = {custom:"saboria_custom_v2", favs:"saboria_favs_v2", hist:"saboria_hist_v2", userRev:"saboria_userrev_v2", prefs:"saboria_prefs_v2"};
    const load = (k,f)=>{ try{ const v=JSON.parse(localStorage.getItem(k)); return v??f; }catch{ return f; } };
    const save = (k,v)=> localStorage.setItem(k, JSON.stringify(v));
    
    // Limpieza automática de claves globales viejas para que el modo invitado arranque siempre vacío
    try {
      localStorage.removeItem(LS_KEYS.hist);
      localStorage.removeItem(LS_KEYS.favs);
    } catch {}
    
    function _getLoggedUser(){
      try {
        const u = JSON.parse(localStorage.getItem("saboria_user") || "null");
        return (u && u.email) ? u : null;
      } catch { return null; }
    }
    function _userKey(base){
      const u = _getLoggedUser();
      return u ? `${base}_${u.email.toLowerCase().trim()}` : null;
    }
    
    const DB = {
      getAll(){
        const custom = load(LS_KEYS.custom, []);
        const userRev = load(LS_KEYS.userRev, {});
        const base = SEED.map(r=>{
          const extra = (userRev[r.id]||[]);
          if(!extra.length) return r;
          const avg = (r.rating*r.nResenas + extra.reduce((s,x)=>s+x.r,0)) / (r.nResenas+extra.length);
          return {...r, rating: Math.round(avg*10)/10, nResenas: r.nResenas+extra.length,
            resenas:[...extra.map(x=>({t:x.t,a:"Vos",r:x.r,f:"ahora"})), ...r.resenas]};
        });
        return [...custom, ...base];
      },
      getById(id){ return this.getAll().find(r=>r.id===id); },
      add(rest){ const c=load(LS_KEYS.custom,[]); rest.id="c"+Date.now(); rest.nResenas=rest.resenas?.length||1; c.unshift(rest); save(LS_KEYS.custom,c); return rest; },
      remove(id){ save(LS_KEYS.custom, load(LS_KEYS.custom,[]).filter(r=>r.id!==id)); },
      resetCustom(){ localStorage.removeItem(LS_KEYS.custom); },
      exportJSON(){ return JSON.stringify(this.getAll(),null,2); },
      importJSON(text){ const arr=JSON.parse(text); if(!Array.isArray(arr)) throw new Error("JSON inválido"); const customs=arr.filter(x=>String(x.id).startsWith("c")); save(LS_KEYS.custom, customs); return arr.length; },
    
      // favs: temporales en sesión si es invitado; persistentes por cuenta si está logueado
      favs(){
        const k = _userKey(LS_KEYS.favs);
        if (!k) {
          try { return JSON.parse(sessionStorage.getItem("saboria_guest_favs") || "[]"); } catch { return []; }
        }
        return load(k, []);
      },
      toggleFav(id){
        let f = this.favs();
        f = f.includes(id) ? f.filter(x=>x!==id) : [...f,id];
        const k = _userKey(LS_KEYS.favs);
        if (!k) sessionStorage.setItem("saboria_guest_favs", JSON.stringify(f));
        else save(k, f);
        return f;
      },
    
      // historial / chats: NO se guarda en modo invitado; solo persiste si estás logueado
      pushHist(entry){
        const k = _userKey(LS_KEYS.hist);
        if (!k) return;
        const h = load(k, []);
        const chatHTML = document.getElementById("messages")?.innerHTML || "";
        const estadoSnapshot = (typeof agent !== "undefined" && agent?.estado) ? JSON.parse(JSON.stringify(agent.estado)) : null;
        h.unshift({
          ...entry,
          chatHTML,
          estado: estadoSnapshot,
          fecha: new Date().toISOString()
        });
        save(k, h.slice(0, 50));
      },
      hist(){
        const k = _userKey(LS_KEYS.hist);
        if (!k) return [];
        return load(k, []);
      },
      clearHist(){
        const k = _userKey(LS_KEYS.hist);
        if (k) localStorage.removeItem(k);
      },
    
      // user reviews
      addReview(id,{t,r}){ const u=load(LS_KEYS.userRev,{}); (u[id]=u[id]||[]).push({t,r}); save(LS_KEYS.userRev,u); },
    
      // facets para filtros
      facets(){
        const all=this.getAll();
        return {
          barrios:[...new Set(all.map(r=>r.barrio))].sort(),
          tipos:[...new Set(all.flatMap(r=>r.tipos))].sort(),
          ambientes:[...new Set(all.flatMap(r=>r.ambiente))].sort(),
          extras:[...new Set(all.flatMap(r=>r.extras))].sort()
        };
      }
    };