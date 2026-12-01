/* SaborIA · Geo — coordenadas BA + distancia haversine + “cerca de mí” */
const BARRIOS_COORDS = {
  "Palermo":[-34.577,-58.43],"Belgrano":[-34.562,-58.458],"Recoleta":[-34.588,-58.393],
  "San Telmo":[-34.621,-58.373],"Centro":[-34.603,-58.38],"Puerto Madero":[-34.614,-58.364],
  "Villa Crespo":[-34.594,-58.44],"Chacarita":[-34.588,-58.454],"Caballito":[-34.616,-58.44],
  "La Boca":[-34.634,-58.363],"Colegiales":[-34.572,-58.448]
};
// coords aprox por local (para demo — reemplazar por Places API)
const REST_COORDS = {
  r01:[-34.576,-58.436],r02:[-34.584,-58.437],r03:[-34.58,-58.434],r04:[-34.575,-58.431],
  r05:[-34.604,-58.384],r06:[-34.586,-58.442],r07:[-34.624,-58.371],r08:[-34.617,-58.373],
  r09:[-34.586,-58.4],r10:[-34.599,-58.377],r11:[-34.591,-58.398],r12:[-34.563,-58.458],
  r13:[-34.565,-58.452],r14:[-34.634,-58.361],r15:[-34.588,-58.433],r16:[-34.559,-58.459],
  r17:[-34.568,-58.455],r18:[-34.574,-58.448],r19:[-34.623,-58.375],r20:[-34.627,-58.381],
  r21:[-34.613,-58.365],r22:[-34.611,-58.362],r23:[-34.596,-58.441],r24:[-34.592,-58.445],
  r25:[-34.586,-58.452],r26:[-34.585,-58.448],r27:[-34.617,-58.438],r28:[-34.615,-58.442],
  r29:[-34.561,-58.461],r30:[-34.589,-58.438]
};
function havKm(a,b,c,d){
  const R=6371, t=x=>x*Math.PI/180;
  const h=Math.sin(t(c-a)/2)**2+Math.cos(t(a))*Math.cos(t(c))*Math.sin(t(d-b)/2)**2;
  return 2*R*Math.asin(Math.sqrt(h));
}
function enrichWithDist(lista,lat,lng){
  return lista.map(r=>{
    const co=REST_COORDS[r.id]||BARRIOS_COORDS[r.barrio]||[-34.603,-58.38];
    r._lat=co[0]; r._lng=co[1];
    r._km=(lat!=null)?havKm(lat,lng,co[0],co[1]):null;
    return r;
  }).sort((a,b)=>(a._km??999)-(b._km??999));
}
let userPos=null;
async function pedirUbicacion(){
  return new Promise(res=>{
    if(!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(p=>{userPos={lat:p.coords.latitude,lng:p.coords.longitude};res(userPos);},()=>res(null),{timeout:6000});
  });
}
function mapsDir(r){
  const dest=`${r._lat||""},${r._lng||""}`.includes("null")?`${r.nombre} ${r.barrio}`:`${r._lat},${r._lng}`;
  const org=userPos?`${userPos.lat},${userPos.lng}`:"";
  return `https://www.google.com/maps/dir/${org?org+"/":""}${encodeURIComponent(dest)}`;
}
function mapsEmbed(r){
  const q=encodeURIComponent(`${r.nombre} ${r.direccion||r.barrio} Buenos Aires`);
  return `https://www.google.com/maps?q=${q}&output=embed`;
}
