/* ══════════════════════════════════════════════════════════════════
   قشرة المنصة: شريط التبويبات + كود العينة المشترك
   التبويبات 2 و3 و4 هي منصات محمد الأصلية بالحرف (ملفات منسوخة كما هي)
   ══════════════════════════════════════════════════════════════════ */
const LS='qlp_state_v1';
const BRIDGE='qlp_bridge_v1';

let ST={code:'',project:'',client:'',date:''};

const FRAMES={
  gradation:{el:'f-gradation',code:['sampleNo'],proj:['projectName'],client:['clientName'],date:['sampleDate']},
  atterberg:{el:'f-atterberg',code:['sampleId'],proj:['projName'],client:['clientName'],date:['sampleDate']},
  proctor:{el:'f-proctor',code:['sampleNo1557','sampleNo698'],proj:['projectName1557','projectName698'],
           client:['clientName1557','clientName698'],date:['testDate1557','testDate698']}
};

const $=id=>document.getElementById(id);
function docOf(key){
  try{ const f=$(FRAMES[key].el); const d=f&&f.contentDocument; return (d&&d.body)?d:null; }catch(e){ return null; }
}
function setField(doc,ids,val){
  if(!doc||!ids) return 0;
  let n=0;
  ids.forEach(id=>{
    const el=doc.getElementById(id);
    if(!el) return;
    el.value=val;
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
    n++;
  });
  return n;
}
function applyToAll(){
  ST={code:$('code').value.trim(),project:$('proj').value.trim(),client:$('client').value.trim(),date:$('date').value};
  localStorage.setItem(LS,JSON.stringify(ST));
  Object.keys(FRAMES).forEach(k=>{
    const d=docOf(k); if(!d) return;
    setField(d,FRAMES[k].code,ST.code);
    setField(d,FRAMES[k].proj,ST.project);
    setField(d,FRAMES[k].client,ST.client);
    setField(d,FRAMES[k].date,ST.date);
  });
  renderSummary();
  updateMini();
  flash('الكود وبيانات العينة اتكتبوا في التبويبات');
}
function onCode(){ ST.code=$('code').value.trim(); applyToAll(); }
function onMeta(){ applyToAll(); }

/* ── طي/فتح شريط بيانات العينة ── */
function updateMini(){
  const c=$('code')?$('code').value.trim():'';
  const mc=$('miniCode'); if(mc) mc.textContent=c||'—';
  const parts=[];
  if($('proj')&&$('proj').value.trim()) parts.push($('proj').value.trim());
  if($('client')&&$('client').value.trim()) parts.push($('client').value.trim());
  if($('date')&&$('date').value) parts.push($('date').value);
  const mm=$('miniMeta'); if(mm) mm.textContent=parts.join(' · ');
}
function toggleBar(force){
  const cur=document.body.classList.contains('bar-collapsed');
  const col=(typeof force==='boolean')?force:!cur;
  document.body.classList.toggle('bar-collapsed',col);
  const b=$('barToggle'); if(b) b.textContent=col?'▴ بيانات العينة':'▾ إخفاء البيانات';
  try{ localStorage.setItem(LS+'_bar',col?'1':'0'); }catch(e){}
  updateMini();
}

