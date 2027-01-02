
/* ===== Les deux classeurs =====
   Lecture seule. Deux modes : page Claude (connecteur Google Sheets) ou application Google Apps Script autonome (SpreadsheetApp, compte du propriétaire).
   Rien n'est écrit dans les classeurs. */
const FICHIERS=[
 {cle:"cockpit", nom:"Cockpit de décision", id:"cockpit"},
 {cle:"base", nom:"Classeur de base", id:"base"}
];
/* Catégories : d'après la légende « 00_LIRE_AVANT » du classeur de base. */
const CAT_COCKPIT="Cockpit de décision · 2e classeur", CAT_AUTRES="Autres onglets", CAT_ARCHIVES="Archives (masqués dans le classeur)";
const GROUPES = [
 ["Cockpit", ["00_LIRE_AVANT","00b_Retrouver_Mes_Onglets","C1_Synthese","C2_Univers","C3_Plan","C4_Alertes"]],
 ["Au quotidien", ["💼 Investissements","🎯 Verdict","Suivi complet","32_Score_Ensemble","🚦 Alertes deux grilles","📰 Journal veille","Calendrier","🧭 Mon plan"]],
 ["Anciens onglets", ["Synthese investissement","Contrôle quotidien","Suivi cours de la bourse","🏆 Classement intérêt","🌱 Pépites à surveiller","Fiches entreprises","🧬 Biotech maturité","🧬 Biotech non cotées","📝 Scores prospectifs","🗂️ Taxonomie"]],
 ["Données et fiches", ["01_Referentiel","02_Fiches_entreprises","03_Cours_Historique"]],
 ["Analyse", ["APP_Identifiants","APP_S2","04_Analyse_Financiere","05_Valorisation","06_Analyse_Technique"]],
 ["Marché", ["07_Macro_Cycle","08_Hyperscalers","09_Capex_Historique","10_Chaine_Valeur","11_Veille_Evenements"]],
 ["Non coté", ["12_Non_Cote","13_Venture_Capital","14_Crowdfunding","15_Private_Equity","16_IPO"]],
 ["Positions", ["17_Transactions","18_Positions_Importees","19_Portefeuille"]],
 ["Contrôle et réglages", ["20_Alertes_Controle","21_Parametres","22_Methodologie","23_Glossaire","31_Guide_Scores","24_Prompt_Claude","25_Registre_Erreurs","26_Journal_Hypotheses","27_Tests_Fictifs","30_Sources_Automatisation"]]
];
const ORDRE_CATS=[CAT_COCKPIT,...GROUPES.map(g=>g[0]),CAT_AUTRES,CAT_ARCHIVES];
const NOM_VERS_CAT=new Map(GROUPES.flatMap(([c,ns])=>ns.map(n=>[n,c])));
const BLEUS=["var(--ink)"]; /* LIFE : un seul bleu */
const ORDRE_ICONES=["soleil","etoile","pousse","livre","feuille","vague","voilier","fleur","lune","etoile","soleil","pousse"];
const ICONES={
 soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 etoile:'<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
 pousse:'<path d="M12 21v-9"/><path d="M12 12C12 8 9 6 5 6c0 4 3 6 7 6z"/><path d="M12 15c0-3 2.5-5 6-5 0 3.5-2.5 5-6 5z"/>',
 vague:'<path d="M2 10c2.5-4 5-4 7.5 0s5 4 7.5 0 3-3 5-3"/><path d="M2 17c2.5-4 5-4 7.5 0s5 4 7.5 0 3-3 5-3"/>',
 feuille:'<path d="M5 19C5 10 10 4 20 4c0 10-6 15-15 15z"/><path d="M5 19L14 10"/>',
 lune:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 fleur:'<circle cx="12" cy="12" r="2.2"/><g><ellipse cx="12" cy="6.3" rx="2" ry="3.7"/><ellipse cx="12" cy="6.3" rx="2" ry="3.7" transform="rotate(60 12 12)"/><ellipse cx="12" cy="6.3" rx="2" ry="3.7" transform="rotate(120 12 12)"/><ellipse cx="12" cy="6.3" rx="2" ry="3.7" transform="rotate(180 12 12)"/><ellipse cx="12" cy="6.3" rx="2" ry="3.7" transform="rotate(240 12 12)"/><ellipse cx="12" cy="6.3" rx="2" ry="3.7" transform="rotate(300 12 12)"/></g>',
 livre:'<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z"/><path d="M12 6v14"/>',
 voilier:'<path d="M12 3v13"/><path d="M12 4l7 11h-7"/><path d="M12 7L6 15h6"/><path d="M4 18h16l-2.5 3h-11z"/>',
 refresh:'<path d="M20 11A8 8 0 0 0 5.6 6.4L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.4 4.6L20 16"/><path d="M20 20v-4h-4"/>',
 loupe:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
 oeil:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 oeilbarre:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>'
};
const icone=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]||ICONES.etoile}</svg>`;

/* Accès rapides (cartes du haut), choisis d'après la légende « 00_LIRE_AVANT » : [classeur, onglet, icône, grande carte] */
const PINS=[["cockpit","Aujourd'hui","soleil",1],["base","💼 Investissements","pousse",1],["base","📰 Journal veille","vague",1],
 ["base","Calendrier","lune"],["base","Suivi complet","livre"],["base","C4_Alertes","feuille"],["base","🎯 Verdict","etoile"],["base","🚦 Alertes deux grilles","fleur"]];
/* Masqués par défaut (une seule fois) : copies et vues dérivées, choisies le 24/12/2026.
   Clé = classeur|nom simplifié. Elle peut tout réafficher avec « Masquer ». */
const DEFAUTS_MASQUES=["cockpit|mes-positions","cockpit|veille-actualites","cockpit|calendrier","cockpit|suivi-complet",
 "base|classement-interet","base|fiches-entreprises","base|11-veille-evenements","base|18-positions-importees",
 "base|mon-plan","base|synthese-investissement","base|controle-quotidien","base|themes","base|taxonomie",
 "base|verdict-ancien","base|synthese","base|alertes-actualites"];
const bureau=()=>matchMedia("(min-width:900px)").matches;

/* ===== État ===== */
let ongs=[], mcp=null, mode="attente", majA=null, edition=false, chargementsPrets=0, chargementsTotal=0;
let erreurGlobale="", filtreEnAttente="";
const $=s=>document.querySelector(s);
const stock={
 lire(k){try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}},
 ecrire(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
let masques=stock.lire("classeur-masques-v1")||{o:[],c:[CAT_ARCHIVES]};
const saveMasques=()=>stock.ecrire("classeur-masques-v1",masques);
const estCache=o=>masques.o.includes(o.id);
const catCachee=c=>masques.c.includes(c);
const visible=o=>!estCache(o)&&!catCachee(o.cat);
function appliqueDefautsMasques(){
 /* Applique seulement les défauts pas encore appliqués : un onglet réaffiché à la main ne sera pas remasqué. */
 const ancien=stock.lire("classeur-defauts-v1");   /* v1 = les 13 premiers défauts */
 let faits=stock.lire("classeur-defauts-v2");
 if(!Array.isArray(faits)) faits=ancien?DEFAUTS_MASQUES.slice(0,13):[];
 const aFaire=DEFAUTS_MASQUES.filter(k=>!faits.includes(k));
 if(!aFaire.length) return;
 const ids=ongs.filter(o=>aFaire.includes(o.fichier.cle+"|"+slug(o.nom))).map(o=>o.id);
 masques.o=[...new Set([...masques.o,...ids])]; saveMasques();
 stock.ecrire("classeur-defauts-v2",[...faits,...aFaire]);
}

const norm=t=>String(t).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Affichage : retire les symboles/émojis en tête du nom d'onglet (le vrai nom reste utilisé en interne). */
const NOMS_ONGLETS={"app identifiants": "Scores S1, S2, S3", "lire avant": "Lire avant", "retrouver mes onglets": "Retrouver mes onglets", "c1 synthese": "C1 Synthèse", "c2 univers": "C2 Univers", "c3 plan": "C3 Plan", "c4 alertes": "C4 Alertes", "referentiel": "Référentiel", "fiches entreprises": "Fiches entreprises", "cours historique": "Cours historique", "analyse financiere": "Analyse financière", "valorisation": "Valorisation", "analyse technique": "Analyse technique", "macro cycle": "Macro et cycle", "hyperscalers": "Hyperscalers", "capex historique": "Capex historique", "chaine valeur": "Chaîne de valeur", "veille evenements": "Veille événements", "non cote": "Non coté", "venture capital": "Venture capital", "crowdfunding": "Crowdfunding", "private equity": "Private equity", "ipo": "IPO", "transactions": "Transactions", "positions importees": "Positions importées", "portefeuille": "Portefeuille", "alertes controle": "Alertes et contrôle", "parametres": "Paramètres", "methodologie": "Méthodologie", "glossaire": "Glossaire", "prompt claude": "Prompt Claude", "registre erreurs": "Registre des erreurs", "journal hypotheses": "Journal des hypothèses", "tests fictifs": "Tests fictifs", "historique univers": "Historique univers", "sources automatisation": "Sources et automatisation", "guide scores": "Guide des scores", "score ensemble": "Score d'ensemble", "app scores": "App scores", "app s2": "S2 par horizon", "app archives": "App archives", "app recalcul": "App recalcul", "synthese investissement": "Synthèse investissement", "synthese": "Synthèse", "pepites a surveiller": "Pépites à surveiller", "biotech non cotees": "Biotech non cotées", "biotech maturite": "Biotech maturité", "scores prospectifs": "Scores prospectifs", "alertes actualites": "Alertes actualités", "ancien calendrier": "Ancien calendrier", "themes": "Thèmes", "controle quotidien": "Contrôle quotidien", "veille actualites": "Veille actualités"};
const nomAff=n=>{ const brut=String(n).replace(/^[^\p{L}\p{N}]+/u,"").trim(); if(!brut) return String(n);
  const c=brut.match(/^(c\d)_/i); let r=brut.replace(/^(\d+b?_)/i,"").replace(/_/g," ").trim();
  const cle=r.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  if(brut==="02_Fiches_entreprises") return "Fiches entreprises (données)";
  if(NOMS_ONGLETS[cle]) return NOMS_ONGLETS[cle];
  return r.charAt(0).toUpperCase()+r.slice(1); };
const slug=n=>n.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")||"o";
function montre(texte,q){
 const s=String(texte); if(!q) return esc(s);
 const i=norm(s).indexOf(norm(q)); if(i<0||norm(s).length!==s.length) return esc(s);
 return esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length));
}
const couleurDe=c=>BLEUS[Math.max(0,ORDRE_CATS.indexOf(c))%BLEUS.length];
const iconeDe=c=>ORDRE_ICONES[Math.max(0,ORDRE_CATS.indexOf(c))%ORDRE_ICONES.length];
const court=c=>c===CAT_COCKPIT?"Cockpit de décision":c===CAT_ARCHIVES?"Archives":c;

/* ===== Données d'exemple (affichées tant que la lecture en direct n'est pas disponible) ===== */
function exemple(){
 const spe={colonnes:["Valeur","Domaine","Quantité","Investi €","Action"],lignes:[["ETF exemple A","IA","2","200 €","⚪ CONSERVER"],["Action exemple B","Quantique","3","91 €","⚪ CONSERVER"],["ETF exemple C","Eau","3","104 €","🟢 RENFORCER"]]};
 const gen={colonnes:["Élément","Valeur","Lecture"],lignes:[["Exemple 1","12","Contenu fictif"],["Exemple 2","340","Contenu fictif"],["Exemple 3","7","Contenu fictif"]]};
 const liste=[[CAT_COCKPIT,["Aujourd'hui","Mes positions","Veille actualités","Calendrier","Suivi complet"],"cockpit"],...GROUPES.map(([c,n])=>[c,n,"base"])];
 let k=0; const out=[];
 for(const [cat,noms,cle] of liste) for(const nom of noms){
  const s=nom==="💼 Investissements"?spe:gen;
  out.push(mkOnglet({fichier:FICHIERS.find(f=>f.cle===cle),sid:"x"+(k++),nom,cat,cacheClasseur:false,frozen:1}));
  const o=out[out.length-1]; o.colonnes=s.colonnes.map(n=>[n,/€|Quant|Valeur$/.test(n)?"nombre":"texte"]); o.lignes=s.lignes.map(l=>l.slice()); o.charge=true;
 }
 return out;
}
function mkOnglet({fichier,sid,nom,cat,cacheClasseur,frozen}){
 return {id:`${fichier.cle}-${slug(nom)}-${sid}`,fichier,sid,nom,cat,cacheClasseur,frozen:frozen||0,charge:false,enCours:null,erreur:"",colonnes:[],lignes:[],intro:""};
}

/* ===== Lecture en direct ===== */
function lireReponse(r){
 let p=r&&r.payload!==undefined?r.payload:r;
 if(typeof p==="string"){ try{p=JSON.parse(p)}catch(e){} }
 if(p&&p.content&&typeof p.content==="object"&&p.values===undefined&&p.sheets===undefined) p=p.content;
 return p;
}
const AUTONOME=false;
const TACTILE=window.matchMedia?window.matchMedia("(hover: none)").matches:false;
/* ===== Connexion à Cocon (clé gardée dans l'appareil, jamais dans le code) ===== */
const CFG_K="classeur.cocon";
function configCocon(){ try{ const c=JSON.parse(localStorage.getItem(CFG_K)||"null"); return c&&c.adresse&&c.cle?c:null; }catch(e){ return null; } }
function adresseValide(a){ try{ const u=new URL(a); return u.protocol==="https:"||u.hostname==="localhost"||u.hostname==="127.0.0.1"; }catch(e){ return false; } }
async function appelCocon(tool,input){
 const c=configCocon(); if(!c) throw new Error("connexion non réglée");
 const ac=new AbortController(), t=setTimeout(()=>ac.abort(),150000);   /* Cocon réessaie jusqu'à ~2 min quand Google limite les lectures (429) : ne pas abandonner avant */
 try{
  const r=await fetch(c.adresse,{method:"POST",headers:{"content-type":"application/json","x-cle-app":c.cle},body:JSON.stringify({action:"classeur",tool,input}),signal:ac.signal});
  if(r.status===401||r.status===403) throw new Error("clé refusée");
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.ok===false) throw new Error(j.erreur||("erreur "+r.status));
  return j.donnees!==undefined?j.donnees:j;
 }catch(e){ if(ac.signal.aborted) throw new Error("délai dépassé"); throw e; }
 finally{ clearTimeout(t); }
}
function ecranConnexion(msgErr){
 const c=configCocon()||{};
 $("#app").innerHTML=`<form class="carte" id="fco" autocomplete="off"><h2>Connexion</h2>
  <p class="intro">Saisis l'adresse de Cocon et ta clé une seule fois. Elles restent dans cet appareil et ne sont écrites nulle part dans le code de l'app.</p>
  ${msgErr?`<div class="diag">${esc(msgErr)}</div>`:""}
  <div><label class="mono" for="co-a">Adresse</label><input id="co-a" type="url" inputmode="url" placeholder="https://…" value="${esc(c.adresse||"")}" required></div>
  <div><label class="mono" for="co-k">Clé</label><input id="co-k" type="password" autocomplete="off" placeholder="${c.cle?"clé enregistrée (laisser vide pour la garder)":""}"></div>
  <div class="ajout"><button class="bouton plein" type="submit">Se connecter</button>${c.cle?`<button class="bouton" type="button" id="co-oubli">Effacer la connexion</button>`:""}</div></form>`;
 $("#fco").onsubmit=e=>{ e.preventDefault();
  const a=$("#co-a").value.trim(), k=$("#co-k").value.trim()||c.cle||"";
  if(!adresseValide(a)) return ecranConnexion("L'adresse doit commencer par https://");
  if(!k) return ecranConnexion("Il manque la clé.");
  try{ localStorage.setItem(CFG_K,JSON.stringify({adresse:a,cle:k})); }catch(err){ return ecranConnexion("Impossible d'enregistrer dans cet appareil."); }
  demarrer(); };
 if($("#co-oubli")) $("#co-oubli").onclick=()=>{ try{ localStorage.removeItem(CFG_K); }catch(e){} ecranConnexion(); };
}
async function demarrer(){
 if(!configCocon()){ ecranConnexion(); return; }
 mcp={}; ongs=exemple(); location.hash=""; rendu();
 try{ await chargerStructure(); }catch(e){ mode="erreur"; erreurGlobale=msg(e); rendu(); }
}
async function appel(tool,input){ return lireReponse(await appelCocon(tool,input)); }
/* Google limite les lectures par minute : Cocon renvoie alors « code 429 ». On attend et on relit (15 s, 30 s, 60 s). */
const attendre=ms=>new Promise(ok=>setTimeout(ok,ms));
async function lireAvecPatience(tool,input){
 for(let k=0;;k++){
  try{ return await appel(tool,input); }
  catch(e){ if(k>=3||!/429|quota|rate/i.test(msg(e))) throw e; await attendre([15000,30000,60000][k]); }
 }
}
const msg=e=>String((e&&(e.message||e.code))||e||"erreur inconnue").slice(0,300);

async function chargerStructure(){
 mode="chargement"; erreurGlobale=""; rendu();
 try{
  const fields=["sheets.properties.sheetId","sheets.properties.title","sheets.properties.hidden","sheets.properties.gridProperties.frozenRowCount"];
  const parFichier=await Promise.all(FICHIERS.map(async f=>{
   const r=await appel("get_spreadsheet",{spreadsheetId:f.id,fields});
   const feuilles=(r&&r.sheets)||[];
   if(!feuilles.length) throw new Error("aucun onglet lu dans « "+f.nom+" »");
   return feuilles.map(s=>s.properties).filter(Boolean).map(p=>{
    const cache=!!p.hidden;
    const cat=cache?CAT_ARCHIVES:(f.cle==="cockpit"?CAT_COCKPIT:(NOM_VERS_CAT.get(p.title)||CAT_AUTRES));
    return mkOnglet({fichier:f,sid:String(p.sheetId),nom:p.title,cat,cacheClasseur:cache,frozen:(p.gridProperties&&p.gridProperties.frozenRowCount)||0});
   });
  }));
  ongs=parFichier.flat(); mode="direct"; majA=new Date(); appliqueDefautsMasques();
 }catch(e){ mode="erreur"; erreurGlobale=msg(e); if(!ongs.length) ongs=exemple(); }
 rendu();
 if(mode==="direct"){ prechauffe(); chargerParams(); }
}
function analyse(o,vals){
 const lignesBrutes=vals||[]; const nonVide=r=>(r||[]).filter(c=>String(c??"").trim()!=="").length;
 o.sections=null;
 const tit=[]; lignesBrutes.forEach((r,i)=>{ if(/^\d\)\s/.test(String((r||[])[0]??"").trim())) tit.push(i); });
 if(tit.length>=2){
  const vide=c=>String(c??"").trim()==="";
  const secs=tit.map((t,k)=>{
   const fin=k+1<tit.length?tit[k+1]:lignesBrutes.length, bloc=lignesBrutes.slice(t,fin);
   const titre=String(bloc[0][0]).trim(); let ent, corps;
   if(nonVide(bloc[0])>=2){ ent=bloc[0].slice(); ent[0]="Valeur"; corps=bloc.slice(1); }
   else { const j=bloc.findIndex((r,ix)=>ix>0&&nonVide(r)>=2); if(j<0) return null; ent=bloc[j]; corps=bloc.slice(j+1); }
   const nb=Math.max(ent.length,...corps.map(r=>r.length),1);
   const rows=corps.map(r=>Array.from({length:nb},(_,i)=>String(r[i]??""))).filter(r=>r.some(x=>x.trim()!==""));
   const garde=[]; for(let i=0;i<nb;i++) if(!vide(ent[i])||rows.some(r=>r[i].trim()!=="")) garde.push(i);
   const num=/^[-+−]?\d[\d\s .,]*\s*(€|%|\$|k€|M€|Md€|M USD|Md USD)?$/;
   const colonnes=garde.map(i=>{
    const vs=rows.map(r=>r[i].trim()).filter(Boolean);
    const nombre=vs.length>0&&vs.filter(v=>num.test(v)).length/vs.length>=.7;
    let nom=String(ent[i]??"").trim();
    if(!nom){ const moy=vs.length?vs.reduce((s,v)=>s+v.length,0)/vs.length:0;
     nom=moy>60?"Pourquoi":(vs.length&&vs.every(v=>/^(🟢|🟠|🔴|🟡|⚪|❓)/.test(v)||/^[A-ZÉÈÀ]{4,}/.test(v)))?"Action (marché)":"Col. "+(i+1); }
    return [nom,nombre?"nombre":"texte"];
   });
   return {titre,colonnes,lignes:rows.map(r=>garde.map(i=>r[i]))};
  }).filter(Boolean);
  if(secs.length>=2){
   o.sections=secs; o.colonnes=secs[0].colonnes; o.lignes=secs.flatMap(s=>s.lignes);
   o.intro=lignesBrutes.slice(0,tit[0]).flat().map(c=>String(c??"").trim()).filter(Boolean)[0]||"";
   return;
  }
 }
 let h=o.frozen>0?o.frozen-1:lignesBrutes.findIndex(r=>nonVide(r)>=2);
 if(h<0||h>=lignesBrutes.length) h=0;
 const entete=lignesBrutes[h]||[];
 const corps=lignesBrutes.slice(h+1);
 const nb=Math.max(entete.length,...corps.map(r=>r.length),1);
 const cel=v=>v==null?"":String(v);
 const rows=corps.map(r=>Array.from({length:nb},(_,i)=>cel(r[i]))).filter(r=>r.some(x=>x.trim()!==""));
 const garde=[]; for(let i=0;i<nb;i++) if(cel(entete[i]).trim()!==""||rows.some(r=>r[i].trim()!=="")) garde.push(i);
 const num=/^[-+−]?\d[\d\s .,]*\s*(€|%|\$|k€|M€|Md€|M USD|Md USD)?$/;
 o.colonnes=garde.map(i=>{
  const vs=rows.map(r=>r[i].trim()).filter(Boolean);
  const nombre=vs.length>0&&vs.filter(v=>num.test(v)).length/vs.length>=.7;
  return [cel(entete[i]).trim()||"Col. "+(i+1),nombre?"nombre":"texte"];
 });
 o.lignes=rows.map(r=>garde.map(i=>r[i]));
 o.intro=lignesBrutes.slice(0,h).flat().map(c=>cel(c).trim()).filter(Boolean)[0]||"";
}
function chargerOnglet(o){
 if(o.charge) return Promise.resolve();
 if(o.enCours) return o.enCours;
 o.enCours=(async()=>{
  try{
   const r=await lireAvecPatience("get_values",{spreadsheetId:o.fichier.id,range:"'"+o.nom.replace(/'/g,"''")+"'"});
   analyse(o,(r&&r.values)||[]); if(o.nom==="APP_Identifiants") await Promise.all([datesScores(o),lisS2(o)]); if(o.nom==="APP_S2") o.intro=INTRO_S2; o.charge=true; o.erreur="";
  }catch(e){ o.erreur=msg(e); }
  o.enCours=null;
 })();
 return o.enCours;
}
/* Dates de S1, S2 et S3, lues par intitulé dans « APP_Scores » (même clé que le classeur : le nom de l'entreprise).
   La colonne générale (« Date de calcul (apps) » ou « Date de référence… ») vaut pour S1 et S3 : c'est la date des derniers cours utilisés, pas celle du calcul.
   Lecture limitée aux colonnes A à C : les anciens S2 de cet onglet ne sont jamais lus. Le S2 vient d'« APP_S2 ». */
function lisDates(vals){
 const e=(vals[0]||[]).map(c=>norm(c||"")), trouve=re=>e.findIndex(c=>re.test(c));
 const gen=e.findIndex(c=>/^date de (calcul|reference)/.test(c)&&!/s2/.test(c)), propre=n=>trouve(new RegExp("^date.*s"+n));
 const col={s1:propre(1)>=0?propre(1):gen,s3:propre(3)>=0?propre(3):gen}, m=new Map();
 vals.slice(1).forEach(l=>{ const n=norm(l[0]||"").trim(); if(!n||m.has(n)) return;
  const d={}; for(const k in col) d[k]=col[k]>=0?String(l[col[k]]??"").trim():""; m.set(n,d); });
 return m;
}
async function datesScores(o){
 try{ const r=await lireAvecPatience("get_values",{spreadsheetId:o.fichier.id,range:"'APP_Scores'!A1:Z"}); o.datesCalc=lisDates((r&&r.values)||[]); }
 catch(e){ o.datesCalc=null; }
 introScores(o);
}
function introScores(o){
 const d=o.datesCalc?"Sous S1 et S3 : leur date. Sous S2 : couverture et confiance. Ces notes ne suivent pas les cours du jour.":"Dates de S1 et S3 non lues : ces notes ne suivent pas les cours du jour.";
 o.intro=(o.s2Lu===false?"S2 : lecture impossible pour le moment, aucun ancien chiffre n'est affiché. ":INTRO_S2+" ")+d;
}
/* S2 (Discovery) : lu dans « APP_S2 » par intitulé de colonne, relié par Valeur_ID, jamais par le nom.
   Trois horizons séparés, sans moyenne ni total. Valeur absente = N/D, sans repli sur un ancien chiffre. */
const INTRO_S2="S2 : hypothèses de Discovery sur trois horizons séparés, jamais additionnés. Ni prévision, ni conseil.";
const HORIZONS=["0-3","3-7","7-15"], reS2=h=>new RegExp("^s2 "+h+" ans");
function colonnesS2(vals){
 const e=(vals[0]||[]).map(c=>String(c??"").trim()), n=e.map(norm);
 const id=n.indexOf("valeur_id"), notes=HORIZONS.map(h=>n.findIndex(c=>reS2(h).test(c)));
 if(id<0||notes.some(i=>i<0)) return null;
 const etat=n.findIndex(c=>/^etat du s2/.test(c)), tete=etat<0?notes:[...notes,etat];
 const repris=new Set([id,...tete]), reste=e.map((_,i)=>i).filter(i=>e[i]&&!repris.has(i)&&!/^(nom dans le tableau|isin)$/.test(n[i]));
 const lignes=new Map(); vals.slice(1).forEach(l=>{ const k=String(l[id]??"").trim(); if(k&&!lignes.has(k)) lignes.set(k,l); });
 const titre=i=>/^(ce qui manque|date de calcul|methode|remarque|lien avec le tableau)$/.test(n[i])?e[i]+" (S2)":e[i];
 return {tete,reste,lignes,titre,nbNotes:notes.length};
}
async function lisS2(o){
 let s=null;
 try{ const r=await lireAvecPatience("get_values",{spreadsheetId:o.fichier.id,range:"'APP_S2'!A1:AZ"}); s=colonnesS2((r&&r.values)||[]); }catch(e){}
 poseS2(o,s); introScores(o);
}
function poseS2(o,s){
 o.s2Lu=!!s;
 const id=o.colonnes.findIndex(c=>norm(c[0])==="valeur_id"), anc=o.colonnes.findIndex(c=>/^s2 /.test(norm(c[0])));
 const manque=o.colonnes.findIndex(c=>/^ce qui manque/.test(norm(c[0]))), place=anc>=0?anc:o.colonnes.length;
 const tete=s?s.tete.map((i,k)=>[s.titre(i),k<s.nbNotes?"nombre":"texte"]):HORIZONS.map(h=>["S2 "+h+" ans /100 (hypothèse)","nombre"]);
 const pose=(l,milieu,fin)=>[...l.slice(0,place),...milieu,...l.slice(anc>=0?anc+1:place),...fin];
 o.lignes=o.lignes.map(l=>{
  const r=s&&id>=0?s.lignes.get(String(l[id]).trim()):null, val=i=>String(r[i]??"").trim();
  const c=l.slice();
  if(manque>=0){ /* le classeur décrit encore l'ancien S2 : cette phrase est remplacée par l'état réel d'APP_S2 */
   const t=c[manque].replace(/S2 :[^.]*\.\s*/g,"").trim(); c[manque]=!s||r||/^(hors périmètre|doublon)/.test(t)?t:(t+" S2 : valeur absente d'APP_S2.").trim(); }
  return pose(c,s?s.tete.map((i,k)=>r?(val(i)||(k<s.nbNotes?"N/D":"")):(k<s.nbNotes?"N/D":"")):HORIZONS.map(()=>"non lu"),s?s.reste.map(i=>r?val(i):""):[]);
 });
 o.colonnes=pose(o.colonnes,tete,s?s.reste.map(i=>[s.titre(i),"texte"]):[]);
 o.regles=null; o.affich=null;
}
/* Sous un S2 : sa couverture et sa confiance, prises sur la même ligne et pour le même horizon. */
function noteS2(o,i,l){
 const h=(norm(o.colonnes[i][0]).match(/^s2 (\d+-\d+) ans/)||[])[1]; if(!h||parseNb(l[i])===null) return "";
 const v=re=>{ const k=o.colonnes.findIndex(c=>re.test(norm(c[0]))); return k<0?"":l[k]; };
 const c=parseNb(v(new RegExp("^couverture "+h+" ans"))), f=v(new RegExp("^confiance "+h+" ans"));
 return `<small class="calc">couverture ${c===null?"N/D":Math.round(c*100)+" %"} · confiance ${esc(f||"N/D")}</small>`;
}
function dateNote(o,i,l){
 if(o.nom==="APP_S2") return noteS2(o,i,l);
 if(o.nom!=="APP_Identifiants"||o.datesCalc===undefined) return "";
 const s=(norm(o.colonnes[i][0]).match(/^(s[123]) /)||[])[1]; if(!s||parseNb(l[i])===null) return "";
 if(s==="s2") return noteS2(o,i,l);
 const d=o.datesCalc?(o.datesCalc.get(norm(l[titreIdx(o)]||"").trim())||{})[s]:null;
 return `<small class="calc">${o.datesCalc?(d?({s1:"référence ",s3:"cours du "})[s]+esc(d):"sans date"):"date non lue"}</small>`;
}
/* Fiche d'une valeur : les hypothèses et les faits sont annoncés séparément. */
function titreGroupe(o,i,l){
 if(o.nom!=="APP_Identifiants"&&o.nom!=="APP_S2") return "";
 const g=k=>(norm(o.colonnes[k][0]).match(/^(hypothese|fait) :/)||[])[1]||"", x=g(i);
 let p=i-1; while(p>=0&&l[p]==="") p--;
 const avant=p>=0?g(p):"";
 if(x===avant) return "";
 return `<dt class="groupe-s2">${x==="hypothese"?"Hypothèses de Discovery (non vérifiées)":x==="fait"?"Faits et sources (N/D = non vérifié)":"Autres informations"}</dt>`;
}
async function prechauffe(){
 const file=ongs.filter(o=>visible(o)&&!o.charge);
 chargementsTotal=file.length; chargementsPrets=0; majEtat();
 /* Un onglet à la fois, au plus ~40 lectures par minute, pour rester sous la limite de Google (60 par minute). */
 const travailleur=async()=>{ while(file.length){ const o=file.shift(); const t0=Date.now(); await chargerOnglet(o); chargementsPrets++; majEtat(); const reste=1500-(Date.now()-t0); if(reste>0) await attendre(reste); } };
 await travailleur();
 /* Onglets en erreur (souvent la limite de lectures par minute de Google) : une seconde lecture, plus tard, un par un. */
 const rates=ongs.filter(o=>visible(o)&&!o.charge&&o.erreur);
 if(rates.length){ await new Promise(ok=>setTimeout(ok,30000)); for(const o of rates){ o.erreur=""; await chargerOnglet(o); } if(!edition&&!/^#o-/.test(location.hash)) rendu(); }
 majEtat(true);
}
function majEtat(fin){
 const e=$("#etat"); if(!e) return;
 const q=($("#q")||{}).value||"";
 e.textContent=fin||chargementsPrets>=chargementsTotal?"Recherche prête sur tous les onglets affichés.":`Préparation de la recherche : ${chargementsPrets} / ${chargementsTotal} onglets lus…`;
 if(q.trim()&&fin) zone(q.trim());
}

/* ===== Rendu ===== */
function rendu(){ majCoque(); const m=location.hash.match(/^#o-([a-z0-9-]+)$/), c=location.hash.match(/^#c-([a-z0-9-]+)$/); $("#app").style.removeProperty("--c");
 if(m) onglet(m[1]); else if(c){ const cat=ORDRE_CATS.find(x=>slug(x)===c[1]); cat?pageCat(cat):accueil(); } else accueil(); window.scrollTo(0,0); }
function majCoque(){
 const hh=location.hash, mo=hh.match(/^#o-([a-z0-9-]+)$/), mc=hh.match(/^#c-([a-z0-9-]+)$/);
 const o=mo&&ongs.find(x=>x.id===mo[1]);
 const cat=mc?ORDRE_CATS.find(x=>slug(x)===mc[1]):(o?o.cat:null);
 document.body.dataset.vue=(mo||mc)?"page":"accueil";document.body.dataset.onglet=mo?"1":"0";
 const g=groupes().filter(([c])=>edition||!catCachee(c));
 $("#fils").innerHTML=g.map(([c,l])=>`<button type="button" data-cat="${esc(c)}" class="${catCachee(c)?"cache":""}" aria-pressed="${c===cat}" title="${esc(c)}"><span class="pic">${icone(iconeDe(c))}</span><span class="nom">${esc(court(c))}</span><span class="n">${l.filter(x=>edition||!estCache(x)).length}</span></button>`).join("");
 const aff=ongs.filter(visible).length;
 $("#sous").textContent=mode==="direct"?`${aff} onglets · en direct`:(mode==="chargement"||mode==="attente"?"connexion…":`${aff} onglets · exemple`);
 $("#b-edit").setAttribute("aria-pressed",String(edition));
 $("#b-edit").innerHTML=icone(edition?"oeilbarre":"oeil")+`<span class="lib">${edition?"Terminé":"Masquer"}</span>`;
}
function bandeau(){
 if(mode==="direct") return `<div class="bandeau info">Lecture en direct de tes 2 classeurs, en lecture seule · mise à jour à ${majA.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}.</div>`;
 if(mode==="chargement") return `<div class="bandeau info">Connexion à tes classeurs…</div>`;
 if(mode==="erreur") return `<div class="bandeau alerte">Lecture impossible : ${esc(erreurGlobale)}. Affichage de l'exemple.</div>`;
 if(mode==="indisponible") return `<div class="bandeau alerte">Lecture en direct indisponible dans cette fenêtre (connecteur Google Sheets non accordé). Affichage de l'exemple, contenu fictif.</div>`;
 return `<div class="bandeau">Connexion en cours… Exemple affiché en attendant (contenu fictif).</div>`;
}
function groupes(){
 const m=new Map(); for(const o of ongs){ if(!m.has(o.cat)) m.set(o.cat,[]); m.get(o.cat).push(o); }
 return ORDRE_CATS.filter(c=>m.has(c)).map(c=>[c,m.get(c)]);
}
function accueil(){
 $("#app").innerHTML=`${bandeau()}
  ${acces()}
  ${edition?`<div class="bandeau">Touche un onglet pour le masquer ou le réafficher. Une catégorie se masque depuis la colonne des catégories ou depuis son titre.</div>`:""}
  <div class="recherche"><input id="q" type="search" placeholder="Rechercher dans tous les onglets…" autocomplete="off" aria-label="Rechercher dans tous les onglets"><p class="etat mono" id="etat"></p></div>
  <div id="zone"></div><p class="pied mono">Mon classeur · lecture seule · <button type="button" class="lien" id="co-reglage">Connexion</button></p>`;
 document.querySelectorAll(".acces-carte").forEach(b=>b.onclick=()=>{location.hash="o-"+b.dataset.o});
 if($("#co-reglage")) $("#co-reglage").onclick=()=>ecranConnexion();
 $("#q").addEventListener("input",e=>zone(e.target.value.trim())); zone("");
 if(mode==="direct") majEtat(chargementsPrets>=chargementsTotal);
}
function sections(z){
  z.innerHTML=groupes().filter(([c])=>edition||!catCachee(c)).map(([c,liste])=>{
   const cc=catCachee(c), col=couleurDe(c), ic=iconeDe(c);
   const tuiles=liste.filter(o=>edition||!estCache(o)).map(o=>{
    const m=estCache(o);
    return `<button class="tuile${m?" masque":""}" type="button" data-o="${o.id}">${edition?`<span class="oeil">${icone(m?"oeilbarre":"oeil")}</span>`:""}${icone(ic)}<b>${esc(nomAff(o.nom))}</b><small class="mono">${o.charge?o.lignes.length+" lignes":(o.erreur?"erreur":"ouvrir")}</small></button>`}).join("");
   return `<section class="cat${cc?" cache":""}" style="--c:${col}"><span class="mono">${esc(c)} <i>· ${liste.filter(o=>edition||!estCache(o)).length}</i>${edition?`<button type="button" data-c="${esc(c)}">${cc?"Réafficher":"Masquer"}</button>`:""}</span>
   <div class="grille">${tuiles||`<p class="vide">Aucun onglet affiché.</p>`}</div></section>`}).join("");
  z.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{
   if(edition){ const id=b.dataset.o; masques.o=masques.o.includes(id)?masques.o.filter(x=>x!==id):[...masques.o,id]; saveMasques(); accueil(); }
   else location.hash="o-"+b.dataset.o; });
  z.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{ const c=b.dataset.c; masques.c=masques.c.includes(c)?masques.c.filter(x=>x!==c):[...masques.c,c]; saveMasques(); accueil(); });
}

