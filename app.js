/* ══════════════════════════════════════════════════════════════════
   منصة القصبي — اختبارات صلاحية التربة (السريعة)
   التدرج D6913 · أتربيرج D4318 · البروكتور D1557/D698 · التصنيف D2487/M145
   كود عينة واحد يربط التبويبات
   ══════════════════════════════════════════════════════════════════ */

const SIEVES=[
  {mm:75,   label:'3"'},
  {mm:63,   label:'2½"'},
  {mm:50,   label:'2"'},
  {mm:37.5, label:'1½"'},
  {mm:25,   label:'1"'},
  {mm:19,   label:'¾"'},
  {mm:9.5,  label:'⅜"'},
  {mm:4.75, label:'No.4'},
  {mm:2,    label:'No.10'},
  {mm:0.425,label:'No.40'},
  {mm:0.15, label:'No.100'},
  {mm:0.075,label:'No.200'}
];
const SEP_OPTIONS=[75,50,37.5,25,19,9.5,4.75];
const LS_KEY='qsoil_samples_v1';
const LS_CUR='qsoil_current_v1';

const $=id=>document.getElementById(id);
function num(v){
  if(v===null||v===undefined) return NaN;
  const s=String(v).trim().replace(/,/g,'.');
  if(!s) return NaN;
  const n=parseFloat(s);
  return isFinite(n)?n:NaN;
}
const fmt=(n,d=2)=>isNaN(n)||!isFinite(n)?'—':n.toFixed(d);
const pct=n=>isNaN(n)||!isFinite(n)?'—':n.toFixed(1);

/* ── الحالة ── */
function blankSample(){
  return {
    code:'', updatedAt:null,
    meta:{project:'',client:'',site:'',date:'',desc:''},
    grad:{mode:'single',mass:'',entry:'partial',sep1:19,coarseMass:'',fineMass:'',wash:'',m:{}},
    att:{pts:[{n:'',w:''},{n:'',w:''},{n:'',w:''}],pl1:'',pl2:'',np:false},
    proc:{method:'1557A',vol:'2124',empty:'',gs:'',pc:'',gm:'',wc:'',pts:[
      {m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''},
      {m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''}]}
  };
}
let S=blankSample();
let THEME=localStorage.getItem('qsoil_theme')||'light';
let CALC={grad:null,att:null,proc:null,cls:null};

/* ═══════════════ الثيم والتبويبات ═══════════════ */
function applyTheme(){
  document.body.className='theme-'+(THEME==='light'?'light':THEME);
  const names={light:'نهاري',night:'ليلي',sand:'رملي'};
  $('btnTheme').textContent=names[THEME]||names.light;
  localStorage.setItem('qsoil_theme',THEME);
}
function cycleTheme(){
  THEME = THEME==='light'?'night':THEME==='night'?'sand':'light';
  applyTheme();
  if(CALC.grad) drawGradChart(CALC.grad);
  if(CALC.att) drawLLChart(CALC.att);
  if(CALC.proc) drawProcChart(CALC.proc);
}
function showTab(t){
  S.tab=t;
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));
  const el=$('tab-'+t); if(el) el.classList.add('active');
  if(t==='class') renderClass();
  window.scrollTo({top:0,behavior:'smooth'});
}

/* ═══════════════ بيانات العينة ═══════════════ */
function onMeta(){
  S.meta={project:$('fProject').value,client:$('fClient').value,site:$('fSite').value,
          date:$('fDate').value,desc:$('fDesc').value};
  if(S.code) $('saveState').textContent='غير محفوظة';
}
function fillMeta(){
  $('fCode').value=S.code||'';
  $('fProject').value=S.meta.project||'';
  $('fClient').value=S.meta.client||'';
  $('fSite').value=S.meta.site||'';
  $('fDate').value=S.meta.date||'';
  $('fDesc').value=S.meta.desc||'';
}
function onCodeChange(){
  const code=$('fCode').value.trim();
  const all=loadAll();
  if(code && all[code]){
    S=JSON.parse(JSON.stringify(all[code]));
    S.code=code;
    hydrateAll();
    $('saveState').textContent='محفوظة';
  } else {
    S.code=code;
    $('saveState').textContent=code?'غير محفوظة':'—';
    refreshSummary();
  }
}

