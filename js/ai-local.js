/* SaborIA · IA local (sin API key) + conector OpenAI opcional vía backend */
function resumenExtractive(resenas, maxFrases=2){
  const textos=resenas.map(r=>r.t);
  const freq={};
  textos.join(" ").toLowerCase().replace(/[^a-záéíóúñü ]/gi," ").split(/\s+/).filter(w=>w.length>4).forEach(w=>freq[w]=(freq[w]||0)+1);
  const frases=textos.flatMap(t=>t.split(/[.!;]+/).map(s=>s.trim()).filter(Boolean));
  return frases.map(f=>({f,score:f.toLowerCase().split(/\s+/).reduce((s,w)=>s+(freq[w]||0),0)/Math.sqrt(f.split(" ").length)}))
    .sort((a,b)=>b.score-a.score).slice(0,maxFrases).map(x=>x.f).join(". ")+".";
}
function nubeKeywords(lista, top=18){
  const freq={};
  lista.flatMap(r=>[...r.keywords,...r.resenas.flatMap(x=>x.t.toLowerCase().split(/[^a-záéíóúñ]+/))])
    .filter(w=>w.length>4).forEach(w=>freq[w]=(freq[w]||0)+1);
  return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,top);
}
async function resumenIA(r){
  // 1) intenta backend con OpenAI (si el operador puso OPENAI_API_KEY)
  try{
    const base=localStorage.getItem("saboria_api_base")||"http://localhost:3001";
    const ctl=new AbortController(); const to=setTimeout(()=>ctl.abort(),2500);
    const resp=await fetch(base+"/api/ai/summarize/"+r.id,{signal:ctl.signal});
    clearTimeout(to);
    if(resp.ok){ const j=await resp.json(); if(j.summary) return {txt:j.summary, fuente:"IA backend"}; }
  }catch{}
  // 2) fallback local
  return {txt:resumenExtractive(r.resenas), fuente:"IA local extractiva"};
}