/* ── قراءة نتائج كل تبويب من داخل المنصات نفسها ── */
function numOf(txt){
  if(txt===null||txt===undefined) return NaN;
  const m=String(txt).replace(/[^\d.\-]/g,' ');
  const v=parseFloat(m);
  return isFinite(v)?v:NaN;
}
function readGradation(){
  const d=docOf('gradation'); if(!d) return null;
  const w=d.defaultView||{};
  const out={rows:[],p4:NaN,p200:NaN,p10:NaN,p40:NaN,cu:NaN,cc:NaN,d10:NaN,d30:NaN,d60:NaN,uscs:'',uscsName:'',aashto:'',gi:''};
  /* 1) جدول الملخص — وضع Double Sieve و Single Sieve */
  const rows=[];
  d.querySelectorAll('#summaryBody tr, #s1_summaryBody tr').forEach(tr=>{
    const td=tr.querySelectorAll('td');
    if(td.length<4) return;
    const mm=numOf(td[1].textContent), pass=numOf(td[3].textContent);
    if(isFinite(mm)&&isFinite(pass)) rows.push({mm,pass});
  });
  d.querySelectorAll('#ss_tbody tr').forEach(tr=>{
    const td=tr.querySelectorAll('td');
    if(td.length<5) return;
    const mm=numOf(td[1].textContent), pass=numOf(td[4].textContent);
    if(isFinite(mm)&&isFinite(pass)) rows.push({mm,pass});
  });
  if(!rows.some(r=>r.pass>0)) rows.length=0;   /* مفيش بيانات: كل النسب صفر */
  out.rows=rows;
  /* 2) دوال المنصة نفسها (أدق: تراعي قواعد الحذف والقص) */
  const apiPass=(mm)=>{
    const r=rows.find(x=>Math.abs(x.mm-mm)<0.001); if(r) return r.pass;
    const fns=['getCombinedPassing','s1_getCombinedPassing','ss_getPass'];
    for(const fn of fns){
      try{ if(typeof w[fn]==='function'){ const v=w[fn](mm); if(isFinite(v)) return v; } }catch(e){}
    }
    return NaN;
  };
  out.p4=apiPass(4.75); out.p200=apiPass(0.075); out.p10=apiPass(2); out.p40=apiPass(0.425);
  if(!rows.length && !(out.p4>0||out.p200>0||out.p10>0||out.p40>0)){ out.p4=out.p200=out.p10=out.p40=NaN; }
  const g=ids=>{ for(const id of ids){ const e=d.getElementById(id); const v=e?numOf(e.textContent):NaN; if(isFinite(v)) return v; } return NaN; };
  out.p19=apiPass(19);
  out.d10=g(['d10_val','s1_d10_val','ss_d10']); out.d30=g(['d30_val','s1_d30_val','ss_d30']); out.d60=g(['d60_val','s1_d60_val','ss_d60']);
  out.cu=g(['cu_val','s1_cu_val','ss_cu']); out.cc=g(['cc_val','s1_cc_val','ss_cc']);
  /* استنتاج D10/D30/D60 من النسب لو المنصة مش عارضاهم */
  const dx=(pct)=>{
    const arr=rows.filter(r=>isFinite(r.pass)&&r.pass>0&&r.mm>0).slice().sort((x,y)=>x.mm-y.mm);
    for(let i=0;i<arr.length-1;i++){
      const a1=arr[i], b1=arr[i+1];
      if(a1.pass<=pct && b1.pass>=pct && b1.pass>a1.pass){
        const t=(pct-a1.pass)/(b1.pass-a1.pass);
        return Math.pow(10, Math.log10(a1.mm)+t*(Math.log10(b1.mm)-Math.log10(a1.mm)));
      }
    }
    return NaN;
  };
  if(!isFinite(out.d10)) out.d10=dx(10);
  if(!isFinite(out.d30)) out.d30=dx(30);
  if(!isFinite(out.d60)) out.d60=dx(60);
  if(!isFinite(out.cu)&&isFinite(out.d10)&&out.d10>0&&isFinite(out.d60)) out.cu=out.d60/out.d10;
  if(!isFinite(out.cc)&&isFinite(out.d10)&&out.d10>0&&isFinite(out.d30)&&isFinite(out.d60)&&out.d60>0) out.cc=(out.d30*out.d30)/(out.d60*out.d10);
  /* 3) التصنيف: بنستخدم دوال المنصة نفسها (D2487 / M145) — نفس النتيجة في أي وضع */
  const valOf=ids=>{ for(const id of ids){ const e=d.getElementById(id); if(!e) continue; const v=numOf(e.value!==undefined?e.value:e.textContent); if(isFinite(v)) return v; } return NaN; };
  const ll=valOf(['ll','ss_ll']), pl=valOf(['pl','ss_pl']);
  out.ll=ll; out.pl=pl;
  const getter=mm=>apiPass(mm);
  try{
    if(typeof w.uscsClassify==='function'&&isFinite(out.p200)){
      const u=w.uscsClassify({p200:out.p200,p4:out.p4,ll:ll,pl:pl,isNP:false,peat:false,Cu:out.cu,Cc:out.cc});
      if(u&&u.symbol){ out.uscs=u.symbol; out.uscsName=u.name||''; }
    }
  }catch(e){}
  if(!out.uscs){ let u=cls('#classResultBox'); if(!u.sym) u=cls('#s1_classResultBox'); out.uscs=u.sym||''; out.uscsName=u.name||''; }
  try{
    if(typeof w.classifyAASHTO==='function'&&isFinite(out.p200)){
      const t=w.classifyAASHTO(getter,ll,pl,false);
      if(t&&t.symbol&&t.symbol!=='—'){ out.aashto=t.symbol; out.aashtoName=t.name||''; out.gi=(t.gi==='—'?'':String(t.gi)); }
    }
  }catch(e){}
  if(!out.aashto){
    const a2=cls('#aashtoResultBox'); const a3=(a2&&a2.sym)?a2:cls('#s1_aashtoResultBox');
    out.aashto=(a3&&a3.sym)||'';
    const giEl=d.querySelector('#aashtoResultBox')||d.querySelector('#s1_aashtoResultBox');
    if(giEl){ const m=giEl.textContent.match(/GI\s*=\s*(\d+)/); out.gi=m?m[1]:''; }
  }
  return out;
}
function readAtterberg(){
  const d=docOf('atterberg'); if(!d) return null;
  const txt=id=>{ const e=d.getElementById(id); return e?e.textContent.trim():''; };
  return {ll:numOf(txt('llResultDisplay')),pl:numOf(txt('rpt_PL')),pi:numOf(txt('rpt_PI')),
          llRaw:txt('llResultDisplay')};
}
function readProctor(){
  const d=docOf('proctor'); if(!d) return null;
  const pick=(id)=>{ const e=d.getElementById(id); return e?e.textContent.trim():''; };
  const r=pick('resultBox1557')||pick('resultBox698');
  const rc=pick('resultBoxCorrected1557')||pick('resultBoxCorrected698');
  const grab=(s,re)=>{ const m=String(s).match(re); return m?numOf(m[1]):NaN; };
  const mdd=grab(r,/(?:MDD|أقصى كثافة[^0-9]*)\s*[:=]?\s*([\d.]+)/i);
  const omc=grab(r,/(?:OMC|الرطوبة المثلى[^0-9]*)\s*[:=]?\s*([\d.]+)/i);
  return {mdd,omc,mddCorr:grab(rc,/([\d.]+)/),raw:r,rawCorr:rc};
}
/* ── تمرير البيانات بين التبويبات (تدفق العمل) ──
   1) أتربيرج ← التدرج: LL و PL يدخلوا التدرج فيطلع التصنيف كامل
   2) التدرج + أتربيرج ← البروكتور: نسبة الخشن والنااعم والتصنيف
*/
function syncChain(){
  const dg=docOf('gradation'), da=docOf('atterberg'), dp=docOf('proctor');
  let did=[];
  /* 1) أتربيرج ← التدرج */
  const a=readAtterberg();
  if(dg&&a&&isFinite(a.ll)){
    setField(dg,['ll','ss_ll'],String(a.ll));
    if(isFinite(a.pl)) setField(dg,['pl','ss_pl'],String(a.pl));
    try{ if(typeof dg.defaultView.calculate==='function') dg.defaultView.calculate(); did.push('LL/PL للتدرج'); }catch(e){}
  }
  /* 2) التدرج ← البروكتور */
  const g=readGradation();
  if(dp&&g&&isFinite(g.p200)){
    const pass19=isFinite(g.p19)?g.p19:(()=>{ const r=g.rows.find(x=>Math.abs(x.mm-19)<0.001); return r?r.pass:NaN; })();
    const pc=isFinite(pass19)?(100-pass19):NaN;
    ['1557','698'].forEach(p=>{
      if(isFinite(pc)){ setField(dp,['percentRetained34in'+p],pc.toFixed(1)); setField(dp,['pcVal'+p],pc.toFixed(1)); }
      setField(dp,['percentPassingNo200'+p],g.p200.toFixed(1));
      setField(dp,['pfVal'+p],g.p200.toFixed(1));
      if(a&&isFinite(a.ll)) setField(dp,['liquidLimit'+p],String(Math.round(a.ll)));
      if(a&&isFinite(a.pi)) setField(dp,['plasticityIndex'+p],String(Math.round(a.pi)));
      if(g.uscs) setField(dp,['soilClassification'+p],g.uscs+(g.uscsName?(' - '+g.uscsName):''));
      if(g.aashto) setField(dp,['aashtoClass'+p],g.aashto);
      try{ if(typeof dp.defaultView.calcAll==='function') dp.defaultView.calcAll(p); }catch(e){}
    });
    did.push('نسب التدرج للبروكتور');
  }
  refreshResults();
  flash(did.length?('تمت المزامنة: '+did.join(' · ')):'مفيش بيانات كفاية للمزامنة');
}
function refreshResults(){
  const g=readGradation(), a=readAtterberg(), p=readProctor();
  const bridge={code:ST.code,project:ST.project,client:ST.client,date:ST.date,
                grad:g?{p4:g.p4,p200:g.p200,p10:g.p10,p40:g.p40,cu:g.cu,cc:g.cc,d10:g.d10,d30:g.d30,d60:g.d60,
                        uscs:g.uscs,uscsName:g.uscsName,aashto:g.aashto,gi:g.gi}:null,
                att:a?{ll:a.ll,pl:a.pl,pi:a.pi}:null,
                proc:p?{mdd:p.mdd,omc:p.omc,mddCorr:p.mddCorr}:null};
  localStorage.setItem(BRIDGE,JSON.stringify(bridge));
  window.__RES={g,a,p};
  renderSummary();
  try{ const cf=$('f-classification'); if(cf&&cf.contentWindow) cf.contentWindow.postMessage({type:'bridge'},'*'); }catch(e){}
}
function renderSummary(){
  const R=window.__RES||{};
  const g=R.g,a=R.a,p=R.p;
  $('sumCode').textContent=ST.code?('كود العينة: '+ST.code):'مفيش كود';
  const parts=[];
  if(ST.project) parts.push('المشروع: '+ST.project);
  if(ST.client) parts.push('العميل: '+ST.client);
  if(ST.date) parts.push('التاريخ: '+ST.date);
  $('sumMeta').textContent=parts.length?parts.join('  ·  '):'اكتب بيانات العينة فوق';
  const rows=[
    {t:'gradation',nm:'التدرج D6913',
     vals:(g&&isFinite(g.p200))?[['مار No.4',fmt(g.p4,1)+'%'],['مار No.200',fmt(g.p200,1)+'%'],['Cu',fmt(g.cu,2)],['Cc',fmt(g.cc,2)]]:null},
    {t:'atterberg',nm:'أتربيرج D4318',
     vals:(a&&isFinite(a.ll))?[['LL',fmt(a.ll,1)],['PL',fmt(a.pl,1)],['PI',fmt(a.pi,1)]]:null},
    {t:'proctor',nm:'البروكتور D1557/D698',
     vals:(p&&isFinite(p.mdd))?[['MDD',fmt(p.mdd,3)],['OMC',fmt(p.omc,1)+'%'],['مصححة',fmt(p.mddCorr,3)]]:null},
    {t:'classification',nm:'التصنيف D2487 / M145',
     vals:(g&&g.uscs)?[['USCS',g.uscs],['AASHTO',g.aashto||'—'],['GI',g.gi||'—']]:null}
  ];
  $('sumRows').innerHTML=rows.map(r=>
    '<div class="row'+(r.vals?' done':'')+'">'+
      '<div class="nm">'+r.nm+'</div>'+
      '<div class="vals">'+(r.vals?r.vals.map(v=>'<span>'+v[0]+' <b>'+v[1]+'</b></span>').join(''):'<span class="mut">لسه مفيش نتيجة — افتح التبويب واحسب</span>')+'</div>'+
      '<div class="ract"><span class="pill '+(r.vals?'g':'')+'">'+(r.vals?'محسوب':'ناقص')+'</span>'+
        '<button class="btn" onclick="show(\''+r.t+'\')">افتح</button></div>'+
    '</div>').join('');
  $('sumNote').textContent=(g||a||p)?'لو النتيجة مش ظاهرة، اضغط «تحديث النتائج» بعد ما تحسب في التبويب.':'اكتب كود العينة فوق واضغط «تطبيق على التبويبات»، وبعدها اشتغل في أي تبويب وارجع هنا واضغط «تحديث النتائج».';
}
function fmt(n,d){ return (typeof n==='number'&&isFinite(n)?Number(n).toFixed(d):'—'); }