function acces(){
 const cartes=PINS.map(([cle,nom,ic,grand])=>{
  const o=ongs.find(x=>x.fichier.cle===cle&&x.nom===nom); if(!o||estCache(o)) return "";
  return `<button class="acces-carte${grand?" grand":""}" type="button" data-o="${o.id}" style="--c:${couleurDe(o.cat)}"><span class="mono">${esc(nomAff(nom))}</span>${icone(ic)}<small>${o.charge?o.lignes.length+" lignes":"ouvrir"}</small></button>`;
 }).join("");
 return cartes?`<section class="acces" aria-label="Accès rapides">${cartes}</section>`:"";
}
function pageCat(cat){
 const liste=ongs.filter(o=>o.cat===cat); const col=couleurDe(cat), ic=iconeDe(cat);
 $("#app").style.setProperty("--c",col);
 $("#app").innerHTML=`<div class="entete-onglet"><div class="rond">${icone(ic)}</div><div><h1>${esc(cat)}</h1><p class="devise mono">${liste.filter(o=>!estCache(o)).length} onglets</p></div></div>
  ${edition?`<div class="bandeau">Touche un onglet pour le masquer ou le réafficher.</div>`:""}
  <div class="grille grande" id="g"></div>`;
 $("#g").innerHTML=liste.filter(o=>edition||!estCache(o)).map(o=>{const m=estCache(o);
  return `<button class="tuile${m?" masque":""}" type="button" data-o="${o.id}">${edition?`<span class="oeil">${icone(m?"oeilbarre":"oeil")}</span>`:""}${icone(ic)}<b>${esc(nomAff(o.nom))}</b><small class="mono">${o.charge?o.lignes.length+" lignes":(o.erreur?"erreur":"ouvrir")}</small></button>`}).join("")||`<p class="vide">Aucun onglet affiché.</p>`;
 $("#g").onclick=e=>{const b=e.target.closest("[data-o]"); if(!b) return; const id=b.dataset.o;
  if(edition){ masques.o=masques.o.includes(id)?masques.o.filter(x=>x!==id):[...masques.o,id]; saveMasques(); pageCat(cat); } else location.hash="o-"+id; };
 liste.filter(o=>visible(o)&&!o.charge&&mode==="direct").forEach(o=>chargerOnglet(o).then(()=>{ if(location.hash==="#c-"+slug(cat)&&!edition) pageCat(cat); }));
}
function zone(q){
 const z=$("#zone"); if(!z) return;
 if(!q){ sections(z); return; }
 let html="",total=0;
 for(const o of ongs.filter(visible)){
  if(!o.charge) continue;
  const hits=o.lignes.filter(l=>l.some(v=>norm(v).includes(norm(q))));
  if(!hits.length) continue; total+=hits.length;
  html+=`<div class="groupe mono" style="--c:${couleurDe(o.cat)}">${esc(o.cat)} · ${esc(nomAff(o.nom))} · ${hits.length}</div>`+
   hits.slice(0,6).map(l=>{const t=titreIdx(o);return `<button class="res" style="--c:${couleurDe(o.cat)}" type="button" data-o="${o.id}"><b>${montre(l[t]||"—",q)}</b><span>${o.colonnes.map((c,i)=>i===t||l[i]===""?"":esc(c[0])+" : "+montre(l[i],q)).filter(Boolean).slice(0,6).join(" · ")}</span></button>`}).join("");
 }
 const attente=ongs.filter(o=>visible(o)&&!o.charge).length;
 z.innerHTML=(total?html:`<p class="vide">Rien trouvé pour « ${esc(q)} »${attente?` (encore ${attente} onglets à lire)`:""}.</p>`);
 z.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{filtreEnAttente=q;location.hash="o-"+b.dataset.o});
}
/* Colonne servant de titre aux fiches, quand la règle générale (première colonne « valeur, nom… ») donnerait un identifiant. */
const TITRES={"APP_Identifiants":"Entreprise","APP_S2":"Nom dans le tableau"};
function titreIdx(o){
 if(TITRES[o.nom]){ const k=o.colonnes.findIndex(c=>c[0]===TITRES[o.nom]); if(k>=0) return k; }
 const i=o.colonnes.findIndex(c=>/valeur|nom|titre|entreprise|soci[eé]t|indicateur|rubrique|ticker|actif|instrument|libell/i.test(c[0]));
 return i>=0?i:0;
}

