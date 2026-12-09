// LC-01 local visual rendering. Pure formatting of already authorised
// projections and confirmed receipts. No world access, rolls or writes.
// The nine labeled motifs are restrained visual categories, not the
// unrecovered approved stage-artwork collection.
const text=x=>typeof x==='number'||typeof x==='string'||typeof x==='boolean'?String(x):'';
const esc=x=>text(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const motifs={
 martial:'M12 3V21M7 8L12 3L17 8M6 15L12 21L18 15M5 12H19',
 arcane:'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2M12 5A7 7 0 1 0 12 19A7 7 0 1 0 12 5',
 runic:'M3 3H21V21H3ZM7 17V7L17 17V7M7 12H17',
 soul:'M12 2C5 8 4 13 12 22C20 13 19 8 12 2ZM12 7V17',
 dimensional:'M12 2L22 8V16L12 22L2 16V8ZM2 8L12 14L22 8M12 14V22',
 transmutation:'M6 3C21 8 3 16 18 21M18 3C3 8 21 16 6 21M8 7H16M8 17H16',
 covenant:'M8 3A8 8 0 1 0 8 19A8 8 0 1 0 8 3M16 5A8 8 0 1 0 16 21A8 8 0 1 0 16 5',
 mysticism:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9ZM12 7V17',
 godhood:'M12 2L21 7V17L12 22L3 17V7ZM12 6L17 12L12 18L7 12Z'
};
const pathFor={
 'martial-techniques':'martial',cultivation:'martial','arcane-spells':'arcane','arcane-principles':'arcane',arcaneCultivation:'arcane','spell-application':'arcane','runic-patterns':'runic',runicCultivation:'runic',soulCultivation:'soul',divinity:'godhood',patronage:'godhood'
};
const families={'combat-position':'military','combat-actions':'military','combat-defence':'military','combat-movement':'military','local-journey':'travel','administrative-orders':'noble',academy:'academy','academic-register':'academy',arena:'academy','arena-ranking':'academy','arena-update':'academy',military:'military','military-update':'military','combat-strike':'military','combat-exchange':'military','incoming-combat':'military','combat-area':'military',domain:'noble',treasury:'noble',politics:'noble','civic-update':'noble',religion:'temple',divinity:'temple',artifacts:'artisan',commissions:'artisan','inventory-change':'artisan',career:'artisan',skills:'artisan',exploration:'travel','realm-atlas':'travel','rift-atlas':'travel','natural-routes':'travel',party:'travel'};
// The fallback renderer consumes the same known lineage as native chat.
// It names actual edges, not a guessed relationship or inferred heir.
function renderLineage(lineage){
 if(!lineage?.edges?.length)return '';
 const nodes=new Map(lineage.nodes.map(n=>[n.id,n]));
 const links=lineage.edges.filter(e=>nodes.has(e.from)&&nodes.has(e.to)).map(e=>'<li><strong>'+esc(nodes.get(e.from).name)+'</strong><span>'+esc(e.kind==='parent'?'Parent of':e.kind+' of')+'</span><strong>'+esc(nodes.get(e.to).name)+'</strong></li>');
 return links.length?'<ul class="lineage" aria-label="Disclosed family relationships">'+links.join('')+'</ul>':'';
}
function renderRows(rows){return (rows??[]).filter(x=>text(x.value)!=='').map(x=>'<dt>'+esc(x.label)+'</dt><dd>'+esc(x.value)+(x.unit?' <small>'+esc(x.unit)+'</small>':'')+'</dd>').join('');}
function renderRecord(p){
 const native=pathFor[p.kind]??(Object.hasOwn(motifs,p.kind)?p.kind:null);
 const family=Object.hasOwn(families,p.kind)?families[p.kind]:native==='mysticism'||native==='godhood'?'temple':native==='runic'||native==='transmutation'?'artisan':native?'academy':'ordinary';
 const motif=native?'<svg class="motif" viewBox="0 0 24 24" aria-hidden="true"><path d="'+motifs[native]+'"/></svg>':'';
 const rows=renderRows(p.rows);
 const sections=(p.sections??[]).filter(x=>x.rows?.length).map(x=>'<details class="record-detail"><summary>'+esc(x.title)+'</summary><dl>'+renderRows(x.rows)+'</dl></details>').join('');
 const meters=(p.meters??[]).filter(x=>Number.isFinite(x.current)&&Number.isFinite(x.maximum)&&x.maximum>0).map(x=>'<div class="measure"><div><span>'+esc(x.label)+'</span><span>'+esc(x.current)+' / '+esc(x.maximum)+(x.unit?' '+esc(x.unit):'')+'</span></div><meter min="0" max="'+x.maximum+'" value="'+Math.max(0,Math.min(x.maximum,x.current))+'"></meter></div>').join('');
 // Ordinary spoken lines belong to narration, not a stat box. Only the
 // exact authorised reply is shown, without synthesising extra speech.
 if(p.kind==='dialogue')return p.dialogue?.reply?'<blockquote class="speech">'+esc(p.dialogue.reply)+'</blockquote>':'';
 const lineage=renderLineage(p.lineage);
 if(!rows&&!meters&&!lineage&&!sections&&p.tone!=='warning')return '';
 return '<section class="record '+family+(p.tone==='warning'?' warning':'')+'" data-kind="'+esc(p.kind)+'"><h2>'+motif+esc(p.title)+'</h2>'+(rows?'<dl>'+rows+'</dl>':'')+meters+lineage+sections+'</section>';
}
const css=`
:root{color-scheme:dark;background:#121120;color:#e8e2ec;font-family:system-ui,sans-serif}body{margin:0}main{max-width:46rem;margin:auto;padding:1.1rem}header{color:#cfb982;border-bottom:1px solid #8e7950;padding:.4rem 0 .9rem;letter-spacing:.16em;font-size:.78rem}header span{display:block;color:#b9b2c5;letter-spacing:0;margin-top:.4rem}.record{--accent:#c7ad77;background:#1a172b;border:1px solid #766446;border-radius:.65rem;margin:1rem 0;padding:1rem;overflow-wrap:anywhere}.record h2{display:flex;align-items:center;gap:.7rem;margin:0 0 .8rem;padding-bottom:.65rem;border-bottom:1px solid #68583f;color:var(--accent);font:600 1.18rem Georgia,serif}.academy{--accent:#c4b2ef}.military{--accent:#e0ad94;border-color:#946654}.noble{--accent:#e5c88d}.temple{--accent:#eee2bc}.artisan{--accent:#d3c09d}.travel{--accent:#b8c5ac}.warning h2{color:#efbbab}.motif{width:1.6rem;height:1.6rem;flex:none;fill:none;stroke:currentColor;stroke-width:1.2;stroke-linejoin:round}.record dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.55rem 1rem;margin:0}.record dt{color:#bdb5cc}.record dd{margin:0;text-align:right;font-variant-numeric:tabular-nums}.record small{color:#bdb5cc}.measure{margin-top:.85rem}.measure div{display:flex;justify-content:space-between;gap:.6rem;font-size:.85rem}.measure meter{width:100%;height:.7rem;accent-color:var(--accent)}.lineage{list-style:none;padding:0;margin:.8rem 0 0}.lineage li{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.5rem;border-top:1px solid #68583f;padding:.6rem 0}.lineage span{font-size:.77rem;color:#c7ad77;text-align:center}.lineage strong:last-child{text-align:right}.record-detail{border-top:1px solid #68583f;padding:.6rem 0;margin:.65rem 0 0}.record-detail dl{margin-top:.6rem}.speech{border-left:2px solid #9a855b;padding:.4rem 1rem;margin:1rem 0;color:#ede4d3;white-space:pre-wrap;overflow-wrap:anywhere}.notice{color:#d7b3a7}.meta{font-size:.82rem;color:#bdb5cc}.catalogue{font-size:.86rem;color:#c7becf}details{margin:1rem 0}summary{cursor:pointer;color:#d8c391}li{padding:.2rem 0}@media(max-width:380px){main{padding:.75rem}.record{padding:.8rem}.record dl{gap:.55rem}.record h2{font-size:1.05rem}}
`;
function duration(seconds){return [Math.floor(seconds/86400)?Math.floor(seconds/86400)+'d':null,Math.floor(seconds%86400/3600)?Math.floor(seconds%86400/3600)+'h':null,Math.floor(seconds%3600/60)?Math.floor(seconds%3600/60)+'m':null,seconds%60?seconds%60+'s':null].filter(Boolean).join(' ')||'0s';}
function renderActivity(a,steps){
 const rows=[{label:'Actions completed',value:a.completed+' / '+a.requested},{label:'World time elapsed',value:duration(a.elapsed)},...(a.remaining!==undefined?[{label:'Authorised time remaining',value:duration(a.remaining)}]:[]),{label:'Stopped',value:a.stop.replaceAll('-',' ')}];
 if(a.totals&&steps.length===a.completed){rows.push({label:'Successful actions',value:a.totals.successful});if(a.totals.failed)rows.push({label:'Failed actions',value:a.totals.failed});}
 const totals=steps.length===a.completed&&a.totals?.rows.length?renderRecord({kind:'activity-totals',title:'Recorded activity changes',rows:a.totals.rows}):'';
 const details=steps.map(x=>'<div data-receipt-revision="'+esc(x.receiptRevision)+'">'+x.action.windows.map(renderRecord).join('')+'</div>').join('');
 return renderRecord({kind:'activity',title:'Activity record',rows})+totals+(details?'<details><summary>Action records</summary>'+details+'</details>':'');
}
// The caller can suppress a previously presented receipt by revision;
// this is presentation only. Reconciliation still returns the full JSON.
export function renderGameplay(result,{afterReceiptRevision=-1}={}){
 const committed=result?.status==='committed'&&result.current&&result.action;
 const current=committed?result.current:result?.status?.windows?result:null;
 if(!current&&!['rejected','unconfirmed'].includes(result?.status))throw Error('unsupported gameplay presentation');
 const already=committed&&Number.isSafeInteger(afterReceiptRevision)&&afterReceiptRevision>=result.receiptRevision;
 const pending=committed?result.activity?.actions.filter(x=>x.receiptRevision>afterReceiptRevision):null;
 const action=pending?.length?renderActivity(result.activity,pending):committed&&!result.activity&&!already?'<div data-receipt-revision="'+esc(result.receiptRevision)+'">'+result.action.windows.map(renderRecord).join('')+'</div>':'';
 const selected=current?.status?.windows??[];
 const available=current?.status?.available??[];
 const choices=current?.options??[];
 const body=current?action+selected.map(renderRecord).join('')+(!committed&&available.length?'<details class="catalogue"><summary>Available records</summary><ul>'+available.map(x=>'<li>'+esc(x.title)+'</li>').join('')+'</ul></details>':'')+(!committed&&choices.length?'<details class="catalogue"><summary>Local opportunities</summary><ul>'+choices.map(x=>'<li>'+esc(x.name??x.intent)+(x.expenditure?.length?x.expenditure.map(v=>v.amount+' '+v.resource+(v.owner!=='actor'?' ('+v.owner+')':'')):[x.dpCost>0?x.dpCost+' DP':null,x.deuCost>0?x.deuCost+' DEU':null,x.manaCost>0?x.manaCost+' mana':null]).filter(Boolean).map(v=>' · '+esc(v)).join('')+'</li>').join('')+'</ul></details>':''):'<p class="notice">'+(result.status==='unconfirmed'?'Outcome unconfirmed. Retain the original request and reconcile.':'Action rejected: '+esc(result.reason))+'</p>';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Elyndra · Field record</title><style>'+css+'</style></head><body><main><header>ELYNDRA · FIELD RECORD'+(current?'<span>'+esc(current.location)+' · Revision '+esc(current.revision)+'</span>':'')+'</header>'+body+'</main></body></html>';
}