/* ═══════════════ تخزين العينات ═══════════════ */
function loadAll(){
  try{ return JSON.parse(localStorage.getItem(LS_KEY)||'{}'); }catch(e){ return {}; }
}
function saveAll(obj){ localStorage.setItem(LS_KEY,JSON.stringify(obj)); }
function saveSample(silent){
  const code=$('fCode').value.trim();
  if(!code){ if(!silent) alert('اكتب كود العينة الأول'); return; }
  S.code=code; onMeta();
  S.updatedAt=new Date().toISOString();
  const all=loadAll(); all[code]=JSON.parse(JSON.stringify(S)); saveAll(all);
  localStorage.setItem(LS_CUR,JSON.stringify(S));
  $('saveState').textContent='محفوظة ✓';
  refreshSampleList();
  refreshSummary();
  if(!silent) flash('اتحفظت العينة '+code);
}
function newSample(){
  if(!confirm('عينة جديدة؟ البيانات الحالية هتتصفر (المحفوظة مش بتتأثر).')) return;
  S=blankSample(); fillMeta(); hydrateAll();
  $('saveState').textContent='—';
  $('selSamples').value='';
}
function openSample(code){
  if(!code) return;
  const all=loadAll(); if(!all[code]) return;
  S=JSON.parse(JSON.stringify(all[code])); S.code=code;
  hydrateAll(); $('saveState').textContent='محفوظة';
}
function deleteSample(code){
  if(!confirm('حذف العينة '+code+'؟')) return;
  const all=loadAll(); delete all[code]; saveAll(all);
  if(S.code===code){ S=blankSample(); fillMeta(); hydrateAll(); }
  refreshSampleList(); refreshSummary();
}
function copySample(code){
  const all=loadAll(); if(!all[code]) return;
  const copy=JSON.parse(JSON.stringify(all[code]));
  const nc=(code||'S')+'-C';
  copy.code=nc; all[nc]=copy; saveAll(all); refreshSampleList(); openSample(nc);
}
function refreshSampleList(){
  const all=loadAll();
  const codes=Object.keys(all).sort((a,b)=>(b.updatedAt||'').localeCompare(a.updatedAt||''));
  const sel=$('selSamples');
  sel.innerHTML='<option value="">— عينة محفوظة ('+codes.length+') —</option>'+
    codes.map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
  sel.value=S.code&&all[S.code]?S.code:'';
  const tb=$('logTable').querySelector('tbody');
  const cards=$('logCards');
  if(!codes.length){
    tb.innerHTML='<tr><td colspan="10" class="empty">مفيش عينات محفوظة — احفظ أول عينة بالكود</td></tr>';
    if(cards) cards.innerHTML='<div class="empty">مفيش عينات محفوظة</div>';
    return;
  }
  const data=codes.map(c=>{
    const s=all[c];
    const g=calcGradOf(s.grad), a=calcAttOf(s.att), p=calcProcOf(s.proc), cl=classifyOf(g,a);
    return {c,s,g,a,p,cl};
  });
  tb.innerHTML=data.map(d=>{
    const {c,s,g,a,p,cl}=d;
    return '<tr class="'+(c===S.code?'sel':'')+'">'+
      '<td class="code" onclick="openSample(\''+esc(c)+'\')">'+esc(c)+'</td>'+
      '<td>'+(s.meta.date||'—')+'</td>'+
      '<td>'+(esc(s.meta.desc)||'—')+'</td>'+
      '<td>'+(g?pct(g.fines):'—')+'</td>'+
      '<td>'+(a&&!isNaN(a.ll)?fmt(a.ll,1):'—')+'</td>'+
      '<td>'+(a&&!isNaN(a.pi)?fmt(a.pi,1):'—')+'</td>'+
      '<td>'+(cl&&cl.uscs?cl.uscs.symbol:'—')+'</td>'+
      '<td>'+(p&&p.peak?fmt(p.peak.y,3):'—')+'</td>'+
      '<td>'+(p&&p.peak?fmt(p.peak.x,1):'—')+'</td>'+
      '<td><button class="btn sm" onclick="openSample(\''+esc(c)+'\')">فتح</button> '+
          '<button class="btn sm" onclick="copySample(\''+esc(c)+'\')">نسخة</button> '+
          '<button class="btn sm" onclick="deleteSample(\''+esc(c)+'\')">حذف</button></td></tr>';
  }).join('');
  if(cards) cards.innerHTML=data.map(d=>{
    const {c,s,g,a,p,cl}=d;
    return '<div class="logcard'+(c===S.code?' sel':'')+'">'+
      '<div class="lc-top"><span class="lc-code">'+esc(c)+'</span><span class="lc-date">'+(s.meta.date||'—')+'</span></div>'+
      '<div class="lc-desc">'+(esc(s.meta.desc)||'—')+'</div>'+
      '<div class="lc-vals">'+
        '<span>ناعم <b>'+(g?pct(g.fines):'—')+'%</b></span>'+
        '<span>LL <b>'+(a&&!isNaN(a.ll)?fmt(a.ll,1):'—')+'</b></span>'+
        '<span>PI <b>'+(a&&!isNaN(a.pi)?fmt(a.pi,1):'—')+'</b></span>'+
        '<span>التصنيف <b>'+(cl&&cl.uscs?cl.uscs.symbol:'—')+'</b></span>'+
        '<span>MDD <b>'+(p&&p.peak?fmt(p.peak.y,3):'—')+'</b></span>'+
        '<span>OMC <b>'+(p&&p.peak?fmt(p.peak.x,1):'—')+'%</b></span>'+
      '</div>'+
      '<div class="lc-btns"><button class="btn sm" onclick="openSample(\''+esc(c)+'\')">فتح</button>'+
        '<button class="btn sm" onclick="copySample(\''+esc(c)+'\')">نسخة</button>'+
        '<button class="btn sm" onclick="deleteSample(\''+esc(c)+'\')">حذف</button></div></div>';
  }).join('');
}
function esc(s){ return String(s===undefined||s===null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function flash(msg){
  const d=document.createElement('div');
  d.textContent=msg;
  d.style.cssText='position:fixed;bottom:18px;right:18px;background:#1f8a5f;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;z-index:99;box-shadow:0 4px 14px rgba(0,0,0,.25)';
  document.body.appendChild(d); setTimeout(()=>d.remove(),2200);
}

/* ══════════════════════════════════════════════════════════════════
   1) التدرج — ASTM D6913
   ══════════════════════════════════════════════════════════════════ */
function interpolateDn(rows,target){
  const s=rows.filter(r=>!isNaN(r.pass)&&r.pass>=0&&r.pass<=100&&r.mm>0).sort((a,b)=>a.mm-b.mm);
  for(let i=0;i<s.length-1;i++){
    const p1=s[i].pass,d1=s[i].mm,p2=s[i+1].pass,d2=s[i+1].mm;
    if(p1<=target&&p2>=target&&p2!==p1){
      const logD=Math.log10(d1)+(target-p1)/(p2-p1)*(Math.log10(d2)-Math.log10(d1));
      return Math.pow(10,logD);
    }
  }
  return NaN;
}
function calcGradOf(g){
  if(!g) return null;
  const total=num(g.mass);
  if(isNaN(total)||total<=0) return null;
  const rows=[]; let cumC=0,cumF=0;
  if(g.mode==='double'){
    const sep=+g.sep1||19;
    const Mc=num(g.coarseMass);
    const Mf=isNaN(num(g.fineMass))?(isNaN(Mc)?NaN:total-Mc):num(g.fineMass);
    if(isNaN(Mf)||Mf<=0) return null;
    SIEVES.forEach(s=>{
      if(s.mm>=sep){
        const r=num((g.mc||{})[s.mm]); const ret=isNaN(r)?0:r;
        cumC+=ret;
        rows.push({label:s.label,mm:s.mm,ret:isNaN(r)?NaN:r,cum:cumC,pass:Math.max(0,Math.min(100,(1-cumC/total)*100)),sep:s.mm===sep});
      } else {
        const r=num((g.mf||{})[s.mm]); const ret=isNaN(r)?0:r;
        cumF+=ret;
        const passFine=Math.max(0,Math.min(100,(1-cumF/Mf)*100));
        rows.push({label:s.label,mm:s.mm,ret:isNaN(r)?NaN:r,cum:cumF,pass:Math.max(0,Math.min(100,passFine*Mf/total)),fine:true});
      }
    });
    const finesG=Mf-cumF;
    rows.panMass=finesG; rows.sum=cumC+cumF+finesG;
  } else {
    let prev=0;
    SIEVES.forEach(s=>{
      const raw=num(g.m[s.mm]);
      let ret=NaN;
      if(!isNaN(raw)) ret=(g.entry==='cum')?Math.max(0,raw-prev):raw;
      if(g.entry==='cum'&&!isNaN(raw)) prev=raw;
      cumC+=isNaN(ret)?0:ret;
      rows.push({label:s.label,mm:s.mm,ret:ret,cum:cumC,pass:Math.max(0,Math.min(100,(1-cumC/total)*100))});
    });
    rows.panMass=total-cumC; rows.sum=cumC+(total-cumC);
  }
  const passAt=mm=>{ const r=rows.find(x=>x.mm===mm); return r?r.pass:NaN; };
  const p4=passAt(4.75), p200=passAt(0.075), p19=passAt(19);
  const res={
    total, rows, mode:g.mode,
    p4, p200, p19,
    gravel:isNaN(p4)?NaN:Math.max(0,100-p4),
    sand:(isNaN(p4)||isNaN(p200))?NaN:Math.max(0,p4-p200),
    fines:p200,
    D10:interpolateDn(rows,10), D30:interpolateDn(rows,30), D60:interpolateDn(rows,60),
    panMass:rows.panMass, sum:rows.sum,
    diff:rows.sum-total
  };
  res.Cu=(!isNaN(res.D10)&&res.D10>0)?res.D60/res.D10:NaN;
  res.Cc=(!isNaN(res.D10)&&res.D10>0&&!isNaN(res.D30)&&!isNaN(res.D60)&&res.D60>0)?(res.D30*res.D30)/(res.D60*res.D10):NaN;
  return res;
}

function renderSieveTable(){
  const g=S.grad;
  const tbl=$('sieveTable');
  const double=g.mode==='double';
  const sep=+g.sep1||19;
  let head='<tr><th style="width:20%">المنخل</th><th>المقاس (mm)</th>';
  head+= double?'<th>محجوز الخشن (g)</th><th>محجوز الناعم (g)</th>':'<th>المحجوز (g)</th>';
  head+='<th class="calc">التراكمي (g)</th><th class="calc">% المار</th></tr>';
  tbl.querySelector('thead').innerHTML=head;
  const res=CALC.grad;
  const tb=tbl.querySelector('tbody');
  tb.innerHTML=SIEVES.map(s=>{
    const row=res?res.rows.find(r=>r.mm===s.mm):null;
    const isSep=double&&s.mm===sep;
    let inputs;
    if(double){
      if(s.mm>=sep){
        const v=(g.mc||{})[s.mm]===undefined?'':(g.mc||{})[s.mm];
        inputs='<td><input inputmode="decimal" data-kind="mc" data-mm="'+s.mm+'" value="'+esc(v)+'" oninput="onSieveInput(this)"></td><td class="pan">—</td>';
      } else {
        const v=(g.mf||{})[s.mm]===undefined?'':(g.mf||{})[s.mm];
        inputs='<td class="pan">—</td><td><input inputmode="decimal" data-kind="mf" data-mm="'+s.mm+'" value="'+esc(v)+'" oninput="onSieveInput(this)"></td>';
      }
    } else {
      const v=(g.m||{})[s.mm]===undefined?'':(g.m||{})[s.mm];
      inputs='<td><input inputmode="decimal" data-kind="m" data-mm="'+s.mm+'" value="'+esc(v)+'" oninput="onSieveInput(this)"></td>';
    }
    return '<tr'+(isSep?' style="background:rgba(201,138,31,.10)"':'')+'>'+
      '<td class="lbl">'+s.label+(isSep?' <span class="pill">فصل</span>':'')+'</td>'+
      '<td>'+s.mm+'</td>'+inputs+
      '<td class="calc">'+(row?fmt(row.cum,1):'—')+'</td>'+
      '<td class="calc">'+(row?pct(row.pass):'—')+'</td></tr>';
  }).join('')+
  '<tr><td class="lbl pan">Pan / فاقد غسيل</td><td>—</td><td class="pan" colspan="'+(double?2:1)+'">—</td>'+
  '<td class="calc pan">'+(res?fmt(res.panMass,1):'—')+'</td><td class="calc pan">0.0</td></tr>';
}
function onSieveInput(el){
  const mm=el.dataset.mm, kind=el.dataset.kind;
  if(kind==='mc'){ S.grad.mc=S.grad.mc||{}; S.grad.mc[mm]=el.value; }
  else if(kind==='mf'){ S.grad.mf=S.grad.mf||{}; S.grad.mf[mm]=el.value; }
  else { S.grad.m[mm]=el.value; }
  calcGrad(true);
}
function onGradMode(){
  S.grad.mode=$('gMode').value;
  const d=S.grad.mode==='double';
  $('fSep1').style.display=d?'':'none';
  $('fCoarseMass').style.display=d?'':'none';
  $('fFineMass').style.display=d?'':'none';
  $('fEntryMode').style.display=d?'none':'';
  renderSieveTable(); calcGrad();
}
function onSepChange(){ S.grad.sep1=+$('gSep1').value; renderSieveTable(); calcGrad(); }

function calcGrad(quiet){
  S.grad.mode=$('gMode').value;
  S.grad.mass=$('gMass').value;
  S.grad.entry=$('gEntry').value;
  S.grad.sep1=+$('gSep1').value||19;
  S.grad.coarseMass=$('gCoarseMass').value;
  S.grad.fineMass=$('gFineMass').value;
  S.grad.wash=$('gWash').value;
  const res=calcGradOf(S.grad);
  CALC.grad=res;
  renderSieveTable();
  renderGradKpis(res);
  if(res) drawGradChart(res);
  else $('gradChart').innerHTML='<div class="chart-empty">أدخل الوزن الكلي وأوزان المناخل لعرض منحنى التدرج</div>';
  renderGradChain(res);
  refreshSummary();
  if(!quiet) renderClass();
}
function renderGradKpis(res){
  const box=$('gradKpis');
  if(!res){ box.innerHTML='<div class="empty">مفيش نتائج — أدخل الوزن الكلي وأوزان المناخل</div>'; $('gMassCheck').textContent=''; return; }
  const diffP=Math.abs(res.diff)/res.total*100;
  $('gMassCheck').innerHTML='مجموع الأوزان '+fmt(res.sum,1)+' g من '+fmt(res.total,1)+' g — فرق '+
    '<span class="pill '+(diffP<=0.5?'g':'w')+'">'+fmt(diffP,2)+'%</span>';
  const cells=[
    ['% حصى','gravel',1],['% رمل','sand',1],['% ناعم (No.200)','fines',1],
    ['D10 (mm)','D10',3],['D30 (mm)','D30',3],['D60 (mm)','D60',3],
    ['Cu','Cu',2],['Cc','Cc',2]
  ];
  box.innerHTML=cells.map(c=>'<div class="kpi"><b>'+fmt(res[c[1]],c[2])+'</b><span>'+c[0]+'</span></div>').join('');
}
function renderGradChain(res){
  const el=$('gradChain');
  if(!res){ el.textContent='—'; return; }
  el.innerHTML='<span>البروكتور هياخد</span> <b>Pc = '+
    (isNaN(res.p19)?'—':fmt(100-res.p19,1)+'%')+'</b> <span>(محجوز ¾")</span>'+
    '<span class="arrow">·</span><span>و</span> <b>Pf = '+pct(res.fines)+'%</b> <span>(مار No.200)</span>'+
    '<span class="arrow">·</span><span>والتصنيف هياخد</span> <b>'+pct(res.p4)+'%</b> <span>(مار No.4)</span>';
}
function drawGradChart(res){
  const box=$('gradChart');
  if(!res||!res.rows.length){ box.innerHTML='<div class="chart-empty">مفيش بيانات</div>'; return; }
  const small=window.innerWidth<620;
  const W=small?430:680,H=small?330:340,ml=small?40:48,mr=16,mt=18,mb=small?54:46;
  const xmin=Math.log10(0.05),xmax=Math.log10(100);
  const X=mm=>ml+((Math.log10(mm)-xmin)/(xmax-xmin))*(W-ml-mr);
  const Y=p=>mt+(1-p/100)*(H-mt-mb);
  const grid=[];
  for(let p=0;p<=100;p+=10){
    grid.push('<line x1="'+ml+'" y1="'+Y(p)+'" x2="'+(W-mr)+'" y2="'+Y(p)+'" stroke="var(--line)" stroke-width="1" opacity="0.7"/>');
    grid.push('<text x="'+(ml-6)+'" y="'+(Y(p)+4)+'" font-size="9" fill="var(--muted)" text-anchor="end">'+p+'</text>');
  }
  SIEVES.slice().reverse().forEach(s=>{
    if(s.mm<0.05) return;
    const x=X(s.mm);
    grid.push('<line x1="'+x+'" y1="'+mt+'" x2="'+x+'" y2="'+(H-mb)+'" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 3" opacity="0.8"/>');
    grid.push('<text x="'+x+'" y="'+(H-mb+13)+'" font-size="8.5" fill="var(--muted)" text-anchor="middle" transform="rotate(-40 '+x+' '+(H-mb+13)+')">'+s.label+'</text>');
  });
  const pts=res.rows.filter(r=>!isNaN(r.pass)&&r.mm>=0.05).slice().sort((a,b)=>b.mm-a.mm);
  const path=pts.map((r,i)=>(i?'L':'M')+X(r.mm).toFixed(1)+' '+Y(r.pass).toFixed(1)).join(' ');
  let lastLbl=-99;
  const dots=pts.map(r=>{
    let lbl='';
    if(r.pass<99.5 && (X(r.mm)-lastLbl)>22){ lbl='<text x="'+X(r.mm).toFixed(1)+'" y="'+(Y(r.pass)-7).toFixed(1)+'" font-size="9" fill="var(--brand2)" text-anchor="middle">'+pct(r.pass)+'</text>'; lastLbl=X(r.mm); }
    return '<circle cx="'+X(r.mm).toFixed(1)+'" cy="'+Y(r.pass).toFixed(1)+'" r="3.4" fill="var(--accent)" stroke="#fff" stroke-width="1"/>'+lbl;
  }).join('');
  const dxs=[['D10',res.D10],['D30',res.D30],['D60',res.D60]].filter(d=>!isNaN(d[1])&&d[1]>=0.05);
  let dlast=-999, dlvl=0;
  const dmarks=dxs.map(d=>{
    const x=X(d[1]);
    if(x-dlast<34) dlvl=(dlvl+1)%3; else dlvl=0;
    dlast=x;
    return '<line x1="'+x.toFixed(1)+'" y1="'+(mt+14)+'" x2="'+x.toFixed(1)+'" y2="'+(H-mb)+'" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="4 3"/>'+
      '<text x="'+x.toFixed(1)+'" y="'+(mt+10+dlvl*11)+'" font-size="9" font-weight="700" fill="var(--gold)" text-anchor="middle">'+d[0]+'</text>';
  }).join('');
  box.innerHTML='<svg style="direction:ltr" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">'+
    '<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="var(--card)"/>'+grid.join('')+dmarks+
    '<path d="'+path+'" fill="none" stroke="var(--brand2)" stroke-width="2.6"/>'+dots+
    '<line x1="'+ml+'" y1="'+(H-mb)+'" x2="'+(W-mr)+'" y2="'+(H-mb)+'" stroke="var(--ink)" stroke-width="1.4"/>'+
    '<line x1="'+ml+'" y1="'+mt+'" x2="'+ml+'" y2="'+(H-mb)+'" stroke="var(--ink)" stroke-width="1.4"/>'+
    '<text x="'+(ml+8)+'" y="'+(H-6)+'" font-size="9" fill="var(--muted)">مقاس الحبيبة (mm) — مقياس لوغاريتمي</text>'+
    '<text x="'+(W-mr)+'" y="'+(mt-5)+'" font-size="9" fill="var(--muted)" text-anchor="end">% المار</text>'+
    '</svg>';
}
function resetGrad(){
  if(!confirm('تصفير بيانات التدرج؟')) return;
  S.grad={mode:S.grad.mode,mass:'',entry:'partial',sep1:19,coarseMass:'',fineMass:'',wash:'',m:{},mc:{},mf:{}};
  $('gMass').value=''; $('gWash').value=''; $('gCoarseMass').value=''; $('gFineMass').value='';
  calcGrad();
}
function demoGrad(){
  S.grad.mode='single'; S.grad.entry='partial';
  S.grad.mass='1200';
  S.grad.m={75:0,63:0,50:0,37.5:0,25:0,19:18,9.5:64,4.75:132,2:186,0.425:214,0.15:198,0.075:170};
  $('gMode').value='single'; $('gMass').value=S.grad.mass; $('gEntry').value='partial'; $('gWash').value='';
  onGradMode(); flash('مثال تجريبي — عينة رمل جيري');
}
function pushToProctor(){
  const res=CALC.grad;
  if(!res){ alert('احسب التدرج الأول'); return; }
  S.proc.pc=fmt(100-res.p19,1);
  S.proc.pf=fmt(res.fines,1);
  $('pPc').value=S.proc.pc;
  $('pPf').value=S.proc.pf;
  calcProc();
  showTab('proc');
  flash('نسب الخشن والناعم اتسحبت للبروكتور');
}

/* ══════════════════════════════════════════════════════════════════
   2) أتربيرج — ASTM D4318
   ══════════════════════════════════════════════════════════════════ */
function linFit(xs,ys){
  const n=xs.length; if(n<2) return null;
  let sx=0,sy=0,sxx=0,sxy=0;
  for(let i=0;i<n;i++){ sx+=xs[i]; sy+=ys[i]; sxx+=xs[i]*xs[i]; sxy+=xs[i]*ys[i]; }
  const den=n*sxx-sx*sx; if(Math.abs(den)<1e-12) return null;
  const b=(n*sxy-sx*sy)/den, a=(sy-b*sx)/n;
  return {a,b};
}
function calcAttOf(att){
  if(!att) return null;
  const pts=(att.pts||[]).map(p=>({n:num(p.n),w:num(p.w)})).filter(p=>!isNaN(p.n)&&p.n>0&&!isNaN(p.w));
  let ll=NaN, fi=NaN, onePoint=false;
  if(pts.length>=2){
    const fit=linFit(pts.map(p=>Math.log10(p.n)),pts.map(p=>p.w));
    if(fit){ ll=fit.a+fit.b*Math.log10(25); fi=-fit.b; }
  } else if(pts.length===1){
    ll=pts[0].w*Math.pow(pts[0].n/25,0.121); onePoint=true;
  }
  const pls=[num(att.pl1),num(att.pl2)].filter(v=>!isNaN(v));
  const pl=pls.length?pls.reduce((a,b)=>a+b,0)/pls.length:NaN;
  const np=!!att.np;
  const pi=(!isNaN(ll)&&!isNaN(pl))?ll-pl:NaN;
  const aline=!isNaN(ll)?Math.max(4,0.73*(ll-20)):NaN;
  return {pts,ll,fi,onePoint,pl,plDiff:pls.length===2?Math.abs(pls[0]-pls[1]):NaN,pi,aline,np,
          side:(!isNaN(pi)&&!isNaN(aline))?(pi>=aline?'أعلى خط A':'تحت خط A'):'—'};
}
function renderLLTable(){
  const tb=$('llTable').querySelector('tbody');
  tb.innerHTML=S.att.pts.map((p,i)=>
    '<tr><td class="lbl">'+(i+1)+'</td>'+
    '<td><input inputmode="decimal" data-i="'+i+'" data-k="n" value="'+esc(p.n)+'" oninput="onLLInput(this)"></td>'+
    '<td><input inputmode="decimal" data-i="'+i+'" data-k="w" value="'+esc(p.w)+'" oninput="onLLInput(this)"></td>'+
    '<td><button class="btn sm" onclick="delLL('+i+')" title="حذف القراءة">×</button></td></tr>').join('');
}
function delLL(i){ if(S.att.pts.length<=1) return; S.att.pts.splice(i,1); renderLLTable(); calcAtt(); }
function onLLInput(el){
  const i=+el.dataset.i, k=el.dataset.k;
  if(!S.att.pts[i]) return;
  S.att.pts[i][k]=el.value;
  calcAtt(true);
}
function addLL(){ S.att.pts.push({n:'',w:'',dry:''}); renderLLTable(); }
function removeLL(){ if(S.att.pts.length>1) S.att.pts.pop(); renderLLTable(); calcAtt(); }

function calcAtt(quiet){
  S.att.pl1=$('pl1').value; S.att.pl2=$('pl2').value; S.att.np=$('isNP').checked;
  const a=calcAttOf(S.att);
  CALC.att=a;
  $('llOut').value=isNaN(a.ll)?'—':fmt(a.ll,1)+(a.onePoint?' (نقطة واحدة)':'');
  $('fiOut').value=isNaN(a.fi)?'—':fmt(a.fi,2);
  $('llCount').value=a.pts.length;
  $('plOut').value=isNaN(a.pl)?'—':fmt(a.pl,1);
  $('piOut').value=a.np?'NP':(isNaN(a.pi)?'—':fmt(a.pi,1));
  $('alineOut').value=isNaN(a.aline)?'—':fmt(a.aline,1);
  $('sideOut').value=a.np?'غير لدن':a.side;
  let note='حد السيولة واللدونة بيتغذى منهم التصنيف تلقائي — لو العينة NP يتصنف على أساس التدرج بس.';
  if(!isNaN(a.plDiff)&&a.plDiff>1.3) note='⚠️ الفرق بين قراءتي حد اللدونة '+fmt(a.plDiff,1)+'% — راجع القراءتين.';
  else if(!isNaN(a.pi)&&a.pi<0) note='⚠️ PI سالب — حد اللدونة أكبر من حد السيولة، راجع الأرقام.';
  $('attNote').textContent=note;
  if(a.pts.length>=2) drawLLChart(a);
  else $('llChart').innerHTML='<div class="chart-empty">أدخل قراءتين على الأقل لعرض منحنى السيولة</div>';
  refreshSummary();
  if(!quiet) renderClass();
}
function drawLLChart(a){
  const box=$('llChart');
  const pts=a.pts.slice().sort((p,q)=>p.n-q.n);
  const small=window.innerWidth<620;
  const W=small?430:680,H=small?290:280,ml=small?44:52,mr=18,mt=16,mb=small?46:42;
  const ns=pts.map(p=>p.n), ws=pts.map(p=>p.w);
  const nmin=Math.log10(Math.min(10,Math.min.apply(null,ns)*0.8)), nmax=Math.log10(Math.max(40,Math.max.apply(null,ns)*1.25));
  const wmin=Math.min.apply(null,ws.concat([a.ll]))-2, wmax=Math.max.apply(null,ws.concat([a.ll]))+2;
  const X=n=>ml+((Math.log10(n)-nmin)/(nmax-nmin))*(W-ml-mr);
  const Y=w=>mt+(1-(w-wmin)/(wmax-wmin))*(H-mt-mb);
  const g=[];
  [10,15,20,25,30,35,40,50].forEach(n=>{
    if(Math.log10(n)<nmin||Math.log10(n)>nmax) return;
    g.push('<line x1="'+X(n)+'" y1="'+mt+'" x2="'+X(n)+'" y2="'+(H-mb)+'" stroke="var(--line)" stroke-dasharray="2 3"/>');
    g.push('<text x="'+X(n)+'" y="'+(H-mb+13)+'" font-size="9" fill="var(--muted)" text-anchor="middle">'+n+'</text>');
  });
  for(let i=0;i<=4;i++){
    const w=wmin+(wmax-wmin)*i/4;
    g.push('<line x1="'+ml+'" y1="'+Y(w)+'" x2="'+(W-mr)+'" y2="'+Y(w)+'" stroke="var(--line)" opacity="0.6"/>');
    g.push('<text x="'+(ml-6)+'" y="'+(Y(w)+4)+'" font-size="9" fill="var(--muted)" text-anchor="end">'+w.toFixed(1)+'</text>');
  }
  const fit=linFit(pts.map(p=>Math.log10(p.n)),ws);
  let line='';
  if(fit){
    const n1=Math.pow(10,nmin), n2=Math.pow(10,nmax);
    line='<line x1="'+X(n1)+'" y1="'+Y(fit.a+fit.b*Math.log10(n1))+'" x2="'+X(n2)+'" y2="'+Y(fit.a+fit.b*Math.log10(n2))+'" stroke="var(--brand2)" stroke-width="2.2"/>';
  }
  const dots=pts.map(p=>'<circle cx="'+X(p.n)+'" cy="'+Y(p.w)+'" r="4" fill="var(--accent)" stroke="#fff" stroke-width="1.2"/>'+
    '<text x="'+X(p.n)+'" y="'+(Y(p.w)-8)+'" font-size="9" fill="var(--brand2)" text-anchor="middle">'+p.w+'</text>').join('');
  const llMark=isNaN(a.ll)?'':'<line x1="'+X(25)+'" y1="'+Y(a.ll)+'" x2="'+(W-mr)+'" y2="'+Y(a.ll)+'" stroke="var(--gold)" stroke-width="1.4" stroke-dasharray="4 3"/>'+
    '<circle cx="'+X(25)+'" cy="'+Y(a.ll)+'" r="5" fill="var(--gold)"/>'+
    '<text x="'+(W-mr-4)+'" y="'+(Y(a.ll)-8)+'" font-size="10.5" font-weight="800" fill="var(--gold)" text-anchor="end">LL = '+fmt(a.ll,1)+'%</text>';
  box.innerHTML='<svg style="direction:ltr" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="'+W+'" height="'+H+'" fill="var(--card)"/>'+g.join('')+line+dots+llMark+
    '<text x="'+(ml+6)+'" y="'+(H-6)+'" font-size="9" fill="var(--muted)">عدد الضربات N — مقياس لوغاريتمي</text>'+
    '<text x="'+(W-mr)+'" y="'+(mt-4)+'" font-size="9" fill="var(--muted)" text-anchor="end">المحتوى المائي %</text></svg>';
}
function resetAtt(){
  if(!confirm('تصفير بيانات أتربيرج؟')) return;
  S.att={pts:[{n:'',w:''},{n:'',w:''},{n:'',w:''}],pl1:'',pl2:'',np:false};
  $('pl1').value=''; $('pl2').value=''; $('isNP').checked=false;
  renderLLTable(); calcAtt();
}
function demoAtt(){
  S.att={pts:[{n:17,w:38.4},{n:24,w:36.1},{n:31,w:34.2}],pl1:'21.4',pl2:'21.9',np:false};
  $('pl1').value='21.4'; $('pl2').value='21.9'; $('isNP').checked=false;
  renderLLTable(); calcAtt(); flash('مثال تجريبي — تربة طينية');
}

/* ══════════════════════════════════════════════════════════════════
   3) البروكتور — ASTM D1557 / D698 + تصحيح D4718
   ══════════════════════════════════════════════════════════════════ */
function quadFit(pts){
  const n=pts.length; if(n<3) return null;
  let Sx=0,Sx2=0,Sx3=0,Sx4=0,Sy=0,Sxy=0,Sx2y=0;
  pts.forEach(p=>{const x=p.x,y=p.y;Sx+=x;Sx2+=x*x;Sx3+=x*x*x;Sx4+=x*x*x*x;Sy+=y;Sxy+=x*y;Sx2y+=x*x*y;});
  const A=[[Sx4,Sx3,Sx2],[Sx3,Sx2,Sx],[Sx2,Sx,n]],B=[Sx2y,Sxy,Sy];
  for(let i=0;i<3;i++){
    let mx=i;
    for(let k=i+1;k<3;k++) if(Math.abs(A[k][i])>Math.abs(A[mx][i])) mx=k;
    [A[i],A[mx]]=[A[mx],A[i]];[B[i],B[mx]]=[B[mx],B[i]];
    for(let k=i+1;k<3;k++){
      const f=A[k][i]/A[i][i];
      for(let j=i;j<3;j++) A[k][j]-=f*A[i][j];
      B[k]-=f*B[i];
    }
  }
  const c=[0,0,0];
  for(let i=2;i>=0;i--){
    let s=B[i];
    for(let j=i+1;j<3;j++) s-=A[i][j]*c[j];
    c[i]=s/A[i][i];
  }
  return c;
}
function findPeak(points){
  if(!points||!points.length) return null;
  const s=points.slice().sort((a,b)=>a.x-b.x);
  let iMax=0;
  s.forEach((p,i)=>{ if(p.y>s[iMax].y) iMax=i; });
  const best={x:s[iMax].x,y:s[iMax].y};
  if(s.length<3) return best;
  const lo=Math.max(0,iMax-2),hi=Math.min(s.length-1,iMax+2);
  const win=s.slice(lo,hi+1);
  const c=quadFit(win);
  if(c){
    const [a,b,cc]=c;
    if(a<0){
      const xv=-b/(2*a), yv=a*xv*xv+b*xv+cc;
      if(xv>=win[0].x&&xv<=win[win.length-1].x&&yv>=best.y) return {x:xv,y:yv};
    }
  }
  return best;
}
function calcProcOf(p){
  if(!p) return null;
  const vol=num(p.vol), empty=num(p.empty);
  const pts=[];
  (p.pts||[]).forEach(r=>{
    const w1=num(r.w1),w2=num(r.w2),w3=num(r.w3),m2=num(r.m2);
    if(isNaN(w1)||isNaN(w2)||isNaN(w3)||(w2-w3)<=0) return;
    const w=(w1-w2)/(w2-w3)*100;
    if(isNaN(m2)||isNaN(empty)||isNaN(vol)||vol<=0||(m2-empty)<=0) return;
    const wet=(m2-empty)/vol, dry=wet/(1+w/100);
    pts.push({w,wet,dry,x:w,y:dry});
  });
  const peak=findPeak(pts);
  const pc=num(p.pc), gm=num(p.gm), wc=num(p.wc), pf=num(p.pf);
  const pfEff=isNaN(pf)?(isNaN(pc)?NaN:100-pc):pf;
  let corr=null;
  if(peak&&!isNaN(pc)&&pc>0&&pc<100&&!isNaN(gm)&&gm>0){
    const dryCorr=100/((pc/gm)+((100-pc)/peak.y));
    const wCorr=isNaN(wc)?peak.x:(pc*wc+(100-pc)*peak.x)/100;
    corr={dry:dryCorr,w:wCorr,pc,pf:pfEff,gm,wc};
  }
  return {pts,peak,corr,vol,empty,pc,pf:pfEff};
}
function renderProcTable(){
  const tb=$('procTable').querySelector('tbody');
  const r=CALC.proc;
  tb.innerHTML=S.proc.pts.map((p,i)=>{
    const row=r&&r.pts[i]?r.pts[i]:null;
    return '<tr><td class="lbl">'+(i+1)+'</td>'+
      '<td><input inputmode="decimal" data-i="'+i+'" data-k="m2" value="'+esc(p.m2)+'" oninput="onProcInput(this)"></td>'+
      '<td><input inputmode="decimal" data-i="'+i+'" data-k="w1" value="'+esc(p.w1)+'" oninput="onProcInput(this)"></td>'+
      '<td><input inputmode="decimal" data-i="'+i+'" data-k="w2" value="'+esc(p.w2)+'" oninput="onProcInput(this)"></td>'+
      '<td><input inputmode="decimal" data-i="'+i+'" data-k="w3" value="'+esc(p.w3)+'" oninput="onProcInput(this)"></td>'+
      '<td class="calc">'+(row?fmt(row.w,2):'—')+'</td>'+
      '<td class="calc">'+(row?fmt(row.wet,3):'—')+'</td>'+
      '<td class="calc">'+(row?fmt(row.dry,3):'—')+'</td></tr>';
  }).join('');
}
function onProcInput(el){
  const i=+el.dataset.i,k=el.dataset.k;
  if(!S.proc.pts[i]) return;
  S.proc.pts[i][k]=el.value;
  calcProc(true);
}
function addProcPoint(){ S.proc.pts.push({m2:'',w1:'',w2:'',w3:''}); renderProcTable(); }
function removeProcPoint(){ if(S.proc.pts.length>1) S.proc.pts.pop(); renderProcTable(); calcProc(); }
function onProcMethod(){
  S.proc.method=$('pMethod').value;
  if(!num($('pVol').value)) $('pVol').value=(S.proc.method.indexOf('B')>0)?'2124':'943';
  calcProc();
}
function calcProc(quiet){
  S.proc.method=$('pMethod').value;
  S.proc.vol=$('pVol').value; S.proc.empty=$('pEmpty').value; S.proc.gs=$('pGs').value;
  S.proc.pc=$('pPc').value; S.proc.gm=$('pGm').value; S.proc.wc=$('pWc').value;
  const r=calcProcOf(S.proc);
  CALC.proc=r;
  renderProcTable();
  renderProcKpis(r);
  if(r&&r.pts.length) drawProcChart(r);
  else $('procChart').innerHTML='<div class="chart-empty">أدخل نقاط الدمك لعرض المنحنى</div>';
  refreshSummary();
  if(!quiet) renderClass();
}
function renderProcKpis(r){
  const box=$('procKpis');
  if(!r||!r.peak){ box.innerHTML='<div class="empty">مفيش نتائج — أدخل القالب والنقاط</div>'; return; }
  let html='<div class="kpi ok"><b>'+fmt(r.peak.y,3)+'</b><span>أقصى كثافة جافة (g/cm³)</span></div>'+
    '<div class="kpi ok"><b>'+fmt(r.peak.x,1)+'</b><span>الرطوبة المثلى OMC %</span></div>'+
    '<div class="kpi"><b>'+r.pts.length+'</b><span>عدد النقاط</span></div>';
  if(r.corr){
    html+='<div class="kpi ok"><b>'+fmt(r.corr.dry,3)+'</b><span>الكثافة المصححة D4718</span></div>'+
      '<div class="kpi ok"><b>'+fmt(r.corr.w,1)+'</b><span>OMC المصححة %</span></div>'+
      '<div class="kpi"><b>'+fmt(r.corr.pc,1)+'%</b><span>Pc محجوز ¾"</span></div>';
  } else {
    html+='<div class="kpi"><b>—</b><span>مفيش تصحيح (Pc = 0)</span></div>';
  }
  box.innerHTML=html;
  $('pPf').value=isNaN(r.pf)?'':fmt(r.pf,1);
  const a=CALC.att;
  $('pPi').value=(a&&!isNaN(a.pi))?fmt(a.pi,1):'—';
}

function drawProcChart(r){
  const box=$('procChart');
  const pts=r.pts.slice().sort((a,b)=>a.w-b.w);
  if(!pts.length){ box.innerHTML='<div class="chart-empty">مفيش بيانات</div>'; return; }
  const small=window.innerWidth<620;
  const W=small?430:680,H=300,ml=small?48:56,mr=18,mt=16,mb=small?46:44;
  const ws=pts.map(p=>p.w);
  const xmin=Math.min.apply(null,ws)-1, xmax=Math.max.apply(null,ws)+1;
  const ys=pts.map(p=>p.dry);
  const ymin=Math.max(0,Math.min.apply(null,ys)-0.03), ymax=Math.max.apply(null,ys)+0.03;
  const X=w=>ml+((w-xmin)/(xmax-xmin))*(W-ml-mr);
  const Y=d=>mt+(1-(d-ymin)/(ymax-ymin))*(H-mt-mb);
  const g=[];
  for(let i=0;i<=4;i++){
    const d=ymin+(ymax-ymin)*i/4;
    g.push('<line x1="'+ml+'" y1="'+Y(d)+'" x2="'+(W-mr)+'" y2="'+Y(d)+'" stroke="var(--line)" opacity="0.7"/>');
    g.push('<text x="'+(ml-6)+'" y="'+(Y(d)+4)+'" font-size="9" fill="var(--muted)" text-anchor="end">'+d.toFixed(3)+'</text>');
  }
  for(let i=0;i<=5;i++){
    const w=xmin+(xmax-xmin)*i/5;
    g.push('<text x="'+X(w)+'" y="'+(H-mb+14)+'" font-size="9" fill="var(--muted)" text-anchor="middle">'+w.toFixed(1)+'</text>');
  }
  const curve=pts.map((p,i)=>(i?'L':'M')+X(p.w).toFixed(1)+' '+Y(p.dry).toFixed(1)).join(' ');
  const dots=pts.map(p=>'<circle cx="'+X(p.w).toFixed(1)+'" cy="'+Y(p.dry).toFixed(1)+'" r="4" fill="var(--brand2)" stroke="#fff" stroke-width="1.2"/>'+
    '<text x="'+X(p.w).toFixed(1)+'" y="'+(Y(p.dry)-8).toFixed(1)+'" font-size="9" fill="var(--brand2)" text-anchor="middle">'+fmt(p.dry,3)+'</text>').join('');
  let peakMark='', fitLine='';
  if(r.peak){
    const c=quadFit(pts);
    if(c&&c[0]<0){
      const xs=[];
      for(let i=0;i<=40;i++){ const w=xmin+(xmax-xmin)*i/40; xs.push({x:w,y:c[0]*w*w+c[1]*w+c[2]}); }
      fitLine='<path d="'+xs.map((p,i)=>(i?'L':'M')+X(p.x).toFixed(1)+' '+Y(p.y).toFixed(1)).join(' ')+'" fill="none" stroke="var(--gold)" stroke-width="1.6" stroke-dasharray="5 3"/>';
    }
    const px=X(r.peak.x), py=Y(r.peak.y);
    const flip=px>W-170;
    peakMark='<line x1="'+px.toFixed(1)+'" y1="'+(py+6).toFixed(1)+'" x2="'+px.toFixed(1)+'" y2="'+(H-mb)+'" stroke="var(--accent)" stroke-width="1.3" stroke-dasharray="3 3"/>'+
      '<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="5.5" fill="var(--accent)"/>'+
      '<text x="'+(flip?px-9:px+9).toFixed(1)+'" y="'+(py-10).toFixed(1)+'" font-size="10" font-weight="800" fill="var(--accent)" text-anchor="'+(flip?'end':'start')+'">MDD '+fmt(r.peak.y,3)+' @ '+fmt(r.peak.x,1)+'%</text>';
    if(r.corr){
      const cpts=pts.map(p=>({w:(r.corr.pc*r.corr.wc+(100-r.corr.pc)*p.w)/100,
                              d:100/((r.corr.pc/r.corr.gm)+((100-r.corr.pc)/p.dry))}));
      peakMark+='<path d="'+cpts.map((p,i)=>(i?'L':'M')+X(p.w).toFixed(1)+' '+Y(p.d).toFixed(1)).join(' ')+'" fill="none" stroke="#2e9e6b" stroke-width="1.6" stroke-dasharray="6 3"/>'+
        cpts.map(p=>'<circle cx="'+X(p.w).toFixed(1)+'" cy="'+Y(p.d).toFixed(1)+'" r="2.6" fill="#2e9e6b"/>').join('')+
        '<text x="'+(W-mr-4)+'" y="'+(Y(r.corr.dry)-7)+'" font-size="9.5" font-weight="800" fill="#2e9e6b" text-anchor="end">مصحح D4718 '+fmt(r.corr.dry,3)+'</text>';
    }
  }
  box.innerHTML='<svg style="direction:ltr" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="'+W+'" height="'+H+'" fill="var(--card)"/>'+g.join('')+fitLine+
    '<path d="'+curve+'" fill="none" stroke="var(--brand2)" stroke-width="2.4"/>'+dots+peakMark+
    '<line x1="'+ml+'" y1="'+(H-mb)+'" x2="'+(W-mr)+'" y2="'+(H-mb)+'" stroke="var(--ink)" stroke-width="1.3"/>'+
    '<line x1="'+ml+'" y1="'+mt+'" x2="'+ml+'" y2="'+(H-mb)+'" stroke="var(--ink)" stroke-width="1.3"/>'+
    '<text x="'+(ml+6)+'" y="'+(H-6)+'" font-size="9" fill="var(--muted)">المحتوى المائي %</text>'+
    '<text x="'+(W-mr)+'" y="'+(mt-4)+'" font-size="9" fill="var(--muted)" text-anchor="end">الكثافة الجافة g/cm³</text></svg>';
}
function resetProc(){
  if(!confirm('تصفير بيانات البروكتور؟')) return;
  S.proc={method:S.proc.method,vol:'2124',empty:'',gs:'',pc:'',gm:'',wc:'',pts:[{m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''},{m2:'',w1:'',w2:'',w3:''}]};
  ['pEmpty','pGs','pPc','pGm','pWc'].forEach(id=>$(id).value='');
  $('pVol').value='2124';
  renderProcTable(); calcProc();
}
function demoProc(){
  S.proc.method='1557A';
  S.proc.vol='2124'; S.proc.empty='4889.6'; S.proc.gs='2.70';
  S.proc.gm='2.65'; S.proc.wc='1.8';
  if(!S.proc.pc) S.proc.pc='12';
  S.proc.pts=[
    {m2:'9735',w1:'486.5',w2:'479',w3:'95.1'},
    {m2:'9895',w1:'513.6',w2:'498.1',w3:'96.2'},
    {m2:'10044.9',w1:'572.4',w2:'546.3',w3:'98.1'},
    {m2:'10026.4',w1:'615.8',w2:'578',w3:'93.3'},
    {m2:'9885',w1:'659.4',w2:'609.2',w3:'95.0'}
  ];
  $('pMethod').value='1557A'; $('pVol').value='2124'; $('pEmpty').value='4889.6'; $('pGs').value='2.70';
  $('pGm').value='2.65'; $('pWc').value='1.8'; $('pPc').value=S.proc.pc;
  renderProcTable(); calcProc(); flash('مثال تجريبي — بروكتور معدل');
}
function pullFromGrad(){
  const res=CALC.grad;
  if(!res){ alert('احسب التدرج الأول'); return; }
  S.proc.pc=fmt(100-res.p19,1);
  $('pPc').value=S.proc.pc;
  calcProc();
  flash('Pc اتسحبت من التدرج: '+S.proc.pc+'%');
}

/* ══════════════════════════════════════════════════════════════════
   4) التصنيف — ASTM D2487 (USCS) + AASHTO M 145
   ══════════════════════════════════════════════════════════════════ */
function uscsClassify(o){
  const fin=x=>typeof x==='number'&&!isNaN(x)&&isFinite(x);
  const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
  const p200=o.p200,p4=o.p4;
  if(!fin(p200)) return {symbol:'—',name:'',detail:'احسب التدرج الأول للحصول على نسبة المار No.200.'};
  const pGravel=fin(p4)?Math.max(0,100-p4):NaN;
  const pSand=fin(p4)?Math.max(0,p4-p200):NaN;
  const ll=o.ll,pl=o.pl;
  const badPL=!o.isNP&&fin(ll)&&fin(pl)&&pl>=ll;
  let pi=NaN;
  if(o.isNP) pi=0; else if(fin(ll)&&fin(pl)&&pl<ll) pi=ll-pl;
  const aLine=fin(ll)?Math.max(4,0.73*(ll-20)):NaN;
  const aboveA=fin(pi)&&fin(aLine)&&pi>=aLine-1e-9;
  const base='مار No.200 = '+p200.toFixed(1)+'%'+(fin(p4)?' · مار No.4 = '+p4.toFixed(1)+'%':'');
  function fineType(){
    if(badPL) return {err:'حد اللدونة لازم يكون أقل من حد السيولة.'};
    if(o.isNP&&!fin(ll)) return {sym:'ML',assumed:true};
    if(!fin(ll)||!fin(pi)) return {err:'أدخل LL و PL (أو اختر غير لدن NP).'};
    if(ll<50){
      if(pi>7&&aboveA) return {sym:'CL'};
      if(pi>=4&&pi<=7&&aboveA) return {sym:'CL-ML'};
      return {sym:'ML'};
    }
    return {sym:aboveA?'CH':'MH'};
  }
  const piTxt=fin(ll)&&fin(pi)?' · LL='+ll.toFixed(1)+'% · PI='+pi.toFixed(1)+'% · خط A عند '+aLine.toFixed(1)+'%':'';
  if(p200>=50){
    const ft=fineType();
    if(ft.err) return {symbol:badPL?'⚠️':'—',name:badPL?'بيانات غير متسقة':'أدخل LL و PL',detail:ft.err};
    const plus=100-p200;
    function fineName(b){
      if(plus<15||!fin(pGravel)) return cap(b);
      const sandMore=pSand>=pGravel;
      if(plus<30) return cap(b)+(sandMore?' with sand':' with gravel');
      if(sandMore) return 'Sandy '+b+(pGravel>=15?' with gravel':'');
      return 'Gravelly '+b+(pSand>=15?' with sand':'');
    }
    const bases={'CL':'lean clay','CL-ML':'silty clay','ML':'silt','CH':'fat clay','MH':'elastic silt'};
    return {symbol:ft.sym,name:fineName(bases[ft.sym]),detail:base+(piTxt?piTxt:'')+(o.isNP?' · NP':'')+(ft.assumed?' · LL غير معروف: افترضنا أقل من 50':'')+' — تربة ناعمة الحبيبات (D2487).'};
  }
  if(!fin(p4)) return {symbol:'—',name:'لازم نتيجة مار No.4',detail:base+' — منخل No.4 مطلوب للفصل بين الحصى والرمل.'};
  const isG=pGravel>pSand;
  const g=isG?'G':'S', main=isG?'gravel':'sand', other=isG?'sand':'gravel';
  const pOther=isG?pSand:pGravel;
  const withOther=pOther>=15;
  const cuOk=fin(o.Cu)&&fin(o.Cc);
  const wg=cuOk&&(o.Cu>=(isG?4:6))&&o.Cc>=1&&o.Cc<=3;
  let det=base+', %حصى='+pGravel.toFixed(1)+'%, %رمل='+pSand.toFixed(1)+'%';
  if(cuOk) det+=', Cu='+o.Cu.toFixed(2)+', Cc='+o.Cc.toFixed(2);
  const gradedName=wg?'Well-graded '+main:'Poorly graded '+main;
  if(p200<5){
    if(!cuOk) return {symbol:g+'*',name:cap(main)+' — محتاج D10 و D30 و D60 (Cu و Cc)',detail:det+' — ناعم أقل من 5%: Cu و Cc مطلوبين لتحديد جيد/رديء التدرج.'};
    return {symbol:g+(wg?'W':'P'),name:gradedName+(withOther?' with '+other:''),detail:det+(wg?' — جيد التدرج':' — رديء التدرج')+' — ناعم أقل من 5%.'};
  }
  const ft=fineType();
  if(p200<=12){
    if(ft.err) return {symbol:'—',name:'أدخل LL و PL (تصنيف الناعم مطلوب)',detail:det+' — ناعم من 5 إلى 12%: الرمز المزدوج يحتاج LL و PL. '+ft.err};
    const clayey=(ft.sym==='CL'||ft.sym==='CH'||ft.sym==='CL-ML');
    const fc=clayey?'C':'M';
    if(!cuOk) return {symbol:g+'W-'+g+fc+'/'+g+'P-'+g+fc,name:'رمز مزدوج (Cu و Cc مطلوبين)',detail:det+' — ناعم من 5 إلى 12%.'};
    return {symbol:g+(wg?'W':'P')+'-'+g+fc,name:gradedName+' with '+(clayey?'clay':'silt')+(withOther?' and '+other:''),detail:det+(piTxt?piTxt:'')+' — رمز مزدوج (ناعم 5–12%).'};
  }
  if(ft.err) return {symbol:'—',name:'أدخل LL و PL (تصنيف الناعم مطلوب)',detail:det+' — ناعم أكبر من 12%: '+ft.err};
  let sym,nm;
  if(ft.sym==='CL-ML'){sym=g+'C-'+g+'M';nm='Silty, clayey '+main;}
  else if(ft.sym==='CL'||ft.sym==='CH'){sym=g+'C';nm='Clayey '+main;}
  else {sym=g+'M';nm='Silty '+main;}
  return {symbol:sym,name:cap(nm)+(withOther?' with '+other:''),detail:det+(piTxt?piTxt:'')+(o.isNP?' · NP':'')+' — ناعم أكبر من 12%.'};
}
function classifyAASHTO(g,ll,pl,isNP){
  const rnd=x=>isNaN(x)?NaN:Math.round(x);
  const passAt=mm=>{ if(!g) return NaN; const r=g.rows.find(x=>x.mm===mm); return r?r.pass:NaN; };
  const p200=rnd(passAt(0.075)), p40=rnd(passAt(0.425)), p10=rnd(passAt(2));
  if(isNaN(p200)) return {symbol:'—',name:'',gi:'—',detail:'احسب التدرج الأول.'};
  const PI=isNP?0:(!isNaN(ll)&&!isNaN(pl)&&pl<ll?rnd(ll-pl):NaN);
  ll=rnd(ll);
  const piOk=!isNaN(PI), llOk=!isNaN(ll);
  function calcGI(f,l,pi,grp){
    if(isNaN(pi)||isNaN(l)) return 0;
    if(grp==='A-2-4'||grp==='A-2-5') return 0;
    let gi;
    if(grp==='A-2-6'||grp==='A-2-7') gi=0.01*(f-15)*(pi-10);
    else gi=(f-35)*(0.2+0.005*(l-40))+0.01*(f-15)*(pi-10);
    return Math.max(0,Math.round(gi));
  }
  const p10v=isNaN(p10)?100:p10, p40v=isNaN(p40)?100:p40;
  const noAtt=isNaN(ll)&&isNaN(pl)&&!isNP;
  const L=isNaN(ll)?(isNP?0:NaN):ll;
  const LLok=!isNaN(L);
  let sym,name,gi=0,note='';
  if(p200<=15&&p40v<=30&&p10v<=50&&(!piOk||PI<=6)){sym='A-1-a';name='Stone Fragments, Gravel & Sand';}
  else if(p200<=25&&p40v<=50&&(!piOk||PI<=6)){sym='A-1-b';name='Gravel & Sand';}
  else if(p200<=10&&p40v>50&&(isNP||noAtt)){sym='A-3';name='Fine Sand';if(noAtt) note=' — افترضنا NP';}
  else if(p200<=35&&LLok&&piOk&&L<=40&&PI<=10){sym='A-2-4';name='Silty Gravel & Sand';}
  else if(p200<=35&&LLok&&piOk&&L>40&&PI<=10){sym='A-2-5';name='Silty Gravel & Sand (LL عالي)';}
  else if(p200<=35&&LLok&&piOk&&L<=40&&PI>10){sym='A-2-6';name='Clayey Gravel & Sand';gi=calcGI(p200,L,PI,sym);}
  else if(p200<=35&&LLok&&piOk&&L>40&&PI>10){sym='A-2-7';name='Clayey Gravel & Sand (LL عالي)';gi=calcGI(p200,L,PI,sym);}
  else if(!LLok||!piOk){
    if(p200>35) return {symbol:'A-4/A-7?',name:'محتاج LL و PI',gi:'—',detail:'مار No.200 = '+p200+'% — أدخل LL و PL'};
    return {symbol:'A-2?',name:'محتاج LL و PI',gi:'—',detail:'مار No.200 = '+p200+'% — أدخل LL/PL أو اختر NP'};
  }
  else if(p200>35&&L<=40&&PI<=10){sym='A-4';name='Silty Soil';gi=calcGI(p200,L,PI,sym);}
  else if(p200>35&&L>40&&PI<=10){sym='A-5';name='Elastic Silty Soil';gi=calcGI(p200,L,PI,sym);}
  else if(p200>35&&L<=40&&PI>10){sym='A-6';name='Plastic Clay Soil';gi=calcGI(p200,L,PI,sym);}
  else if(p200>35&&L>40&&PI>L-30){sym='A-7-6';name='Swelling Clay';gi=calcGI(p200,L,PI,sym);}
  else {sym='A-7-5';name='Elastic Clay';gi=calcGI(p200,L,PI,sym);}
  return {symbol:sym,name:name+note,gi,
    detail:'مار No.200 = '+p200+'% · مار No.40 = '+(isNaN(p40)?'—':p40)+'% · مار No.10 = '+(isNaN(p10)?'—':p10)+'%'+
      (isNaN(ll)?'':' · LL = '+ll+'%')+(isNP?' · NP':(isNaN(PI)?'':' · PI = '+PI+'%'))};
}
function classifyOf(g,a){
  if(!g) return null;
  const uscs=uscsClassify({p200:g.fines,p4:g.p4,ll:a?a.ll:NaN,pl:a?a.pl:NaN,isNP:a?a.np:false,Cu:g.Cu,Cc:g.Cc});
  const aashto=classifyAASHTO(g,a?a.ll:NaN,a?a.pl:NaN,a?a.np:false);
  return {uscs,aashto};
}

/* ═══════════════ عرض التصنيف والملخص ═══════════════ */
function renderClass(){
  const cl=classifyOf(CALC.grad,CALC.att);
  CALC.cls=cl;
  const g=CALC.grad,a=CALC.att,p=CALC.proc;
  if(!cl){
    $('uscsBadge').textContent='—'; $('uscsName').textContent='احسب التدرج الأول';
    $('uscsDetail').textContent='التصنيف بيتغذى من التدرج (مار No.4 و No.200 و Cu و Cc) ومن أتربيرج (LL و PL).';
    $('aashtoBadge').textContent='—'; $('aashtoName').textContent='—'; $('aashtoDetail').textContent='—';
  } else {
    $('uscsBadge').textContent=cl.uscs.symbol||'—';
    $('uscsName').innerHTML='<span class="pill">USCS · ASTM D2487</span> '+(cl.uscs.name||'—');
    $('uscsDetail').textContent=cl.uscs.detail||'—';
    $('aashtoBadge').textContent=cl.aashto.symbol||'—';
    $('aashtoName').innerHTML='<span class="pill">AASHTO M 145</span> '+(cl.aashto.name||'—')+(cl.aashto.gi!=='—'?' — GI = '+cl.aashto.gi:'');
    $('aashtoDetail').textContent=cl.aashto.detail||'—';
  }
  const cells=[
    ['مار No.200',g?pct(g.fines):'—'],['مار No.4',g?pct(g.p4):'—'],
    ['Cu',g?fmt(g.Cu,2):'—'],['Cc',g?fmt(g.Cc,2):'—'],
    ['LL',a&&!isNaN(a.ll)?fmt(a.ll,1):'—'],['PL',a&&!isNaN(a.pl)?fmt(a.pl,1):'—'],
    ['PI',a&&!isNaN(a.pi)?fmt(a.pi,1):(a&&a.np?'NP':'—')],['خط A',a&&!isNaN(a.aline)?fmt(a.aline,1):'—'],
    ['MDD',p&&p.peak?fmt(p.peak.y,3):'—'],['OMC',p&&p.peak?fmt(p.peak.x,1):'—']
  ];
  $('classKpis').innerHTML=cells.map(c=>'<div class="kpi"><b>'+c[1]+'</b><span>'+c[0]+'</span></div>').join('');
  drawPlast(a);
}
function openHelp(){ $('helpModal').style.display='block'; }
function closeHelp(){ $('helpModal').style.display='none'; }
function drawPlast(a){
  const box=$('plastChart');
  if(!a||isNaN(a.ll)||isNaN(a.pi)){ box.innerHTML='<div class="chart-empty">مخطط اللدونة يظهر بعد حساب أتربيرج (LL و PI)</div>'; return; }
  const small=window.innerWidth<620;
  const W=small?430:680,H=small?320:330,ml=small?42:52,mr=16,mt=16,mb=small?44:40;
  const llMax=Math.max(80,Math.ceil(a.ll/10)*10+10);
  const piMax=Math.max(60,Math.ceil(a.pi/10)*10+10);
  const X=ll=>ml+(ll/llMax)*(W-ml-mr);
  const Y=pi=>mt+(1-pi/piMax)*(H-mt-mb);
  const g=[];
  for(let ll=0;ll<=llMax;ll+=10){
    g.push('<line x1="'+X(ll)+'" y1="'+mt+'" x2="'+X(ll)+'" y2="'+(H-mb)+'" stroke="var(--line)" opacity="0.7"/>');
    g.push('<text x="'+X(ll)+'" y="'+(H-mb+14)+'" font-size="9" fill="var(--muted)" text-anchor="middle">'+ll+'</text>');
  }
  for(let pi=0;pi<=piMax;pi+=10){
    g.push('<line x1="'+ml+'" y1="'+Y(pi)+'" x2="'+(W-mr)+'" y2="'+Y(pi)+'" stroke="var(--line)" opacity="0.7"/>');
    g.push('<text x="'+(ml-6)+'" y="'+(Y(pi)+4)+'" font-size="9" fill="var(--muted)" text-anchor="end">'+pi+'</text>');
  }
  const aline=[]; for(let ll=0;ll<=llMax;ll+=2){ const pi=Math.max(0,0.73*(ll-20)); if(pi<=piMax) aline.push([ll,pi]); }
  const uline=[]; for(let ll=8;ll<=llMax;ll+=2){ const pi=0.9*(ll-8); if(pi<=piMax) uline.push([ll,pi]); }
  const path=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
  const labels='<text x="'+X(llMax-2)+'" y="'+Y(6)+'" font-size="10" fill="var(--muted)" text-anchor="end">CL</text>'+
    '<text x="'+X(llMax-2)+'" y="'+Y(piMax-6)+'" font-size="10" fill="var(--muted)" text-anchor="end">CH</text>'+
    '<text x="'+X(10)+'" y="'+Y(6)+'" font-size="10" fill="var(--muted)" text-anchor="start">ML / OL</text>'+
    '<text x="'+X(10)+'" y="'+Y(piMax-6)+'" font-size="10" fill="var(--muted)" text-anchor="start">MH / OH</text>';
  const pt='<line x1="'+X(50)+'" y1="'+mt+'" x2="'+X(50)+'" y2="'+(H-mb)+'" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="5 3"/>'+
    '<circle cx="'+X(a.ll).toFixed(1)+'" cy="'+Y(a.pi).toFixed(1)+'" r="6" fill="var(--brand2)" stroke="#fff" stroke-width="1.5"/>'+
    '<text x="'+(X(a.ll)+9).toFixed(1)+'" y="'+(Y(a.pi)-9).toFixed(1)+'" font-size="10" font-weight="800" fill="var(--brand2)">LL '+fmt(a.ll,1)+' · PI '+fmt(a.pi,1)+'</text>';
  box.innerHTML='<svg style="direction:ltr" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg">'+
    '<rect width="'+W+'" height="'+H+'" fill="var(--card)"/>'+g.join('')+
    '<path d="'+path(aline)+'" fill="none" stroke="var(--gold)" stroke-width="2"/>'+
    '<path d="'+path(uline)+'" fill="none" stroke="#a05fb0" stroke-width="1.4" stroke-dasharray="5 3"/>'+
    labels+pt+
    '<text x="'+(ml+4)+'" y="'+(mt+12)+'" font-size="9.5" fill="var(--gold)">خط A</text>'+
    '<text x="'+(ml+4)+'" y="'+(mt+24)+'" font-size="9.5" fill="#a05fb0">خط U</text>'+
    '<text x="'+(ml+4)+'" y="'+(H-4)+'" font-size="9" fill="var(--muted)">حد السيولة LL</text>'+
    '<text x="'+(W-mr)+'" y="'+(mt-4)+'" font-size="9" fill="var(--muted)" text-anchor="end">معامل اللدونة PI</text></svg>';
}
function refreshSummary(){
  const g=CALC.grad,a=CALC.att,p=CALC.proc;
  const cl=classifyOf(g,a);
  $('sumCode').textContent=S.code?('كود العينة: '+S.code):'مفيش كود';
  const m=S.meta||{};
  $('sumMeta').innerHTML=[m.client?'العميل: '+esc(m.client):'',m.project?'المشروع: '+esc(m.project):'',m.site?'الموقع: '+esc(m.site):'',m.date?'التاريخ: '+esc(m.date):'',m.desc?'الوصف: '+esc(m.desc):'']
    .filter(Boolean).join('  ·  ')||'لسه مفيش بيانات للعينة';
  const rows=[
    {t:'grad',name:'التدرج D6913',
     vals:g?[['حصى',pct(g.gravel)+'%'],['رمل',pct(g.sand)+'%'],['ناعم',pct(g.fines)+'%'],['Cu',fmt(g.Cu,2)]]:null},
    {t:'att',name:'أتربيرج D4318',
     vals:(a&&(!isNaN(a.ll)||a.np))?[['LL',isNaN(a.ll)?'—':fmt(a.ll,1)],['PL',isNaN(a.pl)?'—':fmt(a.pl,1)],['PI',a.np?'NP':fmt(a.pi,1)]]:null},
    {t:'proc',name:'البروكتور D1557/D698',
     vals:(p&&p.peak)?[['MDD',fmt(p.peak.y,3)],['OMC',fmt(p.peak.x,1)+'%'],['مصححة',p.corr?fmt(p.corr.dry,3):'—']]:null},
    {t:'class',name:'التصنيف D2487 / M145',
     vals:(cl&&cl.uscs&&cl.uscs.symbol!=='—')?[['USCS',cl.uscs.symbol],['AASHTO',cl.aashto.symbol],['GI',cl.aashto.gi]]:null}
  ];
  $('sumTabs').innerHTML=rows.map(r=>
    '<div class="strow'+(r.vals?' done':'')+'">'+
      '<div class="stname">'+r.name+'</div>'+
      '<div class="stvals">'+(r.vals?r.vals.map(v=>'<span>'+v[0]+' <b>'+v[1]+'</b></span>').join(''):'<span class="muted">لسه مفيش نتيجة</span>')+'</div>'+
      '<div class="stact"><span class="pill '+(r.vals?'g':'')+'">'+(r.vals?'محسوب':'ناقص')+'</span>'+
        '<button class="btn sm" onclick="showTab(\''+r.t+'\')">افتح</button></div>'+
    '</div>').join('');
  const parts=[];
  if(g) parts.push('التدرج محسوب');
  if(a&&(!isNaN(a.ll)||a.np)) parts.push('أتربيرج محسوب');
  if(p&&p.peak) parts.push('البروكتور محسوب');
  if(cl&&cl.uscs&&cl.uscs.symbol&&cl.uscs.symbol!=='—') parts.push('التصنيف: '+cl.uscs.symbol+' / '+cl.aashto.symbol);
  $('sumNote').textContent=parts.length?parts.join(' · '):'لسه مفيش بيانات — افتح تبويب التدرج وابدأ.';
}

/* ═══════════════ تحميل البيانات في الشاشة ═══════════════ */
function fillSepSelect(){
  const sel=$('gSep1');
  sel.innerHTML=SEP_OPTIONS.map(mm=>{
    const s=SIEVES.find(x=>x.mm===mm);
    return '<option value="'+mm+'">'+s.label+' ('+mm+' mm)</option>';
  }).join('');
}
function hydrateAll(){
  fillMeta();
  $('gMode').value=S.grad.mode||'single';
  $('gMass').value=S.grad.mass||'';
  $('gEntry').value=S.grad.entry||'partial';
  fillSepSelect();
  $('gSep1').value=String(S.grad.sep1||19);
  $('gCoarseMass').value=S.grad.coarseMass||'';
  $('gFineMass').value=S.grad.fineMass||'';
  $('gWash').value=S.grad.wash||'';
  const d=S.grad.mode==='double';
  $('fSep1').style.display=d?'':'none';
  $('fCoarseMass').style.display=d?'':'none';
  $('fFineMass').style.display=d?'':'none';
  $('fEntryMode').style.display=d?'none':'';
  $('pl1').value=S.att.pl1||''; $('pl2').value=S.att.pl2||''; $('isNP').checked=!!S.att.np;
  $('pMethod').value=S.proc.method||'1557A';
  $('pVol').value=S.proc.vol||'2124'; $('pEmpty').value=S.proc.empty||''; $('pGs').value=S.proc.gs||'';
  $('pPc').value=S.proc.pc||''; $('pGm').value=S.proc.gm||''; $('pWc').value=S.proc.wc||'';
  $('pPf').value=S.proc.pf||'';
  renderLLTable(); renderProcTable();
  calcGrad(true); calcAtt(true); calcProc(true); renderClass(); refreshSummary();
}

/* ═══════════════ تصدير / استيراد ═══════════════ */
function download(name,text){
  const b=new Blob([text],{type:'application/json;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(b); a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
function exportTab(tab){
  onMeta();
  const data={app:'quick-soil',tab,code:S.code,meta:S.meta,data:S[tab]};
  download('soil-'+(S.code||'sample')+'-'+tab+'.json',JSON.stringify(data,null,2));
  flash('اتصدّر ملف '+tab);
}
function importTab(input,tab){
  const f=input.files&&input.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const o=JSON.parse(rd.result);
      if(!o||!o.data) throw new Error('ملف غير صالح');
      if(!confirm('استيراد بيانات '+tab+'؟ هيحل محل الموجود في التبويب ده.')) return;
      S[tab]=o.data;
      if(o.meta&&!S.code) S.meta=o.meta;
      hydrateAll(); flash('اتستوردت بيانات '+tab);
    }catch(e){ alert('مش قادر أقرأ الملف: '+e.message); }
    input.value='';
  };
  rd.readAsText(f);
}
function exportAll(){
  download('quick-soil-samples.json',JSON.stringify(loadAll(),null,2));
  flash('اتصدّرت كل العينات');
}
function importAll(input){
  const f=input.files&&input.files[0]; if(!f) return;
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const o=JSON.parse(rd.result);
      if(!o||typeof o!=='object') throw new Error('ملف غير صالح');
      if(!confirm('استيراد '+(Object.keys(o).length)+' عينة؟ العينات اللي بنفس الكود هتتستبدل.')) return;
      const all=loadAll();
      Object.keys(o).forEach(k=>{ all[k]=o[k]; });
      saveAll(all); refreshSampleList(); flash('اتستوردت العينات');
    }catch(e){ alert('مش قادر أقرأ الملف: '+e.message); }
    input.value='';
  };
  rd.readAsText(f);
}

/* ═══════════════ الطباعة ═══════════════ */
function prHead(method,title){
  return '<div class="pr-head"><div>'+
    '<h1>مختبر القصبي للاختبارات الجيوتقنية والمواد</h1>'+
    '<div style="font-size:9pt">Elkasaby Laboratory for Geotechnical &amp; Materials Testing</div>'+
    '<div style="font-size:9.5pt;margin-top:4px"><b>'+title+'</b></div></div>'+
    '<div class="lab">Method: '+method+'<br>Report No.: '+(S.code||'—')+'<br>Date: '+(S.meta.date||'—')+'</div></div>';
}
function chartSvg(id){
  const el=$(id); if(!el) return '';
  const sv=el.querySelector('svg');
  return sv?('<div class="pr-chart">'+sv.outerHTML+'</div>'):'';
}
function prMeta(){
  const m=S.meta;
  return '<table class="pr-meta">'+
    '<tr><td class="k">Project</td><td>'+esc(m.project||'—')+'</td><td class="k">Client</td><td>'+esc(m.client||'—')+'</td></tr>'+
    '<tr><td class="k">Location</td><td>'+esc(m.site||'—')+'</td><td class="k">Sample No.</td><td>'+esc(S.code||'—')+'</td></tr>'+
    '<tr><td class="k">Sample description</td><td>'+esc(m.desc||'—')+'</td><td class="k">Date</td><td>'+esc(m.date||'—')+'</td></tr>'+
    '</table>';
}
function prSign(){
  return '<div class="pr-sign"><div>Tested by (الفني)</div><div>Reviewed by (المراجع)</div><div>Approved by (المدير الفني)</div></div>'+
    '<div class="pr-foot"><span>النتائج تخص العينة المختبرة فقط — Results relate only to the items tested.</span><span>منصة القصبي — اختبارات صلاحية التربة</span></div>';
}
function printTab(){
  const tab=S.tab||'sample';
  let html='';
  if(tab==='grad'){
    const g=CALC.grad;
    if(!g){ alert('مفيش نتائج تدرج للطباعة'); return; }
    html=prHead('ASTM D6913','تحليل المناخل وتوزيع حجم الجسيمات — Sieve Analysis / Particle-Size Distribution')+prMeta();
    html+='<table class="pr"><thead><tr><th>Sieve</th><th>Aperture (mm)</th><th>Retained (g)</th><th>Cum. Retained (g)</th><th>% Passing</th></tr></thead><tbody>';
    g.rows.forEach(r=>{ html+='<tr><td>'+r.label+'</td><td>'+r.mm+'</td><td>'+(isNaN(r.ret)?'—':fmt(r.ret,1))+'</td><td>'+fmt(r.cum,1)+'</td><td>'+pct(r.pass)+'</td></tr>'; });
    html+='</tbody></table>';
    html+=chartSvg('gradChart');
    html+='<div class="pr-res"><div>Total dry mass: '+fmt(g.total,1)+' g</div><div>% Gravel: '+pct(g.gravel)+'</div><div>% Sand: '+pct(g.sand)+'</div><div>% Fines: '+pct(g.fines)+'</div>'+
      '<div>D10: '+fmt(g.D10,3)+' mm</div><div>D30: '+fmt(g.D30,3)+' mm</div><div>D60: '+fmt(g.D60,3)+' mm</div><div>Cu: '+fmt(g.Cu,2)+'</div><div>Cc: '+fmt(g.Cc,2)+'</div></div>';
    const cl=classifyOf(g,CALC.att);
    if(cl) html+='<div class="pr-res"><div>USCS (D2487): '+cl.uscs.symbol+' — '+cl.uscs.name+'</div><div>AASHTO (M 145): '+cl.aashto.symbol+' — GI = '+cl.aashto.gi+'</div></div>';
    html+=prSign();
  } else if(tab==='att'){
    const a=CALC.att;
    if(!a||!a.pts.length){ alert('مفيش نتائج أتربيرج للطباعة'); return; }
    html=prHead('ASTM D4318','حدود أتربيرج — Liquid Limit, Plastic Limit &amp; Plasticity Index')+prMeta();
    html+='<table class="pr"><thead><tr><th>Trial</th><th>Blows (N)</th><th>Water content (%)</th></tr></thead><tbody>';
    a.pts.forEach((p,i)=>{ html+='<tr><td>'+(i+1)+'</td><td>'+p.n+'</td><td>'+p.w+'</td></tr>'; });
    html+='</tbody></table>';
    html+=chartSvg('llChart');
    html+='<div class="pr-res"><div>Liquid Limit (25 blows): '+(isNaN(a.ll)?'—':fmt(a.ll,1)+'%')+'</div><div>Flow Index: '+(isNaN(a.fi)?'—':fmt(a.fi,2))+'</div>'+
      '<div>Plastic Limit: '+(isNaN(a.pl)?'—':fmt(a.pl,1)+'%')+'</div><div>Plasticity Index: '+(a.np?'NP':(isNaN(a.pi)?'—':fmt(a.pi,1)+'%'))+'</div></div>';
    html+=prSign();
  } else if(tab==='proc'){
    const p=CALC.proc;
    if(!p||!p.pts.length){ alert('مفيش نتائج بروكتور للطباعة'); return; }
    const meth=(S.proc.method||'').indexOf('698')===0?'ASTM D698':'ASTM D1557';
    html=prHead(meth,'اختبار الدمك — Laboratory Compaction (Moisture–Density Relation)')+prMeta();
    html+='<table class="pr"><thead><tr><th>Point</th><th>Water content (%)</th><th>Wet density (g/cm³)</th><th>Dry density (g/cm³)</th></tr></thead><tbody>';
    p.pts.forEach((r,i)=>{ html+='<tr><td>'+(i+1)+'</td><td>'+fmt(r.w,2)+'</td><td>'+fmt(r.wet,3)+'</td><td>'+fmt(r.dry,3)+'</td></tr>'; });
    html+='</tbody></table>';
    html+=chartSvg('procChart');
    if(p.peak) html+='<div class="pr-res"><div>Max. dry density: '+fmt(p.peak.y,3)+' g/cm³</div><div>Optimum moisture content: '+fmt(p.peak.x,1)+'%</div></div>';
    if(p.corr) html+='<div class="pr-res"><div>Corrected max. dry density (D4718): '+fmt(p.corr.dry,3)+' g/cm³</div><div>Corrected OMC: '+fmt(p.corr.w,1)+'%</div><div>% Oversize (Pc): '+fmt(p.corr.pc,1)+'%</div></div>';
    html+=prSign();
  } else if(tab==='class'){
    const cl=CALC.cls||classifyOf(CALC.grad,CALC.att);
    if(!cl){ alert('احسب التدرج الأول'); return; }
    html=prHead('ASTM D2487 / AASHTO M 145','تصنيف التربة — Soil Classification')+prMeta();
    html+='<table class="pr"><thead><tr><th>System</th><th>Symbol</th><th>Description</th></tr></thead><tbody>'+
      '<tr><td>USCS (D2487)</td><td>'+cl.uscs.symbol+'</td><td>'+cl.uscs.name+'</td></tr>'+
      '<tr><td>AASHTO (M 145)</td><td>'+cl.aashto.symbol+'</td><td>'+cl.aashto.name+(cl.aashto.gi!=='—'?' — GI = '+cl.aashto.gi:'')+'</td></tr></tbody></table>';
    html+=chartSvg('plastChart');
    html+='<div class="pr-res"><div>% Passing No.200: '+(CALC.grad?pct(CALC.grad.fines):'—')+'</div><div>% Passing No.4: '+(CALC.grad?pct(CALC.grad.p4):'—')+'</div>'+
      '<div>Cu: '+(CALC.grad?fmt(CALC.grad.Cu,2):'—')+'</div><div>Cc: '+(CALC.grad?fmt(CALC.grad.Cc,2):'—')+'</div>'+
      '<div>LL: '+(CALC.att&&!isNaN(CALC.att.ll)?fmt(CALC.att.ll,1):'—')+'</div><div>PI: '+(CALC.att&&!isNaN(CALC.att.pi)?fmt(CALC.att.pi,1):'—')+'</div></div>';
    html+=prSign();
  } else {
    const g=CALC.grad,a=CALC.att,p=CALC.proc,cl=classifyOf(g,a);
    html=prHead('D6913 · D4318 · D1557','ملخص العينة — Sample Summary')+prMeta();
    html+='<table class="pr"><thead><tr><th>Test</th><th>Result</th></tr></thead><tbody>'+
      '<tr><td>% Gravel / Sand / Fines</td><td>'+(g?pct(g.gravel)+' / '+pct(g.sand)+' / '+pct(g.fines):'—')+'</td></tr>'+
      '<tr><td>D10 / D30 / D60 (mm)</td><td>'+(g?fmt(g.D10,3)+' / '+fmt(g.D30,3)+' / '+fmt(g.D60,3):'—')+'</td></tr>'+
      '<tr><td>Cu / Cc</td><td>'+(g?fmt(g.Cu,2)+' / '+fmt(g.Cc,2):'—')+'</td></tr>'+
      '<tr><td>LL / PL / PI (%)</td><td>'+(a?fmt(a.ll,1)+' / '+fmt(a.pl,1)+' / '+(a.np?'NP':fmt(a.pi,1)):'—')+'</td></tr>'+
      '<tr><td>Max. dry density (g/cm³)</td><td>'+(p&&p.peak?fmt(p.peak.y,3):'—')+'</td></tr>'+
      '<tr><td>Optimum moisture (%)</td><td>'+(p&&p.peak?fmt(p.peak.x,1):'—')+'</td></tr>'+
      '<tr><td>Corrected MDD / OMC (D4718)</td><td>'+(p&&p.corr?fmt(p.corr.dry,3)+' / '+fmt(p.corr.w,1):'—')+'</td></tr>'+
      '<tr><td>USCS / AASHTO</td><td>'+(cl?cl.uscs.symbol+' / '+cl.aashto.symbol+(cl.aashto.gi!=='—'?' (GI '+cl.aashto.gi+')':''):'—')+'</td></tr>'+
      '</tbody></table>'+prSign();
  }
  $('printArea').innerHTML=html;
  window.print();
}

/* ═══════════════ بدء التشغيل ═══════════════ */
/* ── تنظيف أي بيانات تجريبية متخزنة على الجهاز (مرة واحدة) ── */
const DEMO_CODES=['S-026-114','S-026-111','S-026-108'];
function purgeDemo(){
  try{
    if(localStorage.getItem('qsoil_purged_v1')==='1') return;
    const all=loadAll(); let changed=false;
    Object.keys(all).forEach(k=>{
      const s=all[k]||{};
      if(s.demo===true||DEMO_CODES.indexOf(k)>=0){ delete all[k]; changed=true; }
    });
    if(changed) saveAll(all);
    const cur=localStorage.getItem(LS_CUR);
    if(cur){
      try{
        const c=JSON.parse(cur);
        if(c&&(c.demo===true||DEMO_CODES.indexOf(c.code)>=0)) localStorage.removeItem(LS_CUR);
      }catch(e){}
    }
    localStorage.setItem('qsoil_purged_v1','1');
  }catch(e){}
}
(function init(){
  applyTheme();
  purgeDemo();
  const cur=localStorage.getItem(LS_CUR);
  if(cur){ try{ S=JSON.parse(cur); }catch(e){} }
  if(!S.meta.date){
    const d=new Date();
    S.meta.date=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  hydrateAll();
  refreshSampleList();
  showTab('sample');
  window.addEventListener('beforeunload',()=>{ try{ localStorage.setItem(LS_CUR,JSON.stringify(S)); }catch(e){} });
})();