/* ===== Onglet ===== */
function freres(o){
 const f=ongs.filter(x=>x.cat===o.cat&&(visible(x)||x.id===o.id)); if(f.length<2) return "";
 return `<nav class="freres" aria-label="Onglets de cette catégorie">${f.map(x=>`<button class="pastille-nav${x.id===o.id?" actif":""}" type="button" data-o="${x.id}"${x.id===o.id?' aria-current="page"':""}>${esc(nomAff(x.nom))}</button>`).join("")}</nav>`;
}
async function onglet(id){
 const o=ongs.find(x=>x.id===id); if(!o){ if(mode==="attente"||mode==="chargement") {$("#app").innerHTML=`<p class="vide">Chargement…</p>`;return} location.hash="";return }
 const filtre=filtreEnAttente; filtreEnAttente="";
 const col=couleurDe(o.cat); $("#app").style.setProperty("--c",col);
 $("#app").innerHTML=`<header class="tete"><button class="bouton fin" id="retour" type="button">← Accueil</button><div class="ici"><b>${esc(nomAff(o.nom))}</b><small>${esc(o.cat)}</small></div><div class="actions"><button class="bouton fin" id="masquer" type="button">${estCache(o)?"Réafficher cet onglet":"Masquer cet onglet"}</button>${mode==="direct"?"":`<button class="bouton plein" id="ajouter" type="button">+ Ajouter</button>`}</div></header>
  ${freres(o)}
  <div class="entete-onglet"><div class="rond">${icone(iconeDe(o.cat))}</div><div><h1>${esc(nomAff(o.nom))}</h1><p class="devise mono">${esc(o.cat)} · <span id="compte"></span></p></div></div>
  <p class="intro" id="intro"></p>
  <div class="recherche"><input id="f" type="search" placeholder="Filtrer cet onglet…" value="${esc(filtre)}" autocomplete="off" aria-label="Filtrer cet onglet"></div>
  <div id="choix"></div><div id="liste"><p class="vide">Chargement de l'onglet…</p></div><div id="formulaire"></div>`;
 $("#retour").onclick=()=>{location.hash=""};
 document.querySelectorAll(".pastille-nav").forEach(b=>b.onclick=()=>{location.hash="o-"+b.dataset.o});
 { const act=document.querySelector(".pastille-nav.actif"); if(act&&act.scrollIntoView) act.scrollIntoView({block:"nearest",inline:"center"}); }
 $("#masquer").onclick=()=>{ masques.o=estCache(o)?masques.o.filter(x=>x!==o.id):[...masques.o,o.id]; saveMasques(); location.hash=""; };
 if($("#ajouter")) $("#ajouter").onclick=()=>formulaire(o);
 if(!o.charge){ await chargerOnglet(o); if(location.hash!=="#o-"+id) return; }
 if(o.erreur&&!o.charge){ $("#liste").innerHTML=`<div class="diag">Lecture impossible : ${esc(o.erreur)}</div><div class="ajout"><button class="bouton fin" id="reessai" type="button">Réessayer</button></div>`; $("#reessai").onclick=()=>onglet(id); return; }
 if(o.intro) $("#intro").textContent=o.intro;
 $("#f").addEventListener("input",e=>liste(o,e.target.value.trim())); liste(o,filtre.trim());
}
const nettoie=t=>String(t).replace(/\s*\((à saisir|a saisir)[^)]*\)/i,"").trim().replace(/^score prospectif/i,"Score qualité (7 critères)").replace(/score prospectif/gi,"score qualité");
function colsAffichees(o){
 const base=colsEssentielles(o);
 if(o.toutes===undefined) o.toutes=(stock.lire("classeur-toutes-v1")||[]).includes(o.id);
 return o.toutes&&base.length<o.colonnes.length?o.colonnes.map((_,i)=>i):base;
}
const PRESETS={"04_Analyse_Financiere":["Entreprise","Période","CA","Croissance CA %","Marge opérationnelle %","Marge nette %","ROE %","Date source"],"05_Valorisation":["Entreprise","Cours","Devise","Capitalisation","BPA","PER (x)","Price-to-Book (x)","FCF Yield %"],"06_Analyse_Technique":["Entreprise","Cours","RSI (14)","Écart MM50","Écart MM200","MACD","Signal MACD","Lecture technique"],"APP_Identifiants":["Entreprise","S1 /100","S2 0-3 ans","S2 3-7 ans","S2 7-15 ans","État du S2","S3 /100","Lien confirmé","Ce qui manque"],"APP_S2":["Nom dans le tableau","S2 0-3 ans","S2 3-7 ans","S2 7-15 ans","État du S2","Date de calcul"],"32_Score_Ensemble":["Entreprise","Score qualité","RSI (14)","SCORE D'ENSEMBLE","Signal d'ensemble","ACTION d'ensemble","ACTION actuelle","Comparaison","Pourquoi"],"Suivi complet":["Entreprise / instrument","Cours en €","Bénéfice par action","ACTION (marché)","Score global","Lecture du score","Domaine","Mise à jour du cours"]};
const cleOnglet=o=>o.fichier.cle+"|"+o.nom;
function choixColonnes(o){
 const saved=(stock.lire("classeur-cols-v2")||{})[cleOnglet(o)];
 let idx=[];
 /* un ancien choix qui contenait la colonne unique « S2 /100 » garde les trois horizons à sa place */
 if(saved) idx=saved.flatMap(nom=>o.nom==="APP_Identifiants"&&/^s2 \/100/.test(norm(nom))?HORIZONS.map(h=>o.colonnes.findIndex(c=>reS2(h).test(norm(c[0])))):[o.colonnes.findIndex(c=>c[0]===nom)]).filter(i=>i>=0);
 else if(PRESETS[o.nom]) idx=PRESETS[o.nom].map(p=>o.colonnes.findIndex(c=>norm(c[0]).startsWith(norm(p)))).filter(i=>i>=0);
 return idx.length?[...new Set(idx)]:null;
}
function colsEssentielles(o){
 if(o.affich) return o.affich;
 if(o.nom==="31_Guide_Scores"){ o.large=true; return o.affich=o.colonnes.map((_,i)=>i); }
 const choix=o.colonnes.length>4?choixColonnes(o):null;
 if(choix) return o.affich=choix;
 const t=titreIdx(o), n=o.colonnes.length;
 if(n<=4){ o.large=true; return o.affich=o.colonnes.map((_,i)=>i); }
 const stats=o.colonnes.map((c,i)=>{const vs=o.lignes.map(l=>l[i]).filter(v=>v!==""); const moy=vs.length?vs.reduce((s,v)=>s+v.length,0)/vs.length:0; return {i,moy,plein:vs.length/Math.max(o.lignes.length,1)}});
 const courtes=stats.filter(s=>s.i!==t&&s.moy<=26&&s.plein>=.3).slice(0,5).map(s=>s.i);
 return o.affich=[t,...courtes];
}
function largeurs(o,aff){
 return aff.map(i=>{
  const nombre=o.colonnes[i][1]==="nombre";
  const vs=o.lignes.map(l=>l[i]).filter(Boolean).map(v=>v.length).sort((a,b)=>a-b);
  const ref=vs.length?(nombre?vs[vs.length-1]:vs[Math.min(vs.length-1,Math.floor(vs.length*.9))]):1;
  const moy=vs.length?vs.reduce((s,v)=>s+v,0)/vs.length:0;
  const t=nettoie(o.colonnes[i][0]);
  const mot=Math.max(...t.split(/\s+/).map(m=>m.length),1);
  const entete=Math.ceil(Math.max(mot,Math.ceil(t.length/2))*1.15);
  return Math.min(Math.max(ref,Math.min(entete,11),(o.datesCalc!==undefined||o.nom==="APP_S2")&&/^s[123] /.test(norm(o.colonnes[i][0]))?12:3),nombre?14:(moy>50?34:18));
 });
}
/* ===== Couleurs (bon / moyen / à surveiller) et tri ===== */
function parseNb(v){ const t=String(v).replace(/\s/g,""), u=/^[-+−]?[\d.,]+Md(€|USD)/.test(t)?1e9:/^[-+−]?[\d.,]+M(€|USD)/.test(t)?1e6:1; let s=String(v).replace(/[   ]/g,"").replace(/−/g,"-"); if(!/^[-+]?\d/.test(s)) return null;
 s=s.replace(/[^\d,.\-+]/g,""); if(s.includes(",")) s=s.replace(/\./g,"").replace(",","."); const n=parseFloat(s); return isNaN(n)?null:n*u; }