function show(t){
  document.querySelectorAll('.pane').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('active',b.dataset.t===t));
  const pane=$('p-'+t); if(pane) pane.classList.add('active');
  if(t!=='summary') setTimeout(refreshResults,150);
}
/* ── الطباعة ──
   Chrome بيعمل print() على الصفحة الأم لو اتنادت من iframe، فالطباعة بتتم
   في نافذة مستقلة فيها نسخة من تبويب المنصة نفسه (بالحقول والقيم الحالية)
   من غير شريط المنصة. */
const RECALC={
  gradation:['calculate','s1_calculate','ss_calculate'],
  atterberg:['calcPL','updateReport'],
  proctor:[['calcAll','1557'],['calcAll','698']],
  classification:[]
};
function buildPrintHTML(t){
  const f=$(FRAMES[t]?FRAMES[t].el:'f-classification');
  const src=f&&f.contentDocument;
  if(!src||!src.documentElement) return null;
  const clone=src.documentElement.cloneNode(true);
  /* 1) نسخ قيم الحقول كـ attributes */
  const live=src.querySelectorAll('input,textarea,select');
  const cl=clone.querySelectorAll('input,textarea,select');
  live.forEach((el,i)=>{
    const c=cl[i]; if(!c) return;
    if(el.type==='checkbox'||el.type==='radio'){
      if(el.checked) c.setAttribute('checked','checked'); else c.removeAttribute('checked');
    }else if(el.tagName==='SELECT'){
      c.querySelectorAll('option').forEach(o=>{ if(o.value===el.value) o.setAttribute('selected','selected'); else o.removeAttribute('selected'); });
    }else{
      c.setAttribute('value', el.value);
    }
  });
  /* 2) الرسومات canvas تتحول صور عشان تطلع في الطباعة */
  const liveCanvas=src.querySelectorAll('canvas');
  const clCanvas=clone.querySelectorAll('canvas');
  liveCanvas.forEach((cv,i)=>{
    const c=clCanvas[i]; if(!c) return;
    try{
      const img=src.createElement('img');
      img.src=cv.toDataURL('image/png');
      img.style.cssText=c.getAttribute('style')||'';
      img.width=cv.width; img.height=cv.height;
      if(c.parentNode) c.parentNode.replaceChild(img,c);
    }catch(e){}
  });
  /* 3) بدون سكربتات: نسخة ثابتة من الشكل اللي على الشاشة بالظبط */
  clone.querySelectorAll('script').forEach(s2=>s2.remove());
  /* 4) أساس للملفات النسبية */
  try{
    const base=src.createElement('base');
    base.href=new URL('.', f.src).href;
    const head=clone.querySelector('head');
    if(head) head.insertBefore(base, head.firstChild);
  }catch(e){}
  return '<!doctype html>'+clone.outerHTML;
}
function buildPrintWindow(t){
  const html=buildPrintHTML(t);
  if(!html) return null;
  const w=window.open('','_print_'+t,'width=1100,height=820,menubar=yes,toolbar=yes,scrollbars=yes');
  if(!w) return null;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return w;
}
function printTabFor(t){
  const w=buildPrintWindow(t);
  if(!w){ alert('المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة للموقع ده.'); return; }
  setTimeout(()=>{
    const fns=RECALC[t]||[];
    fns.forEach(fn=>{
      try{
        if(Array.isArray(fn)){ if(typeof w[fn[0]]==='function') w[fn[0]](fn[1]); }
        else if(typeof w[fn]==='function') w[fn]();
      }catch(e){}
    });
    setTimeout(()=>{ try{ w.focus(); w.print(); }catch(e){} }, 700);
  }, 900);
}
function printTab(){
  const active=document.querySelector('#tabs button.active');
  const t=active?active.dataset.t:'summary';
  if(t==='summary'){ window.print(); return; }
  printTabFor(t);
}
function flash(msg){
  const d=document.createElement('div');
  d.textContent=msg;
  d.style.cssText='position:fixed;bottom:16px;left:16px;background:#1f8a5f;color:#fff;padding:9px 15px;border-radius:9px;font-size:12.5px;z-index:99;box-shadow:0 4px 14px rgba(0,0,0,.25)';
  document.body.appendChild(d); setTimeout(()=>d.remove(),2000);
}