const ERREUR=/^(#(N\/A|REF!|DIV\/0!|VALUE!|NAME\?|NUM!|NULL!|ERROR!)|err(eur|:\d+))/i;
/* Seuils : lus en direct dans l'onglet « 21_Parametres » du classeur de base (valeurs par défaut en attendant). Ce sont des repères, pas des recommandations. */
let params={rsiHaut:70,rsiBas:30,proFort:60,proMod:50,globOk:65,globBas:40,per:null,mm50:20,repliFort:20,repliMod:10,source:"défaut"};
function lisParams(rows){
 const val=(re)=>{ const r=rows.find(l=>re.test(norm(l[0]||""))); if(!r) return undefined; const s=String(r[1]??"").trim(); if(s==="") return null; return parseNb(s); };
 const set=(k,re)=>{ const v=val(re); if(v!==undefined) params[k]=v; };
 set("rsiHaut",/^rsi surachat/); set("rsiBas",/^rsi survente/);
 set("proFort",/^score prospectif.*fort/); set("proMod",/^score prospectif.*moder/);
 set("globOk",/^score global[^d]*favorable/); set("globBas",/^score global.*defavorable/);
 set("per",/^t7 per maximum/); set("mm50",/^t6 cours au-dessus de la mm50/);
 set("repliFort",/^seuil ancien repli vs plus haut 52 semaines . fort/); set("repliMod",/^seuil ancien repli vs plus haut 52 semaines . moder/);
 params.source="classeur";
}
async function chargerParams(){
 try{
  const f=FICHIERS.find(x=>x.cle==="base"); const o=ongs.find(x=>x.fichier===f&&/^21_Parametres$/.test(x.nom)); if(!o) return;
  const r=await lireAvecPatience("get_values",{spreadsheetId:f.id,range:"'21_Parametres'!A1:B80"});
  lisParams((r&&r.values)||[]); ongs.forEach(x=>{x.regles=null}); if(/^#o-/.test(location.hash)) rendu();
 }catch(e){}
}
/* App téléphone (30/12) : couleurs de l'onglet Analyse financière, seuils validés par la propriétaire. [motif, nom, seuil vert, seuil orange, true = plus bas est mieux] */
const ORDI=window.matchMedia?window.matchMedia("(min-width:900px) and (pointer:fine)").matches:false;
const SEUILS_FIN=[[/analyse.financiere/,/^croissance ca/,"Croissance du CA",10,0],[/analyse.financiere/,/^marge brute/,"Marge brute",40,20],[/analyse.financiere/,/^marge op/,"Marge opérationnelle",15,5],[/analyse.financiere/,/^marge nette/,"Marge nette",10,3],[/analyse.financiere/,/^fcf margin/,"Marge de free cash-flow",10,0],[/analyse.financiere/,/^dette nette \/ ebitda/,"Dette nette / EBITDA",1,3,"bas","x"],[/analyse.financiere/,/^roe/,"ROE",15,8],[/analyse.financiere/,/^roic/,"ROIC",12,6],[/analyse.financiere/,/^roce/,"ROCE",12,6],[/analyse.financiere/,/^croissance bpa/,"Croissance du BPA",10,0],[/analyse.financiere/,/^dilution/,"Dilution annuelle",0,3,"bas"],
 [/valorisation/,/^per \(x\)/,"PER",15,25,"bas","x"],[/valorisation/,/^peg/,"PEG",1,2,"bas","x"],[/valorisation/,/^price.to.book/,"Price-to-Book",1.5,3,"bas","x"],[/valorisation/,/^ev\/ebitda/,"EV/EBITDA",10,15,"bas","x"],[/valorisation/,/^fcf yield/,"FCF Yield",5,2],[/valorisation/,/^dividend yield/,"Dividend Yield",3,1,"haut","%","gris"],
 [/app_s2|s2 par horizon/,/^s2 \d/,"S2","glob","glob","haut","pts"],[/app_s2|s2 par horizon/,/^couverture/,"Couverture",60,40,"haut","frac"],
[/./,/^s[13]\b.*\/100/,"Score","glob","glob","haut","pts"],[/./,/^s[123] couverture/,"Couverture",60,40,"haut","frac"],[/./,/^age du cours/,"Âge du cours",2,5,"bas","j"],[/./,/^qualite (des )?donnees/,"Qualité des données",4,3,"haut","/5"]];
function regle(o,i){
 o.regles=o.regles||{}; if(i in o.regles) return o.regles[i];
 const n=norm(o.colonnes[i][0]), nombre=o.colonnes[i][1]==="nombre"; let r=null;
 if(!ORDI){ const t=norm(o.nom||""), f=SEUILS_FIN.find(x=>x[0].test(t)&&x[1].test(n)); if(f) return o.regles[i]="fin:"+SEUILS_FIN.indexOf(f); }
 if(!ORDI&&/^ecart (cours \/ )?mm ?200/.test(n)) return o.regles[i]="mm200";
 if(!ORDI&&/^ratio volume/.test(n)) return o.regles[i]="volume";
 if(/^rsi/.test(n)) r="rsi";
 else if(/^per\b/.test(n)) r="per";
 else if(/score prospectif/.test(n)) r="scorepro";
 else if(/score d.ensemble/.test(n)) r="ensemble";
 else if(/^score qualite/.test(n)) r="scorepro";
 else if(/score global/.test(n)) r="scoreglob";
 else if(/ecart.*mm ?50|mm ?50/.test(n)&&!/200/.test(n)) r="mm50";
 else if(/ecart au plus haut/.test(n)) r="repli";
 else if(/depuis l.achat|gain|perte|plus.?value|moins.?value/.test(n)) r="gain";
 else if(nombre&&/variation|plus.?value|moins.?value|evolution|perf/.test(n)&&!/plus haut|plus bas/.test(n)) r="signe";
 return o.regles[i]=r;
}
/* Nuance : jamais « bon / mauvais » à partir d'un seul chiffre. vert = au-dessus du seuil « fort » que tu as fixé, ambre = zone à regarder, gris = sous surveillance. */
function jauge(r,x,brut){
 const P=params;
 if(/^fin:/.test(r)){ let [,,nom,v,o,sens,unite,bas]=SEUILS_FIN[+r.slice(4)]; const u=unite==="x"?"":unite==="pts"?"/100":unite==="j"?" j":unite==="/5"?"/5":" %", nb=y=>String(y).replace(".",",");
  if(v==="glob"){ v=P.globOk; o=P.globBas; } if(unite==="frac"&&Math.abs(x)<=1.0001) x=Math.round(x*100);
  const t=(c,txt)=>({c,g:c==="ok"?"▲":c==="panne"?"▼":"●",t:`${nom} : ${txt}. Seuils généraux, à nuancer selon le secteur ; pas un conseil.`});
  if(nom==="PER"&&x<0) return t("panne","négatif, l'entreprise perd de l'argent");
  if(sens!=="bas"){ if(x>=v) return t("ok",`bon (≥ ${nb(v)}${u})`); if(x>=o) return t("veille",`moyen (${nb(o)} à ${nb(v)}${u})`); return t(bas==="gris"?"neutre":"panne",bas==="gris"?`faible (< ${nb(o)}${u}), ce n'est pas un défaut`:`faible (< ${nb(o)}${u})`); }
  if(x<=v) return t("ok",x<0&&nom.includes("Dette")?"trésorerie supérieure à la dette":`bon (≤ ${nb(v)}${u})`); if(x<=o) return t("veille",`moyen (${nb(v)} à ${nb(o)}${u})`); return t("panne",`élevé (> ${nb(o)}${u})`); }
 if(r==="mm200"){ if(x>0) return {c:"ok",g:"▲",t:"Cours au-dessus de sa moyenne 200 jours : tendance longue haussière. Repère, pas un signal."}; if(x<0) return {c:"panne",g:"▼",t:"Cours sous sa moyenne 200 jours : tendance longue baissière. Repère, pas un signal."}; return null; }
 if(r==="volume"){ if(x>=1.5) return {c:"veille",g:"●",t:"Volume au moins 1,5 fois la moyenne de 20 jours : volume inhabituel, à regarder (nouvelle, résultats…)."}; return null; }
 if(r==="rsi"){ if(x>=P.rsiHaut) return {c:"veille",g:"▲",t:`RSI ${x} : zone de surachat (≥ ${P.rsiHaut}). Repère indicatif, pas un signal.`}; if(x<=P.rsiBas) return {c:"veille",g:"▼",t:`RSI ${x} : zone de survente (≤ ${P.rsiBas}). Repère indicatif, pas un signal.`}; return null; }
 if(r==="per"){ if(x<0) return {c:"veille",g:"⚠",t:"PER négatif : l'entreprise n'est pas bénéficiaire."}; if(P.per!=null&&x>P.per) return {c:"veille",g:"▲",t:`PER au-dessus du maximum que tu as fixé (${P.per}).`}; return null; }
 if(r==="scorepro"){ if(x>=P.proFort) return {c:"ok",g:"▲",bar:x,t:`Score qualité ≥ ${P.proFort} (seuil « fort »). Jugement saisi, sourcé et daté dans l'onglet « Scores prospectifs » ; ce n'est pas le score S2 de Discovery.`}; if(x>=P.proMod) return {c:"veille",g:"●",bar:x,t:`Score qualité entre ${P.proMod} et ${P.proFort} (« modéré »). Jugement saisi, sourcé et daté dans l'onglet « Scores prospectifs » ; ce n'est pas le score S2 de Discovery.`}; return {c:"neutre",g:"▼",bar:x,t:`Score qualité < ${P.proMod} : sous surveillance, quel que soit le repli. Jugement saisi, sourcé et daté dans l'onglet « Scores prospectifs » ; ce n'est pas le score S2 de Discovery.`}; }
 if(r==="scoreglob"){ const base="Moyenne pondérée du classeur : prix 40 %, technique 35 %, valorisation et contexte 25 % (poids de 21_Parametres). Elle ne tient compte ni de l'ACTION ni du score qualité.";
  if(x>=P.globOk) return {c:"ok",g:"▲",bar:x,t:`Signal global « Favorable » (≥ ${P.globOk}). ${base}`};
  if(x<P.globBas) return {c:"panne",g:"▼",bar:x,t:`Signal global « Défavorable » (< ${P.globBas}). ${base}`};
  return {c:"veille",g:"●",bar:x,t:`Signal global « Neutre » (${P.globBas} à ${P.globOk-1}). ${base}`}; }
 if(r==="ensemble"){ const base="Score d'ensemble du classeur : score qualité, prix, RSI, tendance et valorisation (poids dans 21_Parametres, à confirmer). Repère d'étude, pas une recommandation. Explication : onglet 31_Guide_Scores.";
  if(x>=P.globOk) return {c:"ok",g:"▲",bar:x,t:`Signal d'ensemble « Favorable » (≥ ${P.globOk}). ${base}`};
  if(x<P.globBas) return {c:"panne",g:"▼",bar:x,t:`Signal d'ensemble « Défavorable » (< ${P.globBas}). ${base}`};
  return {c:"veille",g:"●",bar:x,t:`Signal d'ensemble « Neutre » (${P.globBas} à ${P.globOk-1}). ${base}`}; }
 if(r==="mm50"){ if(/%/.test(brut)&&x>=P.mm50) return {c:"veille",g:"▲",t:`Cours à plus de ${P.mm50} % au-dessus de sa moyenne 50 jours.`}; return null; }
 if(r==="repli"){ if(!/%/.test(brut)) return null; if(x<=-P.repliFort) return {c:"veille",g:"▼",t:`Repli d'au moins ${P.repliFort} % sous le plus haut 52 semaines.`}; if(x<=-P.repliMod) return {c:"neutre",g:"▼",t:`Repli d'au moins ${P.repliMod} % sous le plus haut 52 semaines.`}; return null; }
 if(r==="gain"){ if(x>0) return {c:"ok",g:"▲",t:"Gain par rapport à ton prix d'achat."}; if(x<0) return {c:"panne",g:"▼",t:"Perte par rapport à ton prix d'achat."}; return null; }
 if(r==="signe"){ if(x>0) return {c:"sens",g:"▲",t:"Hausse"}; if(x<0) return {c:"sens",g:"▼",t:"Baisse"}; }
 return null;
}
function montreR(brut,q){
 let t=montre(brut,q).replace(/score prospectif/gi,m=>m[0]==="S"?"Score qualité":"score qualité");
 t=t.replace(/(variation\s+)([-+−]?\d+(?:[.,]\d+)?)(\s?%\s+depuis l(?:['’]|&#39;)achat)/gi,(m,a,n,c)=>{ const x=parseNb(n); if(x===null||x===0) return m;
  return `${a}<span class="v ${x>0?"ok":"panne"}" title="${x>0?"Gain":"Perte"} par rapport à ton prix d'achat"><i>${x>0?"▲":"▼"}</i>${n}${c}</span>`; });
 return t.replace(/(score qualité )(\d{1,3})(\/100)/gi,(m,a,n,c)=>{ const j=jauge("scorepro",+n,n); return j?`${a}<span class="v ${j.c}" title="${esc(j.t)}"><i>${j.g}</i>${n}${c}</span>`:m; });
}
function cel(o,i,v,q){
 const brut=String(v); if(brut==="") return "";
 if(ERREUR.test(brut.trim())) return `<span class="v panne"><i>⚠</i>${montreR(brut,q)}</span>`;
 const r=regle(o,i); if(!r) return montreR(brut,q);
 const x=parseNb(brut); if(x===null) return montreR(brut,q);
 const j=jauge(r,x,brut); if(!j) return montreR(brut,q);
 const txt=montreR(brut,q), glyphe=j.g?`<i>${j.g}</i>`:"";
 const corps=j.c?`<span class="v ${j.c}">${glyphe}${txt}</span>`:txt;
 return `<span${j.bar!=null?` class="jau" style="--p:${Math.max(0,Math.min(100,j.bar))}%"`:""} title="${esc(j.t)}">${corps}</span>`;
}
/* App téléphone (30/12) : encart « Comprendre cet onglet » pour les onglets biotech (phases, chances de réussite, vocabulaire). Masqué sur l'app ordinateur. */
const AIDE_PHASES=`<h4>Les étapes d'un médicament</h4><ul>
<li><b>Préclinique</b> : essais en laboratoire et sur l'animal, avant tout essai chez l'humain.</li>
<li><b>Phase 1</b> : quelques dizaines de volontaires. On vérifie la tolérance et la bonne dose.</li>
<li><b>Phase 2</b> : quelques centaines de malades. Première preuve que le médicament agit.</li>
<li><b>Phase 3</b> : des centaines à des milliers de malades, comparés à un placebo ou au traitement habituel. C'est l'étape qui décide de l'autorisation.</li>
<li><b>Dépôt réglementaire</b> : le dossier est envoyé aux autorités (FDA aux États-Unis : « NDA » ou « BLA » ; EMA en Europe : demande d'AMM), qui l'examinent pendant plusieurs mois.</li>
<li><b>Commercialisé</b> : le médicament est autorisé et vendu.</li></ul>
<h4>Les chances d'aller jusqu'au bout</h4><p>Sur 100 médicaments à cette étape, combien finissent autorisés (moyenne tous domaines, étude BIO, Informa et QLS 2011-2020, reprise dans 21_Parametres) :</p><ul>
<li>Phase 1 : <b>8</b> sur 100 (7,9 %)</li><li>Phase 2 : <b>15</b> sur 100 (15,1 %)</li><li>Phase 3 : <b>52</b> sur 100 (52,4 %)</li><li>Dépôt réglementaire : <b>91</b> sur 100 (90,6 %)</li></ul>
<p>C'est plus bas en cancérologie et plus haut pour les maladies rares. Une phase 3 reste donc à peu près une chance sur deux.</p>`;
const AIDE_ONGLETS=[
 [/biotech\s+maturit/i,AIDE_PHASES+`<h4>Les colonnes</h4><ul>
<li><b>Actif principal</b> : le médicament en développement (« candidat »), ou la technologie qui peut en produire plusieurs (« plateforme »).</li>
<li><b>Indication</b> : la maladie visée.</li>
<li><b>Prochain jalon</b> : le prochain résultat d'essai ou la prochaine décision d'une autorité. Le cours bouge souvent beaucoup ce jour-là, à la hausse comme à la baisse. « Topline » : les premiers résultats principaux d'un essai.</li>
<li><b>Trésorerie</b> : l'argent disponible, en millions. <b>Consommation trimestrielle</b> : ce que la société dépense en trois mois.</li>
<li><b>Autonomie</b> : trésorerie divisée par la consommation, en mois. C'est le temps avant de devoir lever de l'argent.</li>
<li><b>Dilution</b> : quand la société crée de nouvelles actions pour se financer, chaque action existante représente une part plus petite de l'entreprise.</li>
<li><b>Risque de financement</b> : déduit de l'autonomie. Peu de mois devant soi : une levée, souvent avec dilution, est probable bientôt.</li>
<li><b>Probabilité ajustée</b> : la chance de base de la phase, plus ou moins un ajustement justifié.</li>
<li><b>Lecture croisée</b> : le potentiel de l'entreprise (score prospectif) face à sa chance réelle d'aboutir.</li></ul>`],
 [/valorisation/i,`<h4>Les couleurs</h4><p>Vert = bon marché, orange = prix moyen, rouge = cher, d'après des seuils généraux. Touche une valeur pour voir son seuil. Une entreprise qui grandit vite est souvent « chère » sans être un mauvais achat : compare plutôt avec des entreprises du même secteur.</p>
<h4>Les chiffres de départ</h4><ul>
<li><b>Capitalisation</b> : cours × nombre d'actions. C'est le prix de toute l'entreprise en bourse.</li>
<li><b>Dette nette</b> : dettes moins trésorerie. Négative : l'entreprise a plus d'argent que de dettes.</li>
<li><b>BPA</b> (bénéfice par action) : bénéfice net divisé par le nombre d'actions.</li>
<li><b>Valeur comptable / action</b> : ce que valent les fonds propres inscrits au bilan, par action.</li>
<li><b>EBITDA</b> : ce que rapporte l'activité avant intérêts, impôts et usure du matériel (amortissements).</li>
<li><b>Free cash-flow</b> (FCF) : l'argent réellement disponible une fois les investissements payés.</li></ul>
<h4>Les ratios</h4><ul>
<li><b>PER</b> : cours ÷ BPA. Le nombre d'années de bénéfice actuel que tu paies : 15 = 15 ans. Négatif : l'entreprise perd de l'argent.</li>
<li><b>PEG</b> : PER ÷ croissance attendue du BPA (en %). Le PER corrigé de la croissance : vers 1, le prix est cohérent avec la croissance.</li>
<li><b>Price-to-Book</b> : cours ÷ valeur comptable par action. Sous 1, tu paies moins que les fonds propres au bilan. Peu parlant pour les entreprises de logiciel.</li>
<li><b>EV/EBITDA</b> : EV (valeur d'entreprise) = capitalisation + dette nette, divisée par l'EBITDA. Permet de comparer des entreprises plus ou moins endettées.</li>
<li><b>FCF Yield</b> : free cash-flow ÷ capitalisation. Ce que l'entreprise « rapporterait » chaque année en argent disponible si tu l'achetais en entier.</li>
<li><b>Dividend Yield</b> : dividende annuel ÷ cours. Ce que tu touches chaque année en dividendes, en % du prix.</li>
<li><b>PER historique / pairs</b> et <b>Comparables</b> : le PER comparé à celui des années passées ou des concurrents.</li>
<li><b>Qualité données /5</b> : la fiabilité des chiffres de la ligne.</li></ul>`],
 [/app_s2|s2 par horizon/i,`<h4>Ce que mesure le S2</h4><p>Le S2 est une note sur 100 du <b>potentiel à long terme</b> de l'entreprise, calculée par Observatoire (Discovery). Elle cherche si l'entreprise répond à des besoins qui vont grandir, d'après des scénarios d'avenir. C'est une <b>hypothèse</b>, pas une mesure ni un conseil, et elle n'est pas reliée à ton score qualité.</p>
<h4>Les trois horizons</h4><ul>
<li><b>S2 0-3 ans</b> : le potentiel à court terme.</li><li><b>S2 3-7 ans</b> : à moyen terme.</li><li><b>S2 7-15 ans</b> : à long terme.</li></ul>
<p>Exemple : 82 / 66 / 51 veut dire un potentiel fort aujourd'hui, qui s'affaiblit avec le temps d'après les scénarios retenus.</p>
<h4>Les couleurs</h4><p>Mêmes seuils que ton signal global (21_Parametres) : vert à partir de 65, rouge sous 40, orange entre les deux. Pour la couverture : vert à partir de 60 %, rouge sous 40 %.</p>
<h4>Les autres colonnes</h4><ul>
<li><b>Couverture</b> : la part des critères effectivement renseignés (0,41 = 41 %). Observatoire demande au moins 60 % pour une note solide.</li>
<li><b>Confiance</b> : faible, moyenne ou forte, selon la couverture et la qualité des preuves. « Faible » : la note peut beaucoup bouger.</li>
<li><b>État du S2</b> : « Évalué provisoirement » tant que la confiance reste faible.</li>
<li><b>Besoins futurs</b>, <b>scénarios</b>, <b>trajectoires actuelles</b> : les hypothèses d'avenir qui ont servi au calcul.</li>
<li><b>Œuvres</b> : les romans d'anticipation qui ont inspiré les scénarios.</li>
<li><b>Fait : …</b> : ce qui a été vérifié dans des sources (N/D = rien de vérifié).</li>
<li><b>Ce qui manque</b> : ce qu'il faut ajouter pour que la note devienne fiable.</li></ul>`],
 [/^app_identifiants$|^app_scores$/i,`<h4>Les trois scores</h4><ul>
<li><b>S1, qualité fondamentale</b> (/100) : la solidité de l'entreprise d'après ses derniers comptes annuels publiés (croissance, marges, rentabilité, dette, free cash-flow…). Il regarde le passé récent.</li>
<li><b>S2, potentiel prospectif</b> (/100, hypothèse) : le potentiel à long terme, d'après des scénarios d'avenir (onglet S2 par horizon). Il regarde le futur.</li>
<li><b>S3, opportunité boursière</b> (/100) : si le moment est intéressant pour acheter, d'après le cours, le RSI et le PER. Il regarde le prix d'aujourd'hui.</li></ul>
<p>En résumé : S1 = est-ce une bonne entreprise ? S2 = a-t-elle de l'avenir ? S3 = est-ce le bon prix maintenant ? Ce sont des repères calculés par Observatoire, pas des conseils.</p>
<h4>Les autres colonnes</h4><ul>
<li><b>Couverture</b> : la part des indicateurs disponibles pour calculer le score (1,000 = tous, 0,600 = 60 %). Sous 1, le score repose sur moins d'informations.</li>
<li><b>S1 indicateurs utilisés</b> : par exemple « 15 sur 17 ».</li>
<li><b>Date S1</b> : la clôture du dernier exercice publié. 31/12/2025 = les comptes de 2025.</li>
<li><b>Date de référence</b> : le jour des derniers cours utilisés pour le S3.</li>
<li><b>Lecture croisée S1/S3</b> : une phrase qui rapproche la qualité et le prix.</li>
<li><b>N/D</b> : non disponible, le score n'a pas pu être calculé. La colonne <b>Ce qui manque</b> dit pourquoi : S1 sans source de comptes (sociétés hors États-Unis), S2 pas encore relié à une société évaluée par Discovery, S3 sans cours importés.</li>
<li><b>ISIN</b>, <b>CIK (SEC)</b>, <b>Identifiant Discovery</b> : les numéros qui relient la ligne aux bonnes données (le CIK n'existe que pour les sociétés suivies par l'autorité boursière américaine).</li>
<li><b>Lien confirmé</b> : à remplir par toi (oui / non) quand le rapprochement est « à confirmer ».</li></ul>
<h4>Trier</h4><p>Choisis un premier critère dans « Trier par », puis deux autres dans « puis par » : les lignes à égalité sur le premier sont départagées par le deuxième, puis le troisième.</p>`],
 [/chaine.valeur/i,`<h4>À quoi sert cet onglet</h4><p>Quand les géants du cloud (les « hyperscalers » : Amazon, Microsoft, Alphabet, Meta, Oracle…) investissent dans des centres de données, cet argent va à leurs <b>fournisseurs</b>. Cet onglet repère qui en profite, et à quel point, en séparant ce qui est prouvé de ce qui est supposé.</p>
<h4>Les maillons de la chaîne</h4><ul>
<li><b>Semi-conducteurs</b> : les puces de calcul (processeurs graphiques GPU, puces sur mesure).</li>
<li><b>Mémoire</b> : la mémoire rapide qui accompagne ces puces.</li>
<li><b>Serveurs, réseau, optique, stockage</b> : les machines, les liaisons entre elles (dont la fibre optique) et les disques.</li>
<li><b>Refroidissement</b> : évacuer la chaleur des machines (air, liquide).</li>
<li><b>Électricité, énergie, construction</b> : alimenter et bâtir les centres de données.</li></ul>
<h4>Les colonnes</h4><ul>
<li><b>Relation documentée ?</b> : un lien publié entre le fournisseur et le client (contrat, communiqué, rapport annuel).</li>
<li><b>Nature de l'exposition</b> : <i>directe</i> = il vend aux hyperscalers ; <i>indirecte</i> = il vend à ceux qui leur vendent ; <i>hypothétique</i> = lien supposé, pas encore prouvé.</li>
<li><b>Part du CA liée au client / IA</b> : la part de ses ventes qui vient de ce client ou de l'IA. Plus elle est forte, plus il profite des investissements, et plus il souffre s'ils ralentissent.</li>
<li><b>Concentration clients</b> : s'il dépend de quelques gros clients. Risqué si l'un d'eux part.</li>
<li><b>Commandes / backlog</b> : les commandes signées pas encore livrées. Elles donnent de la visibilité sur les ventes futures.</li>
<li><b>Capacité industrielle</b> : sa capacité à produire davantage (usines, approvisionnement).</li>
<li><b>Marge / FCF</b> : ce qu'il gagne vraiment sur ces ventes.</li>
<li><b>Risque de substitution / internalisation</b> : un concurrent peut le remplacer, ou le client peut fabriquer lui-même (certains hyperscalers conçoivent déjà leurs propres puces).</li>
<li><b>Sensibilité au cycle capex</b> : à quel point ses ventes baissent si les hyperscalers réduisent leurs investissements.</li></ul>`],
 [/biotech\s+non\s+cot/i,`<h4>Les mots de cet onglet</h4><ul>
<li><b>Non coté</b> : la société n'est pas en bourse. On ne peut pas acheter ses actions, donc il n'y a ni cours ni signal.</li>
<li><b>Levée de fonds</b> : la société reçoit de l'argent d'investisseurs privés en échange d'une part de son capital.</li>
<li><b>Série A, B, C…</b> : les levées successives, de plus en plus grosses à mesure que la société avance.</li>
<li><b>Introduction en bourse</b> (« IPO ») : la société met ses actions en bourse. C'est à partir de là que tu peux en acheter.</li>
<li><b>Rachat</b> (« acquisition ») : un grand groupe achète la société ; elle n'entre alors pas en bourse.</li>
<li><b>Filiale</b> (« spin-out ») : une activité détachée de la société, qui lève son propre argent.</li>
<li><b>Créer l'alerte</b> : ouvre une alerte Google avec la requête prête, pour être prévenue à chaque nouvelle.</li>
<li><b>Score prospectif</b> : le jugement d'une IA sur le potentiel de la société, pas un conseil d'achat.</li></ul>`+AIDE_PHASES]];
function aideOnglet(o){ const a=AIDE_ONGLETS.find(x=>x[0].test(o.nom||"")); return a?`<details class="aide-onglet"><summary>Comprendre cet onglet</summary>${a[1]}</details>`:""; }
function avecCouleurs(o){ return o.colonnes.some((c,i)=>regle(o,i)); }
function valTri(v,nombre){
 v=String(v).trim(); if(v==="") return null;
 const d=v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if(d) return +new Date(+d[3],d[2]-1,d[1]);
 if(nombre) return parseNb(v);
 return v;
}
function chargeTri(o){ const m=stock.lire("classeur-tri-v1")||{}, t=m[cleOnglet(o)]; if(!t) return null;
 const i=o.colonnes.findIndex(c=>c[0]===t.col); return i<0?null:{i,dir:t.dir}; }
function sauveTri(o){ const m=stock.lire("classeur-tri-v1")||{}; if(o.tri) m[cleOnglet(o)]={col:o.colonnes[o.tri.i][0],dir:o.tri.dir}; else delete m[cleOnglet(o)]; stock.ecrire("classeur-tri-v1",m); }
function choisitTri(o,i,dir){ const nombre=(o.colonnes[i]||[])[1]==="nombre";
 o.tri=(i===null||i===undefined)?null:{i,dir:dir||(nombre?-1:1)}; sauveTri(o); }
function trier(rows,o){
 if(!o.tri) return rows; const cles=[o.tri].concat(triMulti(o)?[o.tri2,o.tri3]:[]).filter(t=>t&&o.colonnes[t.i]);
 return rows.slice().sort((a,b)=>{ for(const {i,dir} of cles){ const nombre=o.colonnes[i][1]==="nombre", x=valTri(a[0][i],nombre), y=valTri(b[0][i],nombre);
  if(x===null&&y===null) continue; if(x===null) return 1; if(y===null) return -1;
  const c=(typeof x==="number"&&typeof y==="number")?x-y:String(x).localeCompare(String(y),"fr",{numeric:true,sensitivity:"base"});
  if(c) return c*dir; } return a[1]-b[1]; });
}
/* App téléphone (30/12) : dans l'onglet des scores S1, S2, S3, trier sur trois critères (« puis par »). */
const triMulti=o=>!ORDI&&/^app_identifiants$|^app_scores$/.test(norm(o.nom||""));
function barreTri2(o,cols){ if(!triMulti(o)||!o.tri) return ""; return [2,3].map(k=>{ const t=o["tri"+k];
 return `<div class="tri"><label for="tri${k}">puis par</label><select id="tri${k}"><option value="">—</option>${cols.map((c,i)=>`<option value="${i}"${t&&t.i===i?" selected":""}>${esc(nettoie(c[0]))}</option>`).join("")}</select><button class="bouton fin" id="sens${k}" type="button"${t?"":" disabled"}>${t?(t.dir>0?"↑ croissant":"↓ décroissant"):"↑↓"}</button></div>`; }).join(""); }
function listeSections(o,q){
 let total=0;
 const parts=o.sections.map((s,k)=>{
  const po=s.po||(s.po={id:o.id+"#"+k,nom:o.nom,fichier:o.fichier,cat:o.cat,colonnes:s.colonnes,lignes:s.lignes,regles:null,large:true,toutes:true,tri:null});
  const rows=po.lignes.map((l,r)=>[l,r]).filter(([l])=>!q||l.some(v=>norm(v).includes(norm(q))));
  total+=rows.length; if(!rows.length) return "";
  const cols=po.colonnes, t=titreIdx(po), autres=cols.map((_,i)=>i).filter(i=>i!==t);
  const larg=cols.map((c,i)=>{ const vs=po.lignes.map(l=>l[i]).filter(Boolean); const moy=vs.length?vs.reduce((s,v)=>s+v.length,0)/vs.length:0; return moy>60?' style="min-width:38ch"':""; });
  const fiche=([l,r])=>`<article class="fiche" tabindex="0" role="button" data-s="${k}" data-r="${r}"><h3>${montre(l[t]||"—",q)}</h3><dl>${autres.map(i=>l[i]===""?"":`<dt class="mono${String(l[i]).length>28?" long":""}">${esc(nettoie(cols[i][0]))}</dt><dd class="${String(l[i]).length>28?"long":""}">${cel(po,i,l[i],q)}</dd>`).join("")}</dl></article>`;
  return `<h3 class="sect mono">${esc(s.titre.replace(/^\d\)\s*/,""))}</h3><div class="fiches">${rows.map(fiche).join("")}</div><div class="tableau large"><table><thead><tr>${cols.map((c,i)=>`<th class="${c[1]==="nombre"?"num":""}"${larg[i]}><span class="th2">${esc(nettoie(c[0]).toUpperCase())}</span></th>`).join("")}</tr></thead><tbody>${rows.map(([l,r])=>`<tr data-s="${k}" data-r="${r}" tabindex="0">${cols.map((c,i)=>`<td class="${c[1]==="nombre"?"num":""}"${larg[i]}>${cel(po,i,l[i],q)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
 }).join("");
 const note=o.sections.some(s=>s.colonnes.some(c=>/score prospectif|score qualit/i.test(c[0]))||s.lignes.some(l=>l.some(v=>/score prospectif/i.test(v))))
  ?`<p class="legende mono"><span class="v ok"><i>▲</i>favorable / seuil « fort »</span><span class="v veille"><i>●</i>modéré ou zone à regarder</span><span class="v neutre"><i>▼</i>sous surveillance</span><span class="v panne"><i>▼</i>défavorable</span></p>
   <p class="seuils mono"><b>Score qualité (7 critères)</b> : jugement saisi, sourcé et daté dans l'onglet « Scores prospectifs » du classeur de base (grille sur 100). Ce n'est pas le score S2 de Discovery, affiché à part dans « Scores S1, S2, S3 ». Vert ≥ ${params.proFort} (fort), ambre ${params.proMod} à ${params.proFort-1} (modéré), gris en dessous. <b>Score global</b> : moyenne pondérée prix 40 % · technique 35 % · valorisation 25 %, sans tenir compte de l'action ni du score qualité. Repères, pas des recommandations.</p>`:"";
 $("#compte").textContent=total+(total>1?" lignes":" ligne")+(q?" sur "+o.lignes.length:"");
 $("#liste").innerHTML=parts?note+parts:`<p class="vide">Aucune ligne.</p>`;
 const ouvre=e=>{ const r=e.target.closest("[data-r]"); if(!r) return; const s=o.sections[+r.dataset.s]; if(s&&s.po) detail(s.po,s.po.lignes[+r.dataset.r]); };
 $("#liste").onclick=ouvre; $("#liste").onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ if(e.target.closest("[data-r]")){e.preventDefault();ouvre(e);} } };
}
/* Onglets d'analyse : les lignes renseignées passent devant tant qu'aucun tri n'est choisi. */
const ANALYSES={"04_Analyse_Financiere":"Période","05_Valorisation":"Cours","06_Analyse_Technique":"Cours"};
function repereAnalyse(o){ const nom=ANALYSES[o.nom]; return nom?o.colonnes.findIndex(c=>c[0]===nom):-1; }
function liste(o,q){
 if(o.sections) return listeSections(o,q);
 if(o.tri===undefined) o.tri=chargeTri(o);
 const rows=trier(o.lignes.map((l,k)=>[l,k]).filter(([l])=>!q||l.some(v=>norm(v).includes(norm(q)))),o);
 const rep=repereAnalyse(o), remplie=l=>String(l[rep]??"").trim()!=="";
 if(rep>=0&&!o.tri) rows.sort((a,b)=>(remplie(b[0])?1:0)-(remplie(a[0])?1:0));
 const nbR=rep>=0?rows.filter(([l])=>remplie(l)).length:0;
 $("#compte").textContent=rows.length+(rows.length>1?" lignes":" ligne")+(q?" sur "+o.lignes.length:"")+(rep>=0?", dont "+nbR+(nbR>1?" renseignées":" renseignée"):"");
 const cols=o.colonnes; if(!rows.length){$("#liste").innerHTML=`<p class="vide">Aucune ligne.</p>`;return}
 const aff=colsAffichees(o), t=titreIdx(o), autres=aff.filter(i=>i!==t);
 const cachees=cols.length-aff.length, peutTout=colsEssentielles(o).length<cols.length;
 const fiche=([l,k])=>`<article class="fiche" tabindex="0" role="button" data-r="${k}"><h3>${montre(l[t]||"—",q)}</h3><dl>${autres.map(i=>l[i]===""?"":`<dt class="mono${String(l[i]).length>28?" long":""}">${esc(nettoie(cols[i][0]))}</dt><dd class="${String(l[i]).length>28?"long":""}">${cel(o,i,l[i],q)}${dateNote(o,i,l)}</dd>`).join("")}</dl>${cachees>0?`<p class="plus mono">Toucher pour voir les ${cols.length} champs</p>`:""}</article>`;
 $("#liste").innerHTML=`<div class="barre"><div class="tri"><label for="tri">Trier par</label><select id="tri"><option value="">Ordre du classeur</option>${cols.map((c,i)=>`<option value="${i}"${o.tri&&o.tri.i===i?" selected":""}>${esc(nettoie(c[0]))}</option>`).join("")}</select><button class="bouton fin" id="sens" type="button"${o.tri?"":" disabled"} title="Inverser l'ordre">${o.tri?(o.tri.dir>0?"↑ croissant":"↓ décroissant"):"↑↓"}</button></div>${barreTri2(o,cols)}${cols.length>4?`<button class="bouton fin" id="choisir" type="button">Choisir les colonnes</button>${peutTout||o.toutes?`<button class="bouton fin" id="cols" type="button">${o.toutes?"Colonnes essentielles":"Toutes les colonnes ("+cols.length+")"}</button>`:""}`:""}</div>${aideOnglet(o)}${avecCouleurs(o)?`<p class="legende mono"><span class="v sens"><i>▲▼</i>sens d'une variation</span><span class="v ok"><i>▲</i>favorable / seuil « fort »</span><span class="v veille"><i>●</i>neutre ou zone à regarder</span><span class="v neutre"><i>▼</i>sous surveillance</span><span class="v panne"><i>▼</i>défavorable</span><span class="v panne"><i>⚠</i>erreur de formule</span></p><p class="seuils mono">Seuils ${params.source==="classeur"?"lus dans 21_Parametres de ton classeur":"par défaut (21_Parametres pas encore lu)"} · RSI ≥ ${params.rsiHaut} ou ≤ ${params.rsiBas} · score global ≥ ${params.globOk} favorable, < ${params.globBas} défavorable · score qualité ≥ ${params.proFort} (fort), ${params.proMod}–${params.proFort-1} (modéré) · PER max : ${params.per==null?"non défini":params.per} · cours > MM50 de ${params.mm50} % · repli ${params.repliMod} / ${params.repliFort} %. Repères, pas des recommandations ; ${TACTILE?"touche une valeur colorée pour voir la raison.":"passe la souris sur une valeur colorée pour la raison."}</p>`:""}<div class="fiches">${rows.slice(0,300).map(fiche).join("")}</div>
 <div class="tableau${o.large?" large":" compact"}${o.toutes?" toutes":""}"><table${o.large?"":` style="width:calc(${largeurs(o,aff).reduce((s,w)=>s+w,0)}ch + ${aff.length*16}px)"`}>${o.large?"":`<colgroup>${largeurs(o,aff).map(w=>`<col style="width:calc(${w}ch + 16px)">`).join("")}</colgroup>`}<thead><tr>${aff.map(i=>`<th class="${cols[i][1]==="nombre"?"num":""}" data-i="${i}" title="Trier par ${esc(nettoie(cols[i][0]))}"${o.tri&&o.tri.i===i?` aria-sort="${o.tri.dir>0?"ascending":"descending"}"`:""}><span class="th2">${esc(nettoie(cols[i][0]).toUpperCase())}${o.tri&&o.tri.i===i?`<em class="fl">${o.tri.dir>0?"↑":"↓"}</em>`:""}</span></th>`).join("")}</tr></thead>
 <tbody>${rows.slice(0,500).map(([l,k])=>`<tr data-r="${k}" tabindex="0">${aff.map(i=>`<td class="${cols[i][1]==="nombre"?"num":""}" title="${esc(l[i])}">${cel(o,i,l[i],q)}${dateNote(o,i,l)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 ${cachees>0?`<p class="vide">${cachees} autres colonnes sont visibles en cliquant sur une ligne.</p>`:""}
 ${rows.length>300?`<p class="vide">Les 300 premières lignes sont affichées en fiches ; utilise le filtre pour affiner.</p>`:""}`;
 const bc=$("#cols"); if(bc) bc.onclick=()=>{ o.toutes=!o.toutes; const ids=new Set(stock.lire("classeur-toutes-v1")||[]); if(o.toutes) ids.add(o.id); else ids.delete(o.id); stock.ecrire("classeur-toutes-v1",[...ids]); liste(o,q); };
 const bch=$("#choisir"); if(bch) bch.onclick=()=>panneauColonnes(o);
 $("#tri").onchange=e=>{ choisitTri(o,e.target.value===""?null:+e.target.value); liste(o,q); };
 $("#sens").onclick=()=>{ if(o.tri){ o.tri.dir*=-1; sauveTri(o); liste(o,q); } };
 [2,3].forEach(k=>{ const se=$("#tri"+k), bt=$("#sens"+k); if(se) se.onchange=e=>{ const i=e.target.value===""?null:+e.target.value; o["tri"+k]=i===null?null:{i,dir:o.colonnes[i][1]==="nombre"?-1:1}; liste(o,q); };
  if(bt) bt.onclick=()=>{ const t=o["tri"+k]; if(t){ t.dir*=-1; liste(o,q); } }; });
 const ouvre=e=>{ const th=e.target.closest("th[data-i]");
  if(th){ const i=+th.dataset.i; if(o.tri&&o.tri.i===i){ if(o.tri.dir===(o.colonnes[i][1]==="nombre"?-1:1)) o.tri.dir*=-1, sauveTri(o); else choisitTri(o,null); } else choisitTri(o,i); liste(o,q); return; }
  const r=e.target.closest("[data-r]"); if(r) detail(o,o.lignes[+r.dataset.r]); };
 $("#liste").onclick=ouvre; $("#liste").onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ if(e.target.closest("[data-r]")){e.preventDefault();ouvre(e);} } };
}
function panneauColonnes(o){
 const z=$("#choix"); if(z.innerHTML){ z.innerHTML=""; return; }
 const filtre=()=>(($("#f")||{}).value||"").trim();
 const actif=new Set(colsEssentielles(o));
 const ordre=[...colsEssentielles(o),...o.colonnes.map((_,i)=>i).filter(i=>!actif.has(i))];
 const quitteToutes=()=>{ o.toutes=false; stock.ecrire("classeur-toutes-v1",(stock.lire("classeur-toutes-v1")||[]).filter(x=>x!==o.id)); };
 const sauve=()=>{ const noms=ordre.filter(i=>actif.has(i)).map(i=>o.colonnes[i][0]); if(!noms.length) return;
  const m=stock.lire("classeur-cols-v2")||{}; m[cleOnglet(o)]=noms; stock.ecrire("classeur-cols-v2",m); o.affich=null; quitteToutes(); liste(o,filtre()); };
 const dessine=()=>{
  z.innerHTML=`<div class="carte choix"><h2>Colonnes · ${esc(nomAff(o.nom))}</h2><p class="intro">Coche les colonnes à afficher et change leur ordre avec ↑ ↓ : l'ordre du tableau suit cette liste. Les autres restent dans la fiche d'une ligne.</p>
   <div class="cases">${ordre.map((i,pos)=>`<div class="case" data-i="${i}"><label><input type="checkbox"${actif.has(i)?" checked":""}><span>${esc(nettoie(o.colonnes[i][0]))}</span></label><span class="mv"><button type="button" data-m="-1" aria-label="Monter"${pos===0?" disabled":""}>↑</button><button type="button" data-m="1" aria-label="Descendre"${pos===ordre.length-1?" disabled":""}>↓</button></span></div>`).join("")}</div>
   <div class="ajout"><button class="bouton fin" id="retablir" type="button">Rétablir par défaut</button><button class="bouton plein fin" id="ok" type="button">Fermer</button></div></div>`;
  z.querySelectorAll(".case").forEach(r=>{ const i=+r.dataset.i;
   r.querySelector("input").onchange=e=>{ if(e.target.checked) actif.add(i); else { if(actif.size<=1){ e.target.checked=true; return; } actif.delete(i); } sauve(); };
   r.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{ const k=ordre.indexOf(i), d=+b.dataset.m, n=k+d; if(n<0||n>=ordre.length) return; [ordre[k],ordre[n]]=[ordre[n],ordre[k]]; sauve(); dessine(); }); });
  $("#retablir").onclick=()=>{ const m=stock.lire("classeur-cols-v2")||{}; delete m[cleOnglet(o)]; stock.ecrire("classeur-cols-v2",m); o.affich=null; quitteToutes(); z.innerHTML=""; liste(o,filtre()); panneauColonnes(o); };
  $("#ok").onclick=()=>{ z.innerHTML=""; };
 };
 dessine();
}
function detail(o,l){
 const t=titreIdx(o), v=document.createElement("div"); v.className="voile"; v.style.setProperty("--c",couleurDe(o.cat));
 v.innerHTML=`<div class="feuille" role="dialog" aria-modal="true" aria-label="Détail"><div class="feuille-tete"><h2>${esc(l[t]||"—")}</h2><button class="bouton fin" id="fermer" type="button">Fermer</button></div>
  <dl>${o.colonnes.map((c,i)=>l[i]===""?"":`${titreGroupe(o,i,l)}<dt class="mono">${esc(nettoie(c[0]))}</dt><dd>${cel(o,i,l[i],"")}${dateNote(o,i,l)}</dd>`).join("")}</dl></div>`;
 const ferme=()=>{v.remove();document.removeEventListener("keydown",clav)};
 const clav=e=>{if(e.key==="Escape")ferme()};
 v.addEventListener("click",e=>{if(e.target===v)ferme()});
 document.addEventListener("keydown",clav);
 document.body.appendChild(v); v.querySelector("#fermer").onclick=ferme; v.querySelector("#fermer").focus();
}
function formulaire(o){ /* uniquement sur l'exemple : la lecture en direct est en lecture seule */
 const z=$("#formulaire");
 z.innerHTML=`<form class="carte" id="fm"><h2>Nouvelle ligne (exemple)</h2>${o.colonnes.map((c,i)=>`<div><label class="mono" for="c${i}">${esc(c[0])}</label><input id="c${i}" type="text"></div>`).join("")}
  <div class="ajout"><button class="bouton plein" type="submit">Enregistrer</button><button class="bouton fin" type="button" id="annule">Annuler</button></div></form>`;
 $("#annule").onclick=()=>{z.innerHTML=""};
 $("#fm").onsubmit=e=>{e.preventDefault(); const l=o.colonnes.map((c,i)=>$("#c"+i).value); if(l.every(v=>v==="")) return; o.lignes.push(l); onglet(o.id);};
}

/* ===== Installation comme app (si la fenêtre le permet) ===== */
let evInstall=null;
addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); evInstall=e; montreInstall(); });
addEventListener("appinstalled",()=>{ evInstall=null; montreInstall(); });
function montreInstall(){
 const el=$("#install"); if(!el) return;
 if(!evInstall){ el.innerHTML=""; return; }
 el.innerHTML=`<button class="bouton plein fin" id="inst" type="button">Installer l'app</button>`;
 $("#inst").onclick=async()=>{ try{ evInstall.prompt(); await evInstall.userChoice; }catch(e){} evInstall=null; montreInstall(); };
}

const bt=(id,ic)=>{ $(id).innerHTML=icone(ic); };
bt("#b-chercher","loupe"); bt("#b-maj","refresh");
$("#titre").onclick=()=>{ if(location.hash) location.hash=""; else rendu(); };
$("#b-maj").onclick=()=>{ if(mcp) chargerStructure(); };
$("#b-edit").onclick=()=>{ edition=!edition; if(!edition&&mode==="direct") prechauffe(); rendu(); };
$("#b-chercher").onclick=()=>{ const go=()=>{ const q=$("#q"); if(q){ q.scrollIntoView({block:"center"}); q.focus(); } }; if(location.hash){ location.hash=""; setTimeout(go,80); } else go(); };
$("#fils").onclick=e=>{ const b=e.target.closest("[data-cat]"); if(!b) return; const c=b.dataset.cat;
 if(edition){ masques.c=masques.c.includes(c)?masques.c.filter(x=>x!==c):[...masques.c,c]; saveMasques(); rendu(); }
 else location.hash="c-"+slug(c); };
addEventListener("hashchange",rendu);
/* App téléphone (30/12) : pas de survol au doigt ; toucher une valeur colorée affiche sa raison (le texte de son title) dans un bandeau. */
document.addEventListener("click",e=>{ if(!TACTILE) return; const v=e.target.closest&&e.target.closest("#app .v[title], #app .jau[title]"); if(!v) return;
 let b=document.getElementById("raison-bulle"); if(!b){ b=document.createElement("div"); b.id="raison-bulle"; b.setAttribute("role","status"); document.body.appendChild(b); }
 b.textContent=v.getAttribute("title"); b.hidden=false; clearTimeout(b._t); b._t=setTimeout(()=>{b.hidden=true},4500); });
ongs=exemple(); montreInstall(); demarrer();
if("serviceWorker" in navigator){
 /* Quand une nouvelle version prend la main, la page se recharge une fois : plus besoin de fermer et rouvrir l'app. */
 let dejaPilote=!!navigator.serviceWorker.controller, recharge=false;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{ if(dejaPilote&&!recharge){ recharge=true; location.reload(); } dejaPilote=true; });
 addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).catch(()=>{}));
}