/* ── بدء التشغيل ── */
(function init(){
  try{
    const s=JSON.parse(localStorage.getItem(LS)||'{}');
    if(s.code) $('code').value=s.code;
    if(s.project) $('proj').value=s.project;
    if(s.client) $('client').value=s.client;
    if(s.date) $('date').value=s.date;
    ST={code:s.code||'',project:s.project||'',client:s.client||'',date:s.date||''};
  }catch(e){}
  if(!$('date').value){
    const d=new Date();
    $('date').value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  renderSummary();
  /* الشريط: مطوي على الموبايل افتراضياً، ومفتوح على الكمبيوتر */
  let barPref=null; try{ barPref=localStorage.getItem(LS+'_bar'); }catch(e){}
  const isMobile=window.matchMedia('(max-width:640px)').matches;
  toggleBar(isMobile ? (barPref==='0'?false:true) : (barPref==='1'));
  updateMini();
  const h=(location.hash||'').replace('#','');
  if(h&&['summary','gradation','atterberg','proctor','classification'].indexOf(h)>=0) show(h);
  const frames=['f-gradation','f-atterberg','f-proctor','f-classification'];
  const idToTab={'f-gradation':'gradation','f-atterberg':'atterberg','f-proctor':'proctor','f-classification':'classification'};
  let left=frames.length;
  frames.forEach(id=>{
    const f=$(id);
    f.addEventListener('load',()=>{
      /* أي زرار طباعة جوه المنصة نفسها يطبع نسختها هي (مش صفحة المنصة الموحدة) */
      try{ f.contentWindow.print=function(){ printTabFor(idToTab[id]); }; }catch(e){}
      if(ST.code||ST.project||ST.client||ST.date) setTimeout(applyToAll,200);
      left--;
      if(left===0) setTimeout(refreshResults,400);
    });
  });
  setInterval(()=>{ if(document.querySelector('#tabs button.active')?.dataset.t==='summary') refreshResults(); },4000);
})();
