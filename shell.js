/* ══════════════════════════════════════════════════════════════════
   قشرة المنصة: شريط التبويبات + كود العينة المشترك
   التبويبات 2 و3 و4 هي منصات محمد الأصلية بالحرف (ملفات منسوخة كما هي)
   ══════════════════════════════════════════════════════════════════ */
const LS='qlp_state_v1';
const BRIDGE='qlp_bridge_v1';

let ST={code:'',project:'',client:'',date:'',testDate:'',tech:'',consultant:'',show:{}};
/* الاختبارات المطلوبة: 1 = مطلوب، 0 = مش مطلوب (مايتحسبش ناقص ومايمنعش حاجة) */
let REQ={g:1,a:1,p:1,c:1};
const REQ_IDS={g:['rq-g','sq-g'],a:['rq-a','sq-a'],p:['rq-p','sq-p'],c:['rq-c','sq-c']};
function syncReqUI(){
  Object.keys(REQ_IDS).forEach(k=>REQ_IDS[k].forEach(id=>{ const el=document.getElementById(id); if(el) el.checked=!!REQ[k]; }));
}
function saveReq(){ ST.req={g:REQ.g,a:REQ.a,p:REQ.p,c:REQ.c}; try{ localStorage.setItem(LS,JSON.stringify(ST)); }catch(e){} }
function setReq(k,on){
  REQ[k]=on?1:0;
  syncReqUI(); saveReq();
  clearMarks();
  refreshResults();
  if($('p-log')&&$('p-log').classList.contains('active')) renderLog();
}

const FRAMES={
  gradation:{el:'f-gradation',code:['sampleNo'],proj:['projectName'],client:['clientName'],
             date:['sampleDate','testDate']},
  atterberg:{el:'f-atterberg',code:['sampleId'],proj:['projName'],client:['clientName'],
             date:['sampleDate','testDate']},
  proctor:{el:'f-proctor',code:['sampleNo1557','sampleNo698'],proj:['projectName1557','projectName698'],
           client:['clientName1557','clientName698'],
           date:['testDate1557','testDate698','dateReceived1557','dateReceived698']},
  d854:{el:'f-d854',code:['sno'],proj:['projName854'],client:['clientName854'],date:['dr','dt']},
  c127:{el:'f-c127',code:['sno'],proj:['projName127'],client:['clientName127'],date:['dr','dt']}
};
/* تاريخ الاستلام / تاريخ الاختبار / اسم الفني: أسماء الحقول مختلفة في كل تبويب */
const META_IDS={
  gradation:{recv:['sampleDate'],test:['testDate'],tech:['technicianName'],consultant:['consultant']},
  atterberg:{recv:['sampleDate'],test:['testDate'],tech:['techName'],consultant:['consultant']},
  proctor:{recv:['dateReceived1557','dateReceived698'],test:['testDate1557','testDate698'],
           tech:['techName1557','techName698'],consultant:['consultantName1557','consultantName698']},
  d854:{recv:['dr'],test:['dt'],tech:['tech'],consultant:['consultant']},
  c127:{recv:['dr'],test:['dt'],tech:['tech'],consultant:['consultant']}
};
Object.keys(META_IDS).forEach(function(k){
  if(!FRAMES[k]) return;
  FRAMES[k].recv=META_IDS[k].recv; FRAMES[k].test=META_IDS[k].test; FRAMES[k].tech=META_IDS[k].tech;
  FRAMES[k].consultant=META_IDS[k].consultant;
});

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
function applyToAll(quiet){
  const show=Object.assign({},ST.show||{});
  ST={code:$('code').value.trim(),project:$('proj').value.trim(),client:$('client').value.trim(),date:$('date').value,
      testDate:($('testDate')?$('testDate').value:''), tech:($('techName')?$('techName').value.trim():''),
      consultant:($('consultant')?$('consultant').value.trim():''),
      show:show, req:{g:REQ.g,a:REQ.a,p:REQ.p,c:REQ.c}};
  localStorage.setItem(LS,JSON.stringify(ST));
  Object.keys(FRAMES).forEach(k=>{
    if(show[k]===false) return;                    /* التبويب ده مش مختار في «تظهر في» */
    const d=docOf(k); if(!d) return;
    setField(d,FRAMES[k].code,ST.code);
    setField(d,FRAMES[k].proj,ST.project);
    setField(d,FRAMES[k].client,ST.client);
    setField(d,FRAMES[k].date,ST.date);
    if(FRAMES[k].recv) setField(d,FRAMES[k].recv,ST.date);
    if(FRAMES[k].test) setField(d,FRAMES[k].test,ST.testDate);
    if(FRAMES[k].tech) setField(d,FRAMES[k].tech,ST.tech);
    if(FRAMES[k].consultant) setField(d,FRAMES[k].consultant,ST.consultant);
  });
  renderSummary();
  updateMini();
  if(!quiet) flash('الكود وبيانات العينة اتكتبوا في التبويبات');
}
function onCode(){ ST.code=$('code').value.trim(); clearMarks(); applyToAll(); try{ renderFormPhoto(); }catch(e){} }
function onMeta(){ clearMarks(); applyToAll(); try{ renderFormPhoto(); }catch(e){} }
function onEnv(){ clearMarks(); applyToAll(); }
/* بيستدعيه لينك «عدّل بيانات العينة» اللي جوه التبويبات: يفتح الشريط فوق ويركّز على كود العينة */
function openSampleBar(){
  try{ document.body.classList.remove('bar-collapsed'); }catch(e){}
  try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){ window.scrollTo(0,0); }
  setTimeout(function(){ var c=$('code'); if(c){ try{ c.focus(); if(c.select) c.select(); }catch(e){} } },300);
}
/* «تظهر في»: أي تبويبات تاخد بيانات المشروع والكود والظروف البيئية */
function setShowTab(t,on){
  ST.show=Object.assign({},ST.show||{}); ST.show[t]=!!on;
  clearMarks(); applyToAll();
  flash(on?('هتظهر في تبويب «'+TAB_NAME[t]+'»'):('مش هتظهر في تبويب «'+TAB_NAME[t]+'»'));
}
const TAB_NAME={gradation:'التدرج',atterberg:'أتربيرج',proctor:'البروكتور',d854:'D854',c127:'C127'};
function syncShowUI(){
  document.querySelectorAll('[data-show]').forEach(function(el){
    const t=el.getAttribute('data-show');
    el.checked=(ST.show&&ST.show[t]===false)?false:true;
  });
}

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
  const cls=sel=>{
    const el=d.querySelector(sel);
    if(!el) return {sym:'',name:''};
    const b=el.querySelector('.class-badge'), n=el.querySelector('.class-name');
    if(b) return {sym:(b.textContent||'').trim(), name:n?(n.textContent||'').trim():''};
    const t=(el.textContent||'').trim();
    return {sym:'', name:t};
  };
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
  /* صندوق النتيجة في منصة البروكتور بيحط كل رقم في span.rb-val
     (الكثافة الجافة القصوى، وبعدها الرطوبة المثلى) — مش نص «MDD = ...» */
  const boxVals=id=>{
    const el=d.getElementById(id); if(!el) return [NaN,NaN];
    const v=[...el.querySelectorAll('.rb-val')].map(x=>numOf(x.textContent));
    return [isFinite(v[0])?v[0]:NaN, isFinite(v[1])?v[1]:NaN];
  };
  const main=[NaN,NaN];
  for(const p of ['1557','698']){
    const v=boxVals('resultBox'+p);
    if(isFinite(v[0])){ main[0]=v[0]; main[1]=v[1]; break; }
  }
  let corr=[NaN,NaN];
  for(const p of ['1557','698']){
    const v=boxVals('resultBoxCorrected'+p);
    if(isFinite(v[0])){ corr=v; break; }
  }
  const raw=(d.getElementById('resultBox1557')||{}).textContent||'';
  return {mdd:main[0], omc:main[1], mddCorr:corr[0], omcCorr:corr[1], raw:raw};
}
/* G@20 من D854 لمنحنى التشبع، وOD من C127 لتصحيح D4718 */
function readSG20(){
  try{ const d=docOf('d854'); if(!d) return NaN;
    const e=d.getElementById('rG'); return e?numOf(e.textContent):NaN; }catch(e){ return NaN; }
}
function readAggOD(){
  try{ const d=docOf('c127'); if(!d) return NaN;
    const e=d.getElementById('rOD'); return e?numOf(e.textContent):NaN; }catch(e){ return NaN; }
}
/* ══════════════════ ربط التبويبات ببعضها ══════════════════
   كل رقم بيتكرر في أكتر من تبويب بيتسحب من مصدره:
   1) أتربيرج D4318 ← التدرج D6913 (LL و PL)
   2) التدرج D6913 ← البروكتور D1557/D698 (Pc بتاعة تصحيح D4718 حسب منخل الطريقة،
      والمار No.200، والتصنيف، و LL/PI)
   3) التدرج + أتربيرج ← التصنيف (عن طريق qlp_bridge_v1)
   القاعدة: الرقم اللي المستخدم كتبه بإيده مانلمسوش. الرقم اللي سحبناه إحنا بنحدّثه
   لما المصدر يتغير. زرار «مزامنة بين التبويبات» بيفرض السحب (force). */
const PC_SIEVE={
  A:{mm:4.75,label:'No. 4 (4.75 مم)'},
  B:{mm:9.5, label:'3/8 بوصة (9.5 مم)'},
  C:{mm:19,  label:'3/4 بوصة (19 مم)'}
};
/* نفس افتراضي منصة البروكتور: 1557 = C و 698 = A */
const PROC_METHOD_DEFAULT={'1557':'C','698':'A'};
function procMethod(dp,p){
  let v='';
  try{ const el=dp.getElementById('compactionMethod'+p); v=el?String(el.value||'').trim().toUpperCase():''; }catch(e){}
  return PC_SIEVE[v]?v:(PROC_METHOD_DEFAULT[String(p)]||'C');
}
/* نسبة المار من منخل معيّن حسب التدرج المحسوب في التبويب */
function gradPassing(g,mm){
  if(!g) return NaN;
  if(Array.isArray(g.rows)){
    const r=g.rows.find(x=>isFinite(x.mm)&&Math.abs(x.mm-mm)<0.02);
    if(r&&isFinite(r.pass)) return r.pass;
  }
  if(Math.abs(mm-4.75)<0.01&&isFinite(g.p4)) return g.p4;
  if(Math.abs(mm-19)<0.01&&isFinite(g.p19)) return g.p19;
  return NaN;
}
/* بيكتب رقم مسحوب من تبويب تاني، ويسيبه لو المستخدم عدّله بإيده */
function autoSet(doc,id,val,force){
  if(!doc) return false;
  const el=doc.getElementById(id); if(!el) return false;
  const v=String(val==null?'':val).trim();
  if(v==='') return false;
  const cur=String(el.value==null?'':el.value).trim();
  const auto=(el.dataset&&el.dataset.auto!=null)?String(el.dataset.auto):'';
  if(!force && cur!=='' && cur!==auto) return false;      /* مكتوب بإيده — مانلمسوش */
  if(cur===v){ if(el.dataset) el.dataset.auto=v; return false; }
  el.value=v;
  if(el.dataset) el.dataset.auto=v;
  try{ el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
  return true;
}
/* سطر صغير تحت الخانة يقول الرقم جاي منين */
function linkNote(doc,id,host,text,after){
  if(!doc||!host||!host.parentNode) return;
  let el=doc.getElementById(id);
  if(!el){
    el=doc.createElement('div'); el.id=id;
    el.style.cssText='font-size:11px;line-height:1.65;margin:6px 0 0;padding:5px 8px;border-radius:6px;background:#eef4ff;border:1px solid #cddcf5;color:#1b3a6b;font-weight:700';
    if(after) host.parentNode.insertBefore(el,host.nextSibling);
    else host.parentNode.insertBefore(el,host);
  }
  if(el.textContent!==text) el.textContent=text;
}
function syncLinks(force){
  const dg=docOf('gradation'), dp=docOf('proctor');
  let dc=null;
  try{ const cf=$('f-classification'); dc=(cf&&cf.contentDocument&&cf.contentDocument.body)?cf.contentDocument:null; }catch(e){}
  const did=[];
  const a=readAtterberg(), g=readGradation();
  /* 1) أتربيرج ← التدرج */
  if(dg&&a&&isFinite(a.ll)){
    let n=0;
    if(autoSet(dg,'ll',a.ll,force)) n++;
    if(isFinite(a.pl)&&autoSet(dg,'pl',a.pl,force)) n++;
    if(autoSet(dg,'ss_ll',a.ll,force)) n++;
    if(isFinite(a.pl)&&autoSet(dg,'ss_pl',a.pl,force)) n++;
    if(n) did.push('LL/PL للتدرج');
  }
  if(dg){
    const host=dg.getElementById('ll')?dg.getElementById('ll').closest('.seg'):null;
    const hasLL=!!(a&&isFinite(a.ll));
    if(host) linkNote(dg,'qlpNoteLL',host,hasLL
      ? '🔗 حد السيولة LL وحد اللدونة PL مسحوبين أوتوماتيك من تبويب أتربيرج D4318 — تقدر تعدّلهم بإيدك هنا.'
      : '🔗 حد السيولة LL وحد اللدونة PL بيتسحبوا أوتوماتيك من تبويب أتربيرج D4318 أول ما تحسبهم هناك.','after');
  }
  /* 2) التدرج ← البروكتور (بما فيه تصحيح D4718) */
  if(dp&&g&&isFinite(g.p200)){
    let n=0;
    ['1557','698'].forEach(p=>{
      const method=procMethod(dp,p), sv=PC_SIEVE[method];
      const pass=gradPassing(g,sv.mm);
      const pc=isFinite(pass)?Math.round((100-pass)*10)/10:NaN;
      if(isFinite(pc)&&autoSet(dp,'pcVal'+p,pc.toFixed(1),force)) n++;
      const gmOD=readAggOD();
      if(isFinite(gmOD)&&autoSet(dp,'gmVal'+p,gmOD.toFixed(2),force)) n++;
      const gs20=readSG20();
      if(isFinite(gs20)&&autoSet(dp,'gsValue'+p,gs20.toFixed(2),force)) n++;
      const pass19=gradPassing(g,19);
      if(isFinite(pass19)) autoSet(dp,'percentRetained34in'+p,(100-pass19).toFixed(1),force);
      autoSet(dp,'percentPassingNo200'+p,g.p200.toFixed(1),force);
      if(a&&isFinite(a.ll)) autoSet(dp,'liquidLimit'+p,String(Math.round(a.ll)),force);
      if(a&&isFinite(a.pi)) autoSet(dp,'plasticityIndex'+p,String(Math.round(a.pi)),force);
      if(g.uscs&&g.uscs!=='—') autoSet(dp,'soilClassification'+p,g.uscs+(g.uscsName?(' - '+g.uscsName):''),force);
      if(g.aashto&&g.aashto!=='—') autoSet(dp,'aashtoClass'+p,g.aashto,force);
      /* سطر المصدر تحت جدول تصحيح D4718 */
      const tb=dp.getElementById('d4718Table'+p);
      const pcEl=dp.getElementById('pcVal'+p);
      const cur=pcEl?String(pcEl.value||'').trim():'';
      const auto=(pcEl&&pcEl.dataset&&pcEl.dataset.auto!=null)?String(pcEl.dataset.auto):'';
      const manual=(cur!==''&&cur!==auto);
      let msg;
      if(!isFinite(pc)){
        msg='مفيش تدرج محسوب للعينة دي — اكتب Pc بإيدك. منخل التصحيح للطريقة '+method+' هو '+sv.label+'.';
      }else if(manual){
        msg='Pc = '+cur+'% مكتوبة بإيدك. اللي جاي من التدرج (المار من '+sv.label+') = '+pass.toFixed(1)+'% يعني Pc = '+pc.toFixed(1)+'% — امسح الخانة لو عايز ترجع لرقم التدرج.';
      }else{
        msg='Pc مسحوبة من تدرج العينة '+(ST.code||'(بدون كود)')+': المار من '+sv.label+' = '+pass.toFixed(1)+'% ← المحجوز Pc = '+pc.toFixed(1)+'% ، والناعم Pf = '+(100-pc).toFixed(1)+'% (الطريقة '+method+'). تقدر تعدّلها بإيدك.';
      }
      if(tb) linkNote(dp,'qlpNotePc'+p,tb,'🔗 '+msg,'after');
    });
    if(n) did.push('نسب التدرج للبروكتور');
  }
  /* 3) سطر المصدر في تبويب التصنيف */
  if(dc&&dc.body){
    linkNote(dc,'qlpNoteCls',dc.body.firstChild,'🔗 الأرقام دي مسحوبة أوتوماتيك من تبويب التدرج D6913 (مار No.4 وNo.10 وNo.40 وNo.200 و Cu و Cc) ومن تبويب أتربيرج D4318 (LL و PL).','before');
  }
  return did;
}
/* زرار «مزامنة بين التبويبات»: بيفرض السحب حتى لو فيه رقم مكتوب بإيد المستخدم */
function syncChain(){
  const did=syncLinks(true);
  try{ recalcAll(); }catch(e){}
  refreshResults();
  flash(did.length?('تمت المزامنة: '+did.join(' · ')):'مفيش بيانات كفاية للمزامنة');
}
function refreshResults(){
  let g=null,a=null,p=null;
  /* أول حاجة: اسحب الأرقام اللي جاية من تبويب تاني (لو المصدر فيه بيانات) */
  try{ syncLinks(false); }catch(e){}
  try{ g=readGradation(); }catch(e){}
  try{ pushOversizeToD854(); }catch(e){}
  try{ a=readAtterberg(); }catch(e){}
  try{ p=readProctor(); }catch(e){}
  const bridge={code:ST.code,project:ST.project,client:ST.client,date:ST.date,
                grad:g?{p4:g.p4,p200:g.p200,p10:g.p10,p40:g.p40,cu:g.cu,cc:g.cc,d10:g.d10,d30:g.d30,d60:g.d60,
                        uscs:g.uscs,uscsName:g.uscsName,aashto:g.aashto,gi:g.gi}:null,
                att:a?{ll:a.ll,pl:a.pl,pi:a.pi}:null,
                proc:p?{mdd:p.mdd,omc:p.omc,mddCorr:p.mddCorr}:null};
  localStorage.setItem(BRIDGE,JSON.stringify(bridge));
  const cl0=readClassification();
  window.__RES={g,a,p,cls:cl0};
  renderSummary();
  try{ const cf=$('f-classification'); if(cf&&cf.contentWindow) cf.contentWindow.postMessage({type:'bridge'},'*'); }catch(e){}
  setTimeout(()=>{ try{ window.__RES.cls=readClassification(); renderSummary(); }catch(e){} },150);
}
/* ═══ الحساب الفوري ═══
   كل تبويب بيبلّغ هنا أول ما يحسب لوحده (QLPAuto في assets/autocalc.js)،
   فبنحدّث ملخص النتائج والتصنيف على طول بدل ما نستنى المؤقت.
   الحارس بيمنع أي تحديث متكرر مع نفسه. */
let _autoCalcT=null, _autoCalcBusy=false;
window.addEventListener('message', function(e){
  const d=e.data;
  if(!d || d.type!=='qlp-autocalc') return;
  if(_autoCalcBusy) return;
  clearTimeout(_autoCalcT);
  _autoCalcT=setTimeout(function(){
    _autoCalcBusy=true;
    try{ refreshResults(); }catch(err){}
    setTimeout(function(){ _autoCalcBusy=false; },700);
  },500);
});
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
    {k:'g',t:'gradation',nm:'التدرج D6913',
     vals:(g&&isFinite(g.p200))?[['مار No.4',fmt(g.p4,1)+'%'],['مار No.200',fmt(g.p200,1)+'%'],['Cu',fmt(g.cu,2)],['Cc',fmt(g.cc,2)]]:null},
    {k:'a',t:'atterberg',nm:'أتربيرج D4318',
     vals:(a&&isFinite(a.ll))?[['LL',fmt(a.ll,1)],['PL',fmt(a.pl,1)],['PI',fmt(a.pi,1)]]:null},
    {k:'p',t:'proctor',nm:'البروكتور D1557/D698',
     vals:(p&&isFinite(p.mdd))?[['MDD',fmt(p.mdd,3)],['OMC',fmt(p.omc,1)+'%'],['مصححة',fmt(p.mddCorr,3)]]:null},
    {k:'c',t:'classification',nm:'التصنيف D2487 / M145',
     vals:(R.cls&&(R.cls.uscs||R.cls.aashto))?[['USCS',R.cls.uscs||'—'],['AASHTO',R.cls.aashto||'—'],['GI',R.cls.gi||'—']]:null}
  ];
  $('sumRows').innerHTML=rows.map(r=>{
    const req=!!REQ[r.k];
    const cls=!req?' off':(r.vals?' done':'');
    const pill=!req?'<span class="pill nr">مش مطلوب</span>':(r.vals?'<span class="pill g">محسوب</span>':'<span class="pill warn">ناقص</span>');
    const vals=!req?'<span class="mut">مش مطلوب في العينة دي — علّم «'+r.nm.split(' ')[0]+'» من «الاختبارات المطلوبة» لو هيتحسب</span>'
                   :(r.vals?r.vals.map(v=>'<span>'+v[0]+' <b>'+v[1]+'</b></span>').join(''):'<span class="mut">لسه مفيش نتيجة — افتح التبويب واحسب</span>');
    return '<div class="row'+cls+'">'+
      '<div class="nm">'+r.nm+'</div>'+
      '<div class="vals">'+vals+'</div>'+
      '<div class="ract">'+pill+
        '<button class="btn" onclick="show(\''+r.t+'\')">افتح</button></div>'+
    '</div>';
  }).join('');
  $('sumNote').textContent=(g||a||p)?'لو النتيجة مش ظاهرة، اضغط «تحديث النتائج» بعد ما تحسب في التبويب.':'اكتب كود العينة فوق واضغط «تطبيق على التبويبات»، وبعدها اشتغل في أي تبويب وارجع هنا واضغط «تحديث النتائج».';
}
function fmt(n,d){ return (typeof n==='number'&&isFinite(n)?Number(n).toFixed(d):'—'); }

/* ═══ الشريطين يختفوا مع سكرول التبويب ═══
   الـiframe نفس الأصل، فبنربط scroll على contentWindow بتاعه مباشرة.
   أول ما ينزل أكتر من 40px الشريطين بيطلعوا بره والمساحة بتتقفل،
   وأول ما يرجع لأول التبويب بيرجعوا. */
var _barH=0,_barsHidden=false;
function _topwrap(){
  var w=document.getElementById('topwrap'); if(w) return w;
  var h=document.querySelector('header.bar'), n=document.querySelector('nav.tabs');
  if(!h||!n||!h.parentNode) return null;
  w=document.createElement('div'); w.id='topwrap';
  h.parentNode.insertBefore(w,h);
  w.appendChild(h); w.appendChild(n);
  return w;
}
function setBarsHidden(hide){
  var w=_topwrap(); if(!w) return;
  if(hide===_barsHidden) return;
  _barsHidden=!!hide;
  document.body.classList.toggle('bars-hidden',_barsHidden);
  if(_barsHidden){
    _barH=w.offsetHeight||_barH||0;
    w.style.height=_barH+'px';
    void w.offsetHeight;
    w.style.height='0px';
  }else{
    w.style.height=(_barH?_barH+'px':'auto');
    setTimeout(function(){ if(!_barsHidden) w.style.height='auto'; },240);
  }
}
function _hookTabScroll(f){
  try{
    var w=f&&f.contentWindow; if(!w||w.__qlBarHooked) return;
    w.__qlBarHooked=1;
    w.addEventListener('scroll',function(){
      var y=0;
      try{ y=w.scrollY||(w.document.documentElement&&w.document.documentElement.scrollTop)||(w.document.body&&w.document.body.scrollTop)||0; }catch(e){}
      if(y>40) setBarsHidden(true);
      else if(y<12) setBarsHidden(false);
    },{passive:true});
  }catch(e){}
}
function barsInit(){
  if(!_topwrap()) return;
  var hook=function(){ document.querySelectorAll('section.pane iframe').forEach(function(f){ _hookTabScroll(f); }); };
  hook();
  document.querySelectorAll('section.pane iframe').forEach(function(f){
    try{ f.addEventListener('load',function(){ _hookTabScroll(f); }); }catch(e){}
  });
  window.addEventListener('beforeprint',function(){ setBarsHidden(false); });
}
if(document.readyState!=='loading') setTimeout(barsInit,0); else document.addEventListener('DOMContentLoaded',barsInit);
function show(t){
  document.querySelectorAll('.pane').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('#tabs button').forEach(b=>{
    const on=(b.dataset.t===t);
    b.classList.toggle('active',on);
    if(on && b.scrollIntoView) { try{ b.scrollIntoView({inline:'center',block:'nearest'}); }catch(e){} }
  });
  const pane=$('p-'+t); if(pane) pane.classList.add('active');
  try{ setBarsHidden(false); var _f=pane&&pane.querySelector('iframe'); if(_f) _hookTabScroll(_f); }catch(e){}
  if(t==='log'){ renderLog(); try{ logStatusUI(); }catch(e){} }
  try{ renderFormPhoto(); }catch(e){}
  try{ renderPhotoDock(); }catch(e){}
  if(t!=='summary' && t!=='log') setTimeout(refreshResults,150);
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

/* ══════════════════ كليشيه المختبر (هيدر/فوتر للطباعة) ══════════════════ */
const LH_KEY='qlp_letterhead_v1';
let LH={h:null,f:null};
function lhReadLocal(){ try{ const o=JSON.parse(localStorage.getItem(LH_KEY)||'{}'); return {h:o.h||null,f:o.f||null}; }catch(e){ return {h:null,f:null}; } }
function lhRead(){ if(LH&&(LH.h||LH.f)) return {h:LH.h,f:LH.f}; return lhReadLocal(); }
function lhWriteLocal(o){ try{ localStorage.setItem(LH_KEY,JSON.stringify({h:o.h||null,f:o.f||null})); return true; }catch(e){ return false; } }
/* الحفظ: IndexedDB هو الأساس (بيشيل صور كبيرة)، وlocalStorage نسخة صغيرة للتوافق.
   لو المتصفح مش مدعوم بنرجع لـ localStorage زي الأول. */
function lhWrite(o){
  LH={h:o.h||null,f:o.f||null};
  renderLH();
  if(window.LHDB){
    window.LHDB.put('h',LH.h); window.LHDB.put('f',LH.f);
    lhWriteLocal(LH);          /* ممكن تفشل لو الصورة كبيرة — مش مشكلة، محفوظة في IndexedDB */
    window.LHDB.broadcast();
    return true;
  }
  if(!lhWriteLocal(LH)){ flash('الصور كبيرة على التخزين — جرّب صورة أصغر'); return false; }
  return true;
}
/* تحميل الصور المحفوظة عند فتح المنصة */
function lhInit(){
  LH=lhReadLocal();
  if(!window.LHDB){ renderLH(); return; }
  window.LHDB.init().then(function(){
    window.LHDB.all().then(function(st){
      if(st.h||st.f){ LH={h:st.h||null,f:st.f||null}; }
      else { if(LH.h) window.LHDB.put('h',LH.h); if(LH.f) window.LHDB.put('f',LH.f); }
      renderLH();
    });
    try{ if(window.BroadcastChannel){ const ch=new BroadcastChannel('qlp_lh'); ch.onmessage=function(){ lhReload(); }; } }catch(e){}
  });
}
function lhReload(){
  if(!window.LHDB) return;
  window.LHDB.all().then(function(st){ LH={h:st.h||null,f:st.f||null}; renderLH(); });
}
function lhClearAll(){
  if(!confirm('تمسح صور الكليشيه المحفوظة في المتصفح (هيدر وفوتر)؟')) return;
  LH={h:null,f:null};
  try{ localStorage.removeItem(LH_KEY); }catch(e){}
  if(window.LHDB){ window.LHDB.del('h'); window.LHDB.del('f'); window.LHDB.broadcast(); }
  renderLH(); flash('اتمسحت الصور المحفوظة');
}
function openLH(){ renderLH(); $('lhModal').classList.add('on'); }
function closeLH(){ $('lhModal').classList.remove('on'); }
function renderLH(){
  ['h','f'].forEach(k=>{
    const box=$('lhPrev-'+k); if(!box) return;
    box.innerHTML=LH[k]?'<img src="'+LH[k].src+'" alt="">':'مفيش صورة';
  });
  const st=$('lhStatus');
  if(st){
    const parts=[];
    parts.push(LH.h?'<b>هيدر محفوظ</b>':'هيدر: مفيش');
    parts.push(LH.f?'<b>فوتر محفوظ</b>':'فوتر: مفيش');
    st.innerHTML=parts.join(' · ');
  }
}
/* تقليل حجم الصورة قبل التخزين (أقصى عرض 1800px، JPEG) */
function lhPick(input,which){
  const file=input.files&&input.files[0];
  if(!file) return;
  if(!/^image\//.test(file.type)){ flash('اختار صورة (JPG أو PNG)'); return; }
  const fr=new FileReader();
  fr.onload=()=>{
    const im=new Image();
    im.onload=()=>{
      const maxW=1800;
      const scale=Math.min(1, maxW/im.naturalWidth);
      const w=Math.round(im.naturalWidth*scale), h=Math.round(im.naturalHeight*scale);
      const cv=document.createElement('canvas'); cv.width=w; cv.height=h;
      const ctx=cv.getContext('2d');
      ctx.fillStyle='#fff'; ctx.fillRect(0,0,w,h);
      ctx.drawImage(im,0,0,w,h);
      let src;
      try{ src=cv.toDataURL('image/jpeg',0.85); }catch(e){ src=fr.result; }
      const o=lhRead(); o[which]={src:src,w:im.naturalWidth,h:im.naturalHeight};
      if(lhWrite(o)){ renderLH(); flash(which==='h'?'اتحفظت صورة الهيدر':'اتحفظت صورة الفوتر'); }
    };
    im.onerror=()=>flash('الصورة مش مقروءة');
    im.src=fr.result;
  };
  fr.readAsDataURL(file);
  input.value='';
}
function lhClear(which){
  const o=lhRead(); o[which]=null;
  if(lhWrite(o)){ renderLH(); flash('اتشالت الصورة'); }
}
if(document.readyState!=='loading') setTimeout(lhInit,0); else document.addEventListener('DOMContentLoaded',lhInit);
/* الكليشيه: الهيدر في thead والفوتر في tfoot — كده بيتكرروا على كل صفحة
   من غير ما يغطوا أي بيانات (الجدول بيحجز مساحتهم في كل صفحة). */
/* سكربت واحد لكل التقارير: لو الكليشيه زوّد صفحة، صغّر محتوى التقرير بس (الهيدر والفوتر بحجمهم)
   الهدف: نفس عدد صفحات التقرير الأصلي بدون كليشيه — مفيش صفحة زيادة ومفيش فراغ. */
const LHFIT = "(function(){function fit(){try{"
 +"var mm=96/25.4;"
 +"var c=document.querySelector('.lh-content');if(!c)return;"
 +"var hd=document.querySelector('.lh-head'),ft=document.querySelector('.lh-foot');"
 +"var hH=hd?hd.offsetHeight:0,fH=ft?ft.offsetHeight:0;"
 +"var pageH=297*mm-20*mm;"
 +"var avail=pageH-hH-fH-6*mm;"
 +"c.style.zoom='';"
 +"var H=c.scrollHeight;if(!H)return;"
 +"var natural=Math.max(1,Math.ceil(H/pageH));"
 +"var withLH=Math.max(1,Math.ceil(H/avail));"
 +"if(withLH>natural){var z=(natural*avail)/H*0.99;if(z<0.5)z=0.5;c.style.zoom=z;}"
 +"}catch(e){}}"
 +"if(document.readyState==='complete'){fit();}else{window.addEventListener('load',fit);}"
 +"try{fit();}catch(e){}"
 +"window.addEventListener('beforeprint',fit);})();";

function lhWrap(clone, doc){
  const h=LH.h, f=LH.f;
  if(!h&&!f) return;
  const body=clone.querySelector('body'); if(!body) return;
  const head=clone.querySelector('head');
  const mk=t=>doc.createElement(t);
  const img=src=>{ const im=mk('img'); im.src=src; im.className='lh-img'; im.setAttribute('alt',''); return im; };

  /* منصات بتطبع تقريرها في طبقة ثابتة (#a4Report) وبتخفي الباقي: نسيب التقرير لوحده */
  const rep=clone.querySelector('#a4Report');
  if(rep) [...body.children].forEach(ch=>{ if(ch!==rep) ch.remove(); });

  /* ارتفاع الهيدر/الفوتر بعد التمديد لعرض الصفحة (عرض المحتوى 190mm) */
  const contentW=190;
  const hH=h?contentW*(h.h/h.w):0, fH=f?contentW*(f.h/f.w):0;

  if(rep){
    const flow=mk('div'); flow.className='lh-flow';
    if(h){ const d=mk('div'); d.className='lh-head'; d.appendChild(img(h.src)); flow.appendChild(d); }
    const content=mk('div'); content.className='lh-content'; content.appendChild(rep);
    flow.appendChild(content);
    if(f){ const d=mk('div'); d.className='lh-foot'; d.appendChild(img(f.src)); flow.appendChild(d); }
    body.appendChild(flow);

    const st=mk('style'); st.id='lh-style';
    st.textContent='@media print{@page{size:A4 portrait;margin:10mm}'
      +'html,body{background:#fff!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}'
      +'body *{visibility:visible!important}'
      +'.lh-head{position:fixed;top:0;left:0;right:0;z-index:9}'
      +'.lh-foot{position:fixed;bottom:0;left:0;right:0;z-index:9}'
      +'.lh-img{width:100%;height:auto;display:block}'
      +'.lh-content{padding-top:'+(hH?hH+3:0)+'mm;padding-bottom:'+(fH?fH+3:0)+'mm}'
      +'#a4Report{position:static!important;left:auto!important;top:auto!important;'
      +'width:100%!important;max-width:none!important;box-sizing:border-box!important;'
      +'box-shadow:none!important;border:0!important;border-radius:0!important;margin:0!important;'
      +'padding:0!important}}';
    if(head) head.appendChild(st); else body.appendChild(st);

    const sc=mk('script');
    sc.textContent=LHFIT;
    body.appendChild(sc);
    return;
  }

  /* باقي التبويبات: نفس الطريقة — هيدر وفوتر ثابتين فوق وتحت كل صفحة، والمحتوى بيتصغّر لو زاد */
  const flow=mk('div'); flow.className='lh-flow';
  if(h){ const d=mk('div'); d.className='lh-head'; d.appendChild(img(h.src)); flow.appendChild(d); }
  const content=mk('div'); content.className='lh-content';
  while(body.firstChild) content.appendChild(body.firstChild);
  flow.appendChild(content);
  if(f){ const d=mk('div'); d.className='lh-foot'; d.appendChild(img(f.src)); flow.appendChild(d); }
  body.appendChild(flow);

  const st3=mk('style'); st3.id='lh-style';
  st3.textContent='@media print{@page{size:A4 portrait;margin:10mm}'
    +'html,body{background:#fff!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}'
    +'.lh-head{position:fixed;top:0;left:0;right:0;z-index:9}'
    +'.lh-foot{position:fixed;bottom:0;left:0;right:0;z-index:9}'
    +'.lh-img{width:100%;height:auto;display:block}'
    +'.lh-content{padding-top:'+(hH?hH+3:0)+'mm;padding-bottom:'+(fH?fH+3:0)+'mm}'
    +'}';
  if(head) head.appendChild(st3); else body.appendChild(st3);

  const sc3=mk('script');
  sc3.textContent=LHFIT;
  body.appendChild(sc3);
}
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
  try{ lhWrap(clone, src); }catch(e){}
  let html='<!doctype html>'+clone.outerHTML;
  try{ html=qrWrap(html, clone, src, t); }catch(e){}
  return html;
}

/* ===== QR + نشر التقرير ===== */
let LAST_PRINT=null;
function activeTab(){ const b=document.querySelector('#tabs button.active'); return b?b.dataset.t:'summary'; }
function formSnapshot(t){
  const d=docOf(t); const out={};
  if(!d) return out;
  d.querySelectorAll('input[id],select[id],textarea[id]').forEach(el=>{
    if(el.type==='file'||el.type==='password') return;
    if(el.type==='checkbox'||el.type==='radio'){ out[el.id]=!!el.checked; return; }
    out[el.id]=el.value;
  });
  return out;
}
function printMeta(t){
  let res={};
  try{ res=window.__RES||{}; }catch(e){}
  const trim=o=>{ if(!o) return null; const c={}; Object.keys(o).forEach(k=>{ const v=o[k]; if(v!==null&&v!==undefined&&typeof v!=='object') c[k]=v; }); return c; };
  return {code:ST.code, client:ST.client, project:ST.project, date:ST.date,
          style:'تقرير '+t, readings:formSnapshot(t),
          results:{grad:trim(res.g), att:trim(res.a), proc:trim(res.p), cls:res.cls||null}};
}
function qrWrap(html, clone, src, t){
  if(!window.QLV || !QLV.opts().qr) return html;
  const fp=QLV.sha256(html);
  const rec=QLV.recFor(fp);
  const holder=src.createElement('div');
  holder.innerHTML=QLV.qrBlock(rec, fp, 20);
  const block=holder.firstElementChild;
  const target=clone.querySelector('.lh-content') || clone.querySelector('body');
  if(target && block) target.appendChild(block);
  /* تقرير فردي بيطلع أكتر من صفحة: الكود يتحوّل لعنصر ثابت في الفوتر فيطبع في كل صفحة.
     التقرير اللي صفحة واحدة بيفضل زي ما هو بالظبط (الكود في آخر المحتوى). */
  try{
    const head=clone.querySelector('head')||clone;
    const st=src.createElement('style');
    st.textContent='.ql-qr-fixed{position:fixed;bottom:3mm;left:3mm;right:auto;margin:0;z-index:9999;background:#fff}';
    head.appendChild(st);
    const sc=src.createElement('script');
    sc.textContent="window.addEventListener('load',function(){try{var mm=96/25.4,page=297*mm,h=document.body.scrollHeight;"
      +"if(h>page*1.05){var q=document.querySelectorAll('.ql-qr');for(var i=0;i<q.length;i++){q[i].className+=' ql-qr-fixed';}}}catch(e){}});";
    head.appendChild(sc);
  }catch(e){}
  const out='<!doctype html>'+clone.outerHTML;
  LAST_PRINT={html:out, fp:fp, rec:rec, tab:t, meta:printMeta(t)};
  return out;
}
function toggleQR(){
  if(!window.QLV) return;
  const on=!QLV.opts().qr;
  QLV.setQR(on);
  flash(on?'QR على التقرير: مفعّل':'QR على التقرير: مقفول');
  qlStatus();
}
function qlStatus(){
  const el=$('qlState'); if(!el) return;
  if(!window.QLV){ el.textContent=''; return; }
  const qrOn=QLV.opts().qr;
  if(!QLV.cfg().configured){ el.textContent='QR: Firebase مش مضبوط'; return; }
  if(!QLV.signedIn()){ el.textContent='QR: محتاج دخول المعمل الأول'; return; }
  const r=QLV.lastRec();
  let nx='';
  try{
    const s=QLV.numGet?QLV.numGet():null, y=String(new Date().getFullYear());
    if(s&&s.y===y&&s.n>=0) nx=' · التقرير الجاي '+('QL-'+y+'-'+('000000'+(s.n+1)).slice(-6));
  }catch(e){}
  el.textContent=(qrOn?'QR على التقرير: مفعّل':'QR على التقرير: مقفول')+' — '+(r?('آخر رقم '+r.id+(r.pub?' (منشور ✓)':'')):'لسه مفيش تقرير منشور')+nx;
}
async function publishReport(){
  const t=activeTab();
  const html=buildPrintHTML(t);
  if(!html||!LAST_PRINT){ flash('مفيش تقرير يتنشر'); return; }
  if(!window.QLV || !QLV.cfg().configured){ flash('Firebase مش مضبوط'); return; }
  if(!QLV.signedIn()){ openAuth(); return; }
  flash('بيتنشر...');
  try{
    const r=await QLV.publish(LAST_PRINT);
    flash((r==='exists'?'التقرير منشور بالفعل ✓ ':'اتنشر ✓ ')+LAST_PRINT.rec.id);
  }catch(e){
    const m=String(e&&e.message||e);
    if(m==='not-signed-in'){ openAuth(); return; }
    if(m==='number-taken'){ flash('الرقم '+e.oldId+' محجوز على السحابة — تقريرك بقى '+e.newId+'. اطبع التقرير تاني عشان الورقة تطلع بالرقم الجديد، وبعدها انشره.'); qlStatus(); return; }
    flash(m==='too-large'?'التقرير كبير أوي على النشر':('النشر فشل — '+m));
  }
  qlStatus();
}
function openAuth(){ const m=$('authModal'); if(!m) return; const s=$('authState'); if(s) s.textContent = (window.QLV&&QLV.signedIn())?('داخل باسم '+QLV.authEmail()):'مش داخل'; m.classList.add('on'); }
function closeAuth(){ const m=$('authModal'); if(m) m.classList.remove('on'); }
async function authEmailDo(){
  const e=($('authEmail')||{}).value||'', p=($('authPass')||{}).value||'';
  const st=$('authState'); if(st) st.textContent='بيدخل...';
  try{ const em=await QLV.signInEmail(e.trim(),p); if(st) st.textContent='داخل باسم '+em; if($('authPass')) $('authPass').value=''; qlStatus(); setTimeout(closeAuth,900); }
  catch(err){ if(st) st.textContent='الدخول فشل — راجع الإيميل والباسورد'; }
}
async function authGoogleDo(){
  const st=$('authState'); if(st) st.textContent='بيفتح جوجل...';
  try{ const em=await QLV.signInGoogle(); if(st) st.textContent='داخل باسم '+em; qlStatus(); setTimeout(closeAuth,900); }
  catch(err){ if(st) st.textContent='دخول جوجل ما تمش — جرّب الإيميل والباسورد'; }
}
function authOut(){ if(window.QLV) QLV.signOut(); const st=$('authState'); if(st) st.textContent='مش داخل'; qlStatus(); }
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
  try{ if(window.QLV&&QLV.refresh) QLV.refresh(); }catch(e){}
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
    setTimeout(()=>{ try{ __ppBarWin(w); }catch(e){} }, 700);
  }, 900);
}

/* ── معاينة قبل الطباعة: شريط فيه زرار الطباعة بدل ما يطبع أوتوماتيك ── */
function __ppBarWin(w){
  try{
    if(!w||!w.document||!w.document.body) return;
    if(w.document.getElementById('ppbar')) return;
    var d=w.document.createElement('div'); d.id='ppbar';
    d.style.cssText='position:fixed;top:0;left:0;right:0;z-index:99999;background:#1E3A8A;color:#fff;padding:8px 14px;display:flex;align-items:center;gap:12px;font:700 14px Cairo,Arial,sans-serif;direction:rtl';
    var s=w.document.createElement('span'); s.textContent='معاينة قبل الطباعة — راجع التقرير وبعدين اطبع أو احفظ PDF';
    var b=w.document.createElement('button'); b.textContent='🖨 اطبع / احفظ PDF';
    b.style.cssText='margin-inline-start:auto;background:#fff;color:#1E3A8A;border:0;border-radius:8px;padding:8px 18px;font:800 14px Cairo,Arial,sans-serif;cursor:pointer';
    b.onclick=function(){ try{ w.focus(); w.print(); }catch(e){} };
    d.appendChild(s); d.appendChild(b); w.document.body.appendChild(d);
    w.document.body.style.paddingTop='46px';
  }catch(e){}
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

/* ══════════════════ صورة الفورمة الورقية مع كل عينة ══════════════════
   الصورة بتتحفظ في IndexedDB (مش في السجل) عشان حجمها كبير، وفهرس صغير
   في localStorage بيقول أي عينة عندها صورة. مفيش أي قراءة أوتوماتيك للأرقام. */
const FORM_IDX='qlp_forms_idx_v1';
const FORM_DB='qlp_forms_db', FORM_STORE='forms';
function fIdx(){ try{ return JSON.parse(localStorage.getItem(FORM_IDX)||'{}'); }catch(e){ return {}; } }
function fIdxSet(o){ try{ localStorage.setItem(FORM_IDX,JSON.stringify(o)); }catch(e){} }
/* كل تبويب (اختبار) ليه صورته لوحده: المفتاح = كود العينة + اسم التبويب */
const FORM_TABS=['gradation','atterberg','proctor','d854','c127'];
const FORM_TABNAME={gradation:'التدرج',atterberg:'أتربيرج',proctor:'البروكتور',d854:'الكثافة النوعية',c127:'الركام الخشن'};
function curTab(){ const b=document.querySelector('#tabs button.active'); return b?(b.dataset.t||''):''; }
function fKey(code,tab){ return String(code||'').trim()+'|'+String(tab||''); }
function fHas(code,tab){ const k=fKey(code,tab); return !!fIdx()[k]; }
function fTabsOf(code){
  const idx=fIdx(), c=String(code||'').trim();
  return FORM_TABS.filter(t=>idx[fKey(c,t)]);
}
/* صورة العينة القديمة (قبل ما نعمل صورة لكل تبويب) مفتاحها الكود لوحده —
   بنقراها كاحتياطي من غير ما نمسحها ولا ننقلها */
function fLegacy(code){ const c=String(code||'').trim(); return !!(c&&fIdx()[c]); }
async function fPhotoOf(code,tab){
  const c=String(code||'').trim(); if(!c) return null;
  if(tab==='*') return fIdx()[c]?{rec:await fdbGet(c),key:c,legacy:true}:null;
  if(tab && fHas(c,tab)) return {rec:await fdbGet(fKey(c,tab)),key:fKey(c,tab),legacy:false};
  if(fLegacy(c)) return {rec:await fdbGet(c),key:c,legacy:true};
  return null;
}
function fdbOpen(){
  return new Promise(res=>{
    try{
      if(!window.indexedDB) return res(null);
      const r=indexedDB.open(FORM_DB,1);
      r.onupgradeneeded=()=>{ try{ r.result.createObjectStore(FORM_STORE); }catch(e){} };
      r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); r.onblocked=()=>res(null);
    }catch(e){ res(null); }
  });
}
function fdbPut(code,rec){
  return fdbOpen().then(db=>new Promise(res=>{
    if(!db) return res(false);
    try{ const t=db.transaction(FORM_STORE,'readwrite'); t.objectStore(FORM_STORE).put(rec,code);
      t.oncomplete=()=>res(true); t.onerror=()=>res(false); t.onabort=()=>res(false);
    }catch(e){ res(false); }
  }));
}
function fdbGet(code){
  return fdbOpen().then(db=>new Promise(res=>{
    if(!db) return res(null);
    try{ const q=db.transaction(FORM_STORE,'readonly').objectStore(FORM_STORE).get(code);
      q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null);
    }catch(e){ res(null); }
  }));
}
function fdbDel(code){
  return fdbOpen().then(db=>new Promise(res=>{
    if(!db) return res(false);
    try{ const t=db.transaction(FORM_STORE,'readwrite'); t.objectStore(FORM_STORE).delete(code);
      t.oncomplete=()=>res(true); t.onerror=()=>res(false);
    }catch(e){ res(false); }
  }));
}
function compressPhoto(file,maxSide,q){
  return new Promise(res=>{
    try{
      const url=URL.createObjectURL(file), img=new Image();
      img.onload=()=>{
        try{
          let w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
          const s=Math.min(1,maxSide/Math.max(w,h));
          w=Math.round(w*s); h=Math.round(h*s);
          const c=document.createElement('canvas'); c.width=w; c.height=h;
          c.getContext('2d').drawImage(img,0,0,w,h);
          const data=c.toDataURL('image/jpeg',q);
          URL.revokeObjectURL(url);
          res({data:data,w:w,h:h});
        }catch(e){ URL.revokeObjectURL(url); res(null); }
      };
      img.onerror=()=>{ URL.revokeObjectURL(url); res(null); };
      img.src=url;
    }catch(e){ res(null); }
  });
}
/* حفظ صورة تبويب واحدة — من الكاميرا أو من ملف، نفس المسار */
async function saveFormPhoto(dataUrl,code,tab,w,h,name){
  if(!dataUrl){ flash('الصورة مش اتقريت — جرب تاني'); return false; }
  const key=fKey(code,tab);
  const ok=await fdbPut(key,{code:code,tab:tab,key:key,data:dataUrl,w:w,h:h,ts:Date.now(),name:name||''});
  if(!ok){ flash('المتصفح مش قادر يحفظ الصورة — جرّب صورة أصغر أو من متصفح تاني'); return false; }
  const idx=fIdx(); idx[key]={ts:Date.now(),name:name||'',w:w,h:h,tab:tab}; fIdxSet(idx);
  setPhotoDockState('open');
  renderFormPhoto(); renderLog(); try{ renderPhotoDock(); }catch(e){}
  flash('اتعلقت صورة فورمة '+(FORM_TABNAME[tab]||'')+' بالعينة '+code);
  return true;
}
function photoReady(){
  const code=photoCode();
  if(!code){ flash('اكتب كود العينة الأول، وبعدها علّق صورة الفورمة'); return null; }
  const tab=curTab();
  if(FORM_TABS.indexOf(tab)<0){ flash('افتح تبويب الاختبار اللي عايز تحط صورته الأول'); return null; }
  return {code:code,tab:tab};
}
/* كود العينة من الشريط الظاهر اللي محمد شايفه (شريط العينة فوق التبويبات)،
   وبعدها خانة الكود — مش من خانات مخفية بس */
function photoCode(){
  try{ const m=$('miniCode'); const t=m?String(m.textContent||'').trim():''; if(t && t!=='—' && t!=='-') return t; }catch(e){}
  try{ const c=$('code'); return c?String(c.value||'').trim():''; }catch(e){}
  return '';
}
/* شريط صورة الفورمة الورقية جوه تبويب الإدخال نفسه (مش عائم) */
function photoBarHTML(code,tab,tabName,src,legacy){
  const B=(on,ghost)=>'background:'+(ghost?'#fff':'#1E3A8A')+';color:'+(ghost?'#1E3A8A':'#fff')+';border:1px solid '+(ghost?'#c9d6ea':'#1E3A8A')+';border-radius:8px;padding:9px 10px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer';
  if(src) return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'+
      '<b style="font-size:12.5px;color:#1E3A8A">📷 صورة الفورمة الورقية — '+esc(tabName||'')+'</b>'+
      '<span style="background:#fff;border:1px solid #c9d6ea;border-radius:999px;padding:2px 9px;font-size:11px;color:#1E3A8A;font-weight:700">'+esc(code)+(legacy?' · صورة قديمة':'')+'</span>'+
    '</div><div style="display:flex;align-items:center;gap:8px;margin-top:6px">'+
      '<img src="'+src+'" alt="" onclick="viewFormPhoto(\''+esc(code)+'\',\''+tab+'\')" style="max-height:58px;max-width:52px;border:1px solid #cfdcee;border-radius:5px;cursor:pointer;display:block">'+
      '<button type="button" onclick="viewFormPhoto(\''+esc(code)+'\',\''+tab+'\')" style="background:#eef3fb;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:8px;padding:7px 12px;font:inherit;font-size:12px;font-weight:700;cursor:pointer">عرض الصورة المثبتة</button>'+
      '<button type="button" onclick="delFormPhoto(\''+esc(code)+'\',\''+tab+'\')" style="background:#fff;color:#b42318;border:1px solid #f3c2c2;border-radius:8px;padding:7px 12px;font:inherit;font-size:12px;font-weight:700;cursor:pointer">حذف</button></div>';
  return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'+
      '<b style="font-size:12.5px;color:#1E3A8A">📷 صورة الفورمة الورقية — '+esc(tabName||'')+'</b>'+
      (code?'<span style="background:#fff;border:1px solid #c9d6ea;border-radius:999px;padding:2px 9px;font-size:11px;color:#1E3A8A;font-weight:700">'+esc(code)+(legacy?' · صورة قديمة':'')+'</span>':'')+
    '</div>'+
    (code?'':'<div style="font-size:11px;color:#b45309;margin-top:6px">اكتب كود العينة الأول، وبعدها علّق صورة الفورمة.</div>')+
    '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">'+
      '<button type="button" onclick="pickPhotoCamera()" style="flex:1;min-width:140px;'+B(1,0)+'">📷 صوّر بالكاميرا</button>'+
      '<button type="button" onclick="pickPhotoFile()" style="flex:1;min-width:140px;'+B(0,1)+'">🖼️ ارفع صورة من الجهاز</button>'+
    '</div>';
}
/* اختيارين واضحين: تصوير بالكاميرا، أو صورة محفوظة على الجهاز */
function photoSourceSheet(){
  const r=photoReady(); if(!r) return;
  let m=$('qlPhotoSrc'); if(m) m.remove();
  m=document.createElement('div'); m.id='qlPhotoSrc';
  m.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:99997;display:flex;align-items:center;justify-content:center;padding:14px';
  m.onclick=function(ev){ if(ev.target===m) m.remove(); };
  m.innerHTML='<div style="background:#fff;border-radius:14px;padding:14px;width:100%;max-width:430px;box-shadow:0 20px 50px rgba(2,6,23,.4)">'+
    '<div style="font-size:13px;font-weight:700;color:#1E3A8A;margin-bottom:4px">صورة فورمة '+esc(FORM_TABNAME[r.tab]||'')+' — العينة '+esc(r.code)+'</div>'+
    '<div style="font-size:11.5px;color:#6b7f99;margin-bottom:12px">صوّر الورقة بالكاميرا، أو اختار صورة محفوظة على الجهاز.</div>'+
    '<button type="button" onclick="document.getElementById(\'qlPhotoSrc\').remove();pickPhotoCamera()" style="width:100%;background:#1E3A8A;color:#fff;border:none;border-radius:10px;padding:12px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;margin-bottom:8px">📷 تصوير بالكاميرا</button>'+
    '<button type="button" onclick="document.getElementById(\'qlPhotoSrc\').remove();pickPhotoFile()" style="width:100%;background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:10px;padding:12px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer">🖼️ صورة من الجهاز</button>'+
    '</div>';
  document.body.appendChild(m);
}
/* من الجهاز: متصفح يفتح ملفات الصور (كاميرا الموبايل بتبان هنا كمان) */
function pickPhotoFile(){
  const r=photoReady(); if(!r) return;
  const inp=$('formPhotoFile')||$('formPhotoCam');
  if(!inp) return;
  inp.value=''; inp.click();
}
/* الكاميرا: على الموبايل تطبيق الكاميرا على طول، وعلى الكمبيوتر كاميرا حقيقية
   ولو مش موجودة أو مرفوضة بنروح لاختيار ملف */
let __camStream=null;
function stopCam(){
  try{ if(__camStream) __camStream.getTracks().forEach(t=>t.stop()); }catch(e){}
  __camStream=null;
  const m=$('qlCamModal'); if(m) m.remove();
}
function pickPhotoCamera(){
  const r=photoReady(); if(!r) return;
  const mobile=window.matchMedia('(max-width:980px)').matches;
  if(mobile || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    const inp=$('formPhotoCam')||$('formPhotoFile');
    if(inp){ inp.value=''; inp.click(); }
    return;
  }
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}}})
    .then(stream=>{ openCamModal(stream,r.code,r.tab); })
    .catch(()=>{
      flash('الكاميرا مش متاحة على الجهاز ده — هيفتح اختيار صورة من الجهاز');
      const inp=$('formPhotoFile'); if(inp){ inp.value=''; inp.click(); }
    });
}
function openCamModal(stream,code,tab){
  stopCam(); __camStream=stream;
  const m=document.createElement('div'); m.id='qlCamModal';
  m.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.82);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px';
  m.innerHTML='<div style="background:#fff;border-radius:14px;padding:12px;width:100%;max-width:760px;box-shadow:0 20px 50px rgba(2,6,23,.45)">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px">'+
      '<b style="font-size:13px;color:#1E3A8A">📷 تصوير فورمة '+esc(FORM_TABNAME[tab]||'')+' — العينة '+esc(code)+'</b>'+
      '<button type="button" onclick="stopCam()" style="background:#eef3fb;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:8px;padding:5px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer">إلغاء</button>'+
    '</div>'+
    '<video id="qlCamVideo" autoplay playsinline muted style="width:100%;max-height:62vh;border-radius:10px;background:#0f172a;display:block;object-fit:contain"></video>'+
    '<div style="display:flex;gap:8px;margin-top:10px">'+
      '<button type="button" onclick="shootCam()" style="flex:2;background:#1E3A8A;color:#fff;border:none;border-radius:10px;padding:11px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer">التقاط الصورة</button>'+
      '<button type="button" onclick="stopCam();pickPhotoFile()" style="flex:1;background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:10px;padding:11px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer">من الجهاز</button>'+
    '</div>'+
    '<div style="font-size:11px;color:#6b7f99;margin-top:6px">خلي الورقة كاملة في الكادر والإضاءة عليها — الصورة بتتحفظ مع تبويب '+esc(FORM_TABNAME[tab]||'')+'.</div>'+
    '</div>';
  document.body.appendChild(m);
  const v=m.querySelector('#qlCamVideo');
  try{ v.srcObject=stream; const p=v.play(); if(p&&p.catch) p.catch(()=>{}); }catch(e){}
}
async function shootCam(){
  const v=$('qlCamVideo'); if(!v) return;
  const r=photoReady(); if(!r){ stopCam(); return; }
  const w=v.videoWidth||1280, h=v.videoHeight||960;
  const sc=Math.min(1,1700/Math.max(w,h));
  const c=document.createElement('canvas');
  c.width=Math.round(w*sc); c.height=Math.round(h*sc);
  try{ c.getContext('2d').drawImage(v,0,0,c.width,c.height); }catch(e){ flash('التصوير فشل — جرب تاني'); return; }
  const data=c.toDataURL('image/jpeg',0.72);
  stopCam();
  await saveFormPhoto(data,r.code,r.tab,c.width,c.height,'camera.jpg');
}
function pickFormPhoto(){ pickPhotoCamera(); }
async function onFormPhotoPick(inp){
  const f=inp.files&&inp.files[0]; if(!f) return;
  const code=photoCode();
  if(!code){ flash('اكتب كود العينة الأول'); return; }
  const tab=curTab();
  if(FORM_TABS.indexOf(tab)<0){ flash('افتح تبويب الاختبار اللي عايز تحط صورته الأول'); return; }
  flash('بضغط الصورة…');
  const c=await compressPhoto(f,1700,0.72);
  if(!c||!c.data){ flash('الصورة مش اتقريت — جرب صورة تانية'); return; }
  await saveFormPhoto(c.data,code,tab,c.w,c.h,f.name||'');
  inp.value='';
}
function renderFormPhoto(){
  const st=$('formPhotoState'), v=$('formPhotoView'), d=$('formPhotoDel');
  if(!st) return;
  const code=($('code').value||'').trim();
  const tab=curTab(), tn=FORM_TABNAME[tab]||'';
  const idx=fIdx();
  const k=code?fKey(code,tab):'';
  const hasTab=!!(code&&tn&&idx[k]);
  const hasLeg=!!(code&&!hasTab&&idx[code]);
  if(hasTab||hasLeg){
    const e=idx[hasTab?k:code]||{};
    const t=new Date(e.ts||Date.now());
    const p=x=>String(x).padStart(2,'0');
    st.innerHTML='<b style="color:#166b45">✔ فيه صورة لاختبار '+esc(tn||'—')+' — العينة '+esc(code)+'</b> — اتعلقت '+p(t.getDate())+'/'+p(t.getMonth()+1)+'/'+t.getFullYear()
      +(hasLeg?' <span style="color:#b45309">(صورة قديمة مش مربوطة بتبويب)</span>':'');
    if(v) v.style.display='inline'; if(d) d.style.display='inline';
  }else{
    st.textContent=code?('مفيش صورة لاختبار '+(tn||'—')+' — العينة '+code):'مفيش صورة للعينة دي';
    if(v) v.style.display='none'; if(d) d.style.display='none';
  }
}
function photoModal(title,html){
  let m=$('qlPhotoModal');
  if(!m){
    m=document.createElement('div'); m.id='qlPhotoModal';
    m.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:99998;display:flex;align-items:center;justify-content:center;padding:16px';
    m.onclick=function(ev){ if(ev.target===m) m.remove(); };
    document.body.appendChild(m);
  }
  m.innerHTML='<div style="background:#fff;border-radius:12px;max-width:96vw;max-height:94vh;overflow:auto;padding:12px">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px">'+
    '<b style="font-size:13px;color:#1E3A8A">'+esc(title)+'</b>'+
    '<button onclick="document.getElementById(\'qlPhotoModal\').remove()" style="background:#eef3fb;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:8px;padding:5px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer">إغلاق</button>'+
    '</div>'+html+'</div>';
  return m;
}
async function viewFormPhoto(code,tab){
  const c=code||($('code').value||'').trim();
  if(!c){ flash('مفيش كود عينة'); return; }
  const t=(tab===undefined)?curTab():tab;
  const ph=await fPhotoOf(c,t);
  if(!ph||!ph.rec||!ph.rec.data){
    flash('مفيش صورة محفوظة'+(t&&t!=='*'?(' لاختبار '+(FORM_TABNAME[t]||'')):'')+' — العينة '+c);
    return;
  }
  const tn=FORM_TABNAME[t]||'';
  setPhotoDockState('open');
  try{ renderPhotoDock(); }catch(e){}
}
async function delFormPhoto(code,tab){
  const c=code||($('code').value||'').trim();
  if(!c) return;
  const t=(tab===undefined)?curTab():tab;
  const ph=await fPhotoOf(c,t);
  if(!ph){ flash('مفيش صورة محفوظة'+(t&&t!=='*'?(' لاختبار '+(FORM_TABNAME[t]||'')):'')+' — العينة '+c); return; }
  const what=ph.legacy?('الصورة القديمة للعينة '+c):('صورة '+(FORM_TABNAME[t]||'')+' للعينة '+c);
  if(!confirm('حذف '+what+'؟')) return;
  await fdbDel(ph.key);
  const idx=fIdx(); delete idx[ph.key]; fIdxSet(idx);
  renderFormPhoto(); renderLog(); try{ renderPhotoDock(); }catch(e){}
  flash('اتحذفت '+what);
}


/* ══════════════════ إدخال أرقام أسرع جوه التبويبات ══════════════════
   لوحة أرقام على الموبايل (inputmode)، Enter ينقلك للخانة اللي بعدها،
   Alt+سهم فوق/تحت للتنقل، وتحقق فوري إن الرقم في المدى المتوقع. */
function qlRangeOf(el){
  var lab='';
  try{
    var lb=el.closest('label'); if(lb) lab=lb.textContent||'';
    if(!lab){ var cell=el.closest('td,th,.row,.field,.item'); if(cell) lab=(cell.textContent||'').slice(0,140); }
  }catch(e){}
  var id=String(el.id||'');
  if(/°|حرارة/.test(lab)||/^t$|temp|tt\d|tc$/.test(id)) return {lo:0,hi:70,what:'درجة الحرارة'};
  if(/%/.test(lab)||/^(R|hum|wcp|subs1w|pct)$/.test(id)) return {lo:0,hi:100,what:'النسبة'};
  if(/Gs|وزن نوعي/.test(lab)||/^gsValue|^g1$|^fgst|^fg20/.test(id)) return {lo:0.5,hi:5,what:'الوزن النوعي'};
  if(/\(جم\)|\(g\)|وزن|كتلة/.test(lab)) return {lo:0,hi:100000,what:'الوزن'};
  return null;
}
function qlValidate(el){
  try{
    if(!el||el.type==='hidden') return;
    var v=parseFloat(el.value);
    var msg='';
    if(el.value!=='' && isFinite(v)){
      var r=qlRangeOf(el);
      if(r && (v<r.lo || v>r.hi)) msg='القيمة خارج المدى المتوقع ('+r.what+' من '+r.lo+' لـ '+r.hi+')';
    }
    var m=el.__qlMsg;
    if(!m){
      m=document.createElement('div'); m.className='qlf-msg';
      m.style.cssText='font-size:10.5px;color:#b42318;margin-top:2px;line-height:1.4';
      if(el.parentNode) el.parentNode.appendChild(m);
      el.__qlMsg=m;
    }
    m.textContent=msg;
    el.style.borderColor=msg?'#e11d48':(el.__qlOrigBorder||'');
    el.style.background=msg?'#fff5f6':'';
  }catch(e){}
}
function qlNextBtn(doc){
  if(doc.getElementById('qlfNext')) return doc.getElementById('qlfNext');
  var b=doc.createElement('button');
  b.id='qlfNext'; b.type='button'; b.textContent='التالي ›';
  b.style.cssText='position:fixed;bottom:14px;left:14px;z-index:99990;display:none;background:#1E3A8A;color:#fff;border:none;border-radius:999px;padding:11px 18px;font:inherit;font-size:13px;font-weight:700;box-shadow:0 6px 16px rgba(15,23,42,.3);cursor:pointer';
  b.onclick=function(){
    var nx=doc.__qlNext;
    if(nx){ try{ nx.focus(); if(nx.select) nx.select(); nx.scrollIntoView({block:'center'}); }catch(e){} }
  };
  try{ doc.body.appendChild(b); }catch(e){}
  try{ doc.defaultView.addEventListener('beforeprint',function(){ b.style.display='none'; }); }catch(e){}
  return b;
}
function injectFastEntry(t,doc){
  if(!doc||!doc.body) return 0;
  var els=[];
  try{
    els=[].slice.call(doc.querySelectorAll('input,select')).filter(function(el){
      var ty=String(el.type||'').toLowerCase();
      if(ty==='hidden'||ty==='file'||ty==='checkbox'||ty==='radio'||ty==='button'||ty==='submit') return false;
      if(el.disabled||el.readOnly) return false;
      var box=el.getBoundingClientRect?el.getBoundingClientRect():{width:1};
      return true;
    });
  }catch(e){ return 0; }
  var btn=qlNextBtn(doc);
  els.forEach(function(el,i){
    if(el.__qlf) return; el.__qlf=1;
    if(String(el.type||'').toLowerCase()==='number') el.setAttribute('inputmode','decimal');
    if(el.tagName==='SELECT') el.setAttribute('inputmode','none');
    el.addEventListener('focus',function(){
      doc.__qlNext=els[i+1]||null;
      btn.textContent=(i+1<els.length)?('التالي › ('+(i+1)+'/'+els.length+')'):'آخر خانة';
      btn.style.display='block';
    });
    el.addEventListener('blur',function(){ setTimeout(function(){ try{ if(!doc.activeElement||doc.activeElement===doc.body) btn.style.display='none'; }catch(e){} },120); });
    el.addEventListener('keydown',function(ev){
      var toNext=null;
      if(ev.key==='Enter'&&!ev.shiftKey) toNext=els[i+1]||null;
      else if(ev.key==='Enter'&&ev.shiftKey) toNext=els[i-1]||null;
      else if(ev.altKey&&ev.key==='ArrowDown') toNext=els[i+1]||null;
      else if(ev.altKey&&ev.key==='ArrowUp') toNext=els[i-1]||null;
      if(toNext){ ev.preventDefault(); try{ toNext.focus(); if(toNext.select) toNext.select(); toNext.scrollIntoView({block:'center'}); }catch(e){} }
    });
    el.addEventListener('input',function(){ qlValidate(el); });
    el.addEventListener('change',function(){ qlValidate(el); });
    el.addEventListener('blur',function(){ qlValidate(el); });
  });
  return els.length;
}


/* ══════════════════ لوحة صورة الفورمة الثابتة جنب الإدخال ══════════════════
   تفضل ثابتة مع سكرول الصفحة. على الكمبيوتر جنب التبويب، وعلى الموبايل
   شريط قصير مثبت أسفل الشاشة. مكانها ومقاسها محفوظان للجلسة الحالية فقط. */
const PHOTO_DOCK_KEY='ql_photo_dock';
const PHOTO_GEOM_KEY='ql_photo_dock_geom_v2';
function photoDockState(){
  try{ return sessionStorage.getItem(PHOTO_DOCK_KEY)||localStorage.getItem(PHOTO_DOCK_KEY)||'open'; }
  catch(e){ return 'open'; }
}
function setPhotoDockState(v){
  try{ sessionStorage.setItem(PHOTO_DOCK_KEY,v); }catch(e){}
}
function photoDockGeomKey(mobile){ return PHOTO_GEOM_KEY+(mobile?'_mobile':'_desktop'); }
function photoDockGeom(mobile){
  if(!window.__photoDockGeom) window.__photoDockGeom={};
  const key=mobile?'mobile':'desktop';
  if(window.__photoDockGeom[key]) return window.__photoDockGeom[key];
  let saved=null;
  try{ saved=JSON.parse(sessionStorage.getItem(photoDockGeomKey(mobile))||'null'); }catch(e){}
  const w=window.innerWidth||1024, h=window.innerHeight||768;
  const g=saved&&typeof saved==='object'?saved:(mobile?
    {left:8,top:Math.max(8,h-Math.round(h*.30)-10),width:Math.max(280,w-16),height:Math.round(h*.30),expanded:false}:
    {left:12,top:180,width:Math.min(560,Math.max(340,Math.round(w*.42))),height:Math.round(h*.72),expanded:false});
  if(typeof g.expanded!=='boolean') g.expanded=false;
  window.__photoDockGeom[key]=g;
  return g;
}
function photoDockSaveGeom(mobile,g){
  try{ sessionStorage.setItem(photoDockGeomKey(mobile),JSON.stringify(g)); }catch(e){}
}
function photoDockClamp(g,mobile){
  const w=window.innerWidth||1024, h=window.innerHeight||768;
  g.width=Math.max(mobile?260:320,Math.min(Number(g.width)||340,w-16));
  g.height=Math.max(mobile?190:240,Math.min(Number(g.height)||300,h-16));
  g.left=Math.max(8,Math.min(Number(g.left)||8,w-g.width-8));
  g.top=Math.max(8,Math.min(Number(g.top)||8,h-g.height-8));
  return g;
}
function applyPhotoDockGeom(dock,mobile){
  const g=photoDockClamp(photoDockGeom(mobile),mobile);
  dock.style.left=g.left+'px'; dock.style.top=g.top+'px';
  dock.style.right='auto'; dock.style.bottom='auto';
  dock.style.width=g.width+'px'; dock.style.height=g.height+'px';
  dock.style.resize='both';
  if(!mobile) document.body.style.setProperty('--photo-dock-width',(g.width+20)+'px');
  photoDockSaveGeom(mobile,g);
}
function photoDockResizeWatch(dock){
  if(!dock.__photoSaveBound){
    const save=function(){
      if(dock.style.display==='none'||!dock.querySelector('[data-photo-image]')) return;
      const mobile=window.matchMedia('(max-width:980px)').matches,g=photoDockGeom(mobile),r=dock.getBoundingClientRect();
      g.left=Math.round(r.left);g.top=Math.round(r.top);g.width=Math.round(r.width);g.height=Math.round(r.height);
      photoDockClamp(g,mobile);photoDockSaveGeom(mobile,g);
      if(!mobile) document.body.style.setProperty('--photo-dock-width',(g.width+20)+'px');
    };
    dock.addEventListener('pointerup',save);dock.addEventListener('mouseup',save);dock.addEventListener('touchend',save);
    dock.__photoSaveBound=true;
  }
  if(!window.ResizeObserver||dock.__photoResizeObserver) return;
  dock.__photoResizeObserver=new ResizeObserver(function(){
    if(dock.style.display==='none'||!dock.querySelector('[data-photo-image]')) return;
    const mobile=window.matchMedia('(max-width:980px)').matches,g=photoDockGeom(mobile),r=dock.getBoundingClientRect();
    g.left=Math.round(r.left);g.top=Math.round(r.top);g.width=Math.round(r.width);g.height=Math.round(r.height);
    photoDockClamp(g,mobile);photoDockSaveGeom(mobile,g);
    if(!mobile) document.body.style.setProperty('--photo-dock-width',(g.width+20)+'px');
  });
  dock.__photoResizeObserver.observe(dock);
}
function photoDockBindResize(dock,mobile){
  const grip=dock.querySelector('[data-photo-resize]');if(!grip)return;
  grip.onpointerdown=function(ev){
    const r=dock.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY,sw=r.width,sh=r.height,g=photoDockGeom(mobile);
    try{grip.setPointerCapture(ev.pointerId);}catch(e){}
    function move(e){
      g.width=sw+(e.clientX-sx);g.height=sh+(e.clientY-sy);photoDockClamp(g,mobile);
      dock.style.width=g.width+'px';dock.style.height=g.height+'px';
    }
    function end(){
      const r2=dock.getBoundingClientRect();g.width=Math.round(r2.width);g.height=Math.round(r2.height);
      photoDockClamp(g,mobile);photoDockSaveGeom(mobile,g);
      grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',end);grip.removeEventListener('pointercancel',end);
    }
    grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);ev.preventDefault();
  };
}
function photoDockBindDrag(dock,mobile){
  const head=dock.querySelector('[data-photo-drag]'); if(!head) return;
  head.onpointerdown=function(ev){
    if(ev.target.closest('button')) return;
    const r=dock.getBoundingClientRect(),sx=ev.clientX,sy=ev.clientY,ox=r.left,oy=r.top;
    try{head.setPointerCapture(ev.pointerId);}catch(e){}
    function move(e){
      const g=photoDockGeom(mobile);g.left=ox+(e.clientX-sx);g.top=oy+(e.clientY-sy);photoDockClamp(g,mobile);
      dock.style.left=g.left+'px';dock.style.top=g.top+'px';
      if(!mobile) document.body.style.setProperty('--photo-dock-width',(g.width+20)+'px');
    }
    function end(){
      const g=photoDockGeom(mobile),r2=dock.getBoundingClientRect();g.left=Math.round(r2.left);g.top=Math.round(r2.top);
      photoDockClamp(g,mobile);photoDockSaveGeom(mobile,g);
      head.removeEventListener('pointermove',move);head.removeEventListener('pointerup',end);head.removeEventListener('pointercancel',end);
    }
    head.addEventListener('pointermove',move);head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
    ev.preventDefault();
  };
}
function closePhotoDock(){ setPhotoDockState('closed'); try{renderPhotoDock();}catch(e){} }
function togglePhotoExpand(){
  const mobile=window.matchMedia('(max-width:980px)').matches,g=photoDockGeom(mobile);
  if(!g.expanded){
    window.__photoDockRestore={left:g.left,top:g.top,width:g.width,height:g.height};
    g.expanded=true;g.width=Math.min(window.innerWidth-16,Math.round(window.innerWidth*(mobile?.96:.86)));
    g.height=Math.min(window.innerHeight-16,Math.round(window.innerHeight*(mobile?.78:.88)));
    g.left=Math.round((window.innerWidth-g.width)/2);g.top=Math.round((window.innerHeight-g.height)/2);
  }else{
    const old=window.__photoDockRestore|| (mobile?{left:8,top:window.innerHeight-Math.round(window.innerHeight*.30)-10,width:window.innerWidth-16,height:Math.round(window.innerHeight*.30)}:{left:12,top:180,width:Math.min(560,Math.max(340,Math.round(window.innerWidth*.42))),height:Math.round(window.innerHeight*.72)});
    g.left=old.left;g.top=old.top;g.width=old.width;g.height=old.height;g.expanded=false;
  }
  photoDockClamp(g,mobile);photoDockSaveGeom(mobile,g);setPhotoDockState('open');renderPhotoDock();
}
function togglePhotoSheet(){ setPhotoDockState(photoDockState()==='closed'?'open':'closed');try{renderPhotoDock();}catch(e){} }
function hidePhotoDock(){
  const d=$('photoDock'),f=$('photoFab'),sh=$('photoSheet'),br=$('photoBar'),re=$('photoReopen');
  if(d)d.style.display='none';if(f)f.style.display='none';if(sh)sh.style.display='none';if(br)br.style.display='none';if(re)re.style.display='none';
  try{document.body.classList.remove('photo-dock');}catch(e){}
}
async function renderPhotoDock(){
  try{
    const tabEl=document.querySelector('#tabs button.active'),tab=tabEl?(tabEl.dataset.t||''):'';
    const isTest=['gradation','atterberg','proctor','d854','c127'].indexOf(tab)>=0;
    if(!isTest){hidePhotoDock();return;}
    const code=photoCode(),tabName=FORM_TABNAME[tab]||'',ph=await fPhotoOf(code,tab);
    const src=(ph&&ph.rec&&ph.rec.data)?ph.rec.data:'',legacy=!!(ph&&ph.legacy);
    const mobile=window.matchMedia('(max-width:980px)').matches;
    let dock=$('photoDock');
    if(mobile){
      const pane=$('p-'+tab);if(!pane){hidePhotoDock();return;}
      let bar=$('photoBar');if(!bar){bar=document.createElement('div');bar.id='photoBar';document.body.appendChild(bar);}
      const savebar=pane.querySelector('.savebar');
      if(savebar&&savebar.parentNode===pane){if(bar.previousElementSibling!==savebar||bar.parentNode!==pane)pane.insertBefore(bar,savebar.nextSibling);}
      else if(bar.parentNode!==pane)pane.insertBefore(bar,pane.firstChild);
      bar.style.cssText='background:#f5f8fd;border:1px solid #cfdcee;border-right:4px solid #1E3A8A;border-radius:8px;padding:10px 12px;margin:0 0 10px;display:block';
      bar.innerHTML=photoBarHTML(code,tab,tabName,src,legacy);
    }else{const bar=$('photoBar');if(bar)bar.style.display='none';}
    if(!src){
      if(mobile){if(dock)dock.style.display='none';const re=$('photoReopen');if(re)re.style.display='none';document.body.classList.remove('photo-dock');return;}
      if(!dock){dock=document.createElement('div');dock.id='photoDock';document.body.appendChild(dock);}
      dock.style.cssText='position:fixed;left:10px;top:120px;width:230px;height:auto;min-height:0;resize:none;z-index:900;background:#fff;border:1px solid #c9d6ea;box-shadow:0 8px 24px rgba(15,23,42,.14);border-radius:12px;overflow:hidden;padding:10px';
      document.body.style.setProperty('--photo-dock-width','250px');
      dock.innerHTML='<div style="font-size:12px;font-weight:700;color:#1E3A8A;margin-bottom:6px">📷 صورة فورمة '+esc(tabName)+'</div><div style="font-size:11px;color:#6b7f99;margin-bottom:8px">مفيش صورة لاختبار '+esc(tabName)+(code?(' — العينة '+esc(code)):'')+'</div><button onclick="pickPhotoCamera()" style="background:#1E3A8A;color:#fff;border:none;border-radius:8px;padding:8px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;width:100%;margin-bottom:6px">📷 تصوير بالكاميرا</button><button onclick="pickPhotoFile()" style="background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:8px;padding:8px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;width:100%">🖼️ صورة من الجهاز</button>';
      document.body.classList.add('photo-dock');return;
    }
    if(!dock){dock=document.createElement('div');dock.id='photoDock';document.body.appendChild(dock);}
    let reopen=$('photoReopen');
    if(!reopen){reopen=document.createElement('button');reopen.id='photoReopen';reopen.type='button';reopen.textContent='📷 عرض الصورة';reopen.style.cssText='position:fixed;left:12px;bottom:12px;z-index:899;background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:9px;padding:8px 12px;font:inherit;font-size:12px;font-weight:700;box-shadow:0 4px 14px rgba(15,23,42,.18);cursor:pointer';reopen.onclick=function(){setPhotoDockState('open');renderPhotoDock();};document.body.appendChild(reopen);}
    if(photoDockState()==='closed'){
      dock.style.display='none';reopen.style.display=mobile?'none':'block';document.body.classList.remove('photo-dock');return;
    }
    reopen.style.display='none';dock.style.display='flex';
    if(mobile) document.body.classList.remove('photo-dock');else document.body.classList.add('photo-dock');
    dock.style.cssText='position:fixed;z-index:900;background:#fff;border:1px solid #c9d6ea;box-shadow:0 8px 24px rgba(15,23,42,.22);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;resize:both;min-width:'+(mobile?'260px':'320px')+';min-height:'+(mobile?'190px':'240px');
    const g=photoDockGeom(mobile);
    dock.innerHTML='<div data-photo-drag style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#eef3fb;border-bottom:1px solid #c9d6ea;cursor:move;touch-action:none;flex:0 0 auto"><b style="font-size:12px;color:#1E3A8A;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📷 '+esc(tabName)+' — '+esc(code)+(legacy?' (قديمة)':'')+'</b><div style="display:flex;gap:5px;flex:0 0 auto"><button type="button" onclick="togglePhotoExpand()" style="background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:7px;padding:5px 8px;font:inherit;font-size:11px;font-weight:700;cursor:pointer">'+(g.expanded?'تصغير':'تكبير')+'</button><button type="button" onclick="closePhotoDock()" aria-label="إغلاق الصورة" style="background:#fff;color:#a12525;border:1px solid #e6c4c4;border-radius:7px;padding:5px 8px;font:inherit;font-size:11px;font-weight:700;cursor:pointer">إغلاق</button></div></div><div style="flex:1 1 auto;min-height:0;overflow:auto;background:#f8fafc;padding:6px;display:flex;align-items:center;justify-content:center"><img data-photo-image src="'+src+'" alt="صورة الفورمة — '+esc(tabName)+' — العينة '+esc(code)+'" style="width:100%;height:100%;object-fit:contain;border-radius:7px;display:block"></div><div style="position:relative;padding:6px 8px 12px;border-top:1px solid #e6eef8;display:flex;gap:8px;flex:0 0 auto"><button type="button" onclick="pickPhotoCamera()" style="flex:1;background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:8px;padding:6px;font:inherit;font-size:11px;font-weight:700;cursor:pointer">📷 كاميرا</button><button type="button" onclick="pickPhotoFile()" style="flex:1;background:#fff;color:#1E3A8A;border:1px solid #c9d6ea;border-radius:8px;padding:6px;font:inherit;font-size:11px;font-weight:700;cursor:pointer">🖼️ من الجهاز</button><button type="button" data-photo-resize title="اسحب لتغيير حجم المعاينة" aria-label="اسحب لتغيير حجم المعاينة" style="position:absolute;right:4px;bottom:1px;width:24px;height:10px;border:0;border-radius:4px;background:#c9d6ea;color:#1E3A8A;font-size:11px;line-height:8px;cursor:nwse-resize;touch-action:none">⤡</button></div>';
    applyPhotoDockGeom(dock,mobile);photoDockResizeWatch(dock);photoDockBindDrag(dock,mobile);photoDockBindResize(dock,mobile);
    if(mobile)document.body.style.removeProperty('--photo-dock-width');
  }catch(e){console.error('photo dock error',e);}
}

/* ══════════════════ سجل العينات ══════════════════ */
const LOG_KEY='qlp_log_v1';

/* ── تخزين السجل ──
   السجل بيتكتب في localStorage، ولو المتصفح رفض الكتابة (مساحة مليانة أو تخزين
   مقفول — بيحصل على الموبايل كتير، وجيت هاب بيعتبر كل المنصات أصل واحد فالمساحة
   مشتركة) بنحتفظ بنسخة في الذاكرة وفي IndexedDB عشان السجل مايفضلش فاضي. */
let MEM_LOG=null;                        /* نسخة الشاشة من السجل */
const LOG_ST={disk:true,idb:false,warn:''};
const IDB_NAME='qlp_log_db', IDB_STORE='kv';

function logDisk(){
  try{
    const raw=localStorage.getItem(LOG_KEY);
    if(!raw) return {ok:true,arr:[]};
    const o=JSON.parse(raw);
    if(Array.isArray(o)) return {ok:true,arr:o};
    /* نسخة مش صالحة: بنحتفظ بيها بدل ما نضيعها ونبدأ من جديد */
    try{ localStorage.setItem(LOG_KEY+'_bad_'+Date.now(),raw); }catch(e){}
    return {ok:false,arr:[],bad:true};
  }catch(e){ return {ok:false,arr:[],err:e}; }
}
/* دمج نسختين من السجل بالـ id (الأحدث حفظاً بيكسب) */
function logMerge(a,b){
  const out=[], idx={};
  (a||[]).concat(b||[]).forEach(r=>{
    if(!r) return;
    const k=r.id||('c:'+r.code);
    const at=idx[k];
    if(at===undefined){ idx[k]=out.length; out.push(r); }
    else if((r.u||0)>(out[at].u||0)) out[at]=r;
  });
  return out;
}
function logRead(){
  const d=logDisk();
  if(MEM_LOG===null) MEM_LOG=d.ok?d.arr.slice():[];
  else if(d.ok&&d.arr.length&&LOG_ST.disk) MEM_LOG=logMerge(MEM_LOG,d.arr);
  return MEM_LOG.slice();
}
function idbOpen(){
  return new Promise(res=>{
    try{
      if(!window.indexedDB) return res(null);
      const r=indexedDB.open(IDB_NAME,1);
      r.onupgradeneeded=()=>{ try{ r.result.createObjectStore(IDB_STORE); }catch(e){} };
      r.onsuccess=()=>res(r.result);
      r.onerror=()=>res(null);
      r.onblocked=()=>res(null);
    }catch(e){ res(null); }
  });
}
function idbGet(){
  return idbOpen().then(db=>new Promise(res=>{
    if(!db) return res(null);
    try{
      const q=db.transaction(IDB_STORE,'readonly').objectStore(IDB_STORE).get('log');
      q.onsuccess=()=>res(q.result||null);
      q.onerror=()=>res(null);
    }catch(e){ res(null); }
  }));
}
function idbPut(arr){
  return idbOpen().then(db=>new Promise(res=>{
    if(!db) return res(false);
    try{
      const t=db.transaction(IDB_STORE,'readwrite');
      t.objectStore(IDB_STORE).put(arr,'log');
      t.oncomplete=()=>{ LOG_ST.idb=true; res(true); };
      t.onerror=()=>res(false);
      t.onabort=()=>res(false);
    }catch(e){ res(false); }
  }));
}
/* بيكتب السجل: localStorage أولاً (بمراجعة إن اللي اتكتب فعلاً اتقرأ)،
   ولو فشل → IndexedDB + الذاكرة. بيرجّع {disk, ok} */
function logWrite(arr){
  MEM_LOG=arr.slice();
  let disk=false;
  const put=()=>{
    try{ localStorage.setItem(LOG_KEY,JSON.stringify(arr)); }catch(e){ return false; }
    try{ const back=JSON.parse(localStorage.getItem(LOG_KEY)||'null'); return Array.isArray(back)&&back.length===arr.length; }catch(e){ return false; }
  };
  disk=put();
  if(!disk){
    /* كاش خط الأساس بيتحسب تاني لوحده — بنفرّغه ونحاول مرة كمان */
    try{ localStorage.removeItem(BASE_KEY); }catch(e){}
    disk=put();
  }
  LOG_ST.disk=disk;
  if(!disk){
    LOG_ST.warn='المتصفح مش قادر يخزّن السجل على الجهاز (مساحة التخزين مليانة أو التخزين مقفول). العينات بتتحفظ في الجلسة دي وفي نسخة احتياطية جوه المتصفح — اعمل «تصدير JSON» كنسخة زيادة.';
  }else if(LOG_ST.warn){ LOG_ST.warn=''; }
  idbPut(arr).then(()=>logStatusUI());
  logStatusUI();
  return {disk:disk, ok:disk||LOG_ST.idb};
}
function logStatusUI(){
  const card=$('logCard'); if(!card) return;
  let el=$('logStoreWarn');
  if(!LOG_ST.warn){ if(el) el.remove(); return; }
  if(!el){
    el=document.createElement('div'); el.id='logStoreWarn';
    el.style.cssText='background:#fff3e0;border:1px solid #f0c070;color:#8a4b00;border-radius:8px;padding:8px 12px;margin:8px 0;font-size:12.5px;line-height:1.6';
    const bar=card.querySelector('.logbar');
    if(bar&&bar.parentNode===card) card.insertBefore(el,bar); else card.appendChild(el);
  }
  el.textContent=LOG_ST.warn;
}
/* تحميل السجل أول ما المنصة تفتح: localStorage + IndexedDB */
async function logBoot(){
  const d=logDisk();
  let mem=d.ok?d.arr.slice():[];
  const back=await idbGet();
  if(Array.isArray(back)&&back.length){
    LOG_ST.idb=true;
    mem=logMerge(mem,back);
    if(!d.ok||!d.arr.length) logWrite(mem);   /* نرجّعه للتخزين الأساسي لو ينفع */
  }
  MEM_LOG=mem;
  renderLog();
  logStatusUI();
}
/* نسخة من قيم كل الحقول في المنصة (نص مضغوط: مفتاح␁قيمة␂…)
   مفتاح الحقل = الـ id، ولو الحقل مالوش id (زي جداول البروكتور) بنستخدم
   ترتيبه في الصفحة '~رقم' — كده قراءات البروكتور بتتحفظ وتترجع كمان. */
function fieldList(d){
  const seen={};
  return [...d.querySelectorAll('input,select,textarea')].map(el=>{
    if(el.id) return {el:el,key:el.id};
    /* حقل مالوش id: مفتاح من نوعه وكلاسه واسمه + ترتيبه بين شبهه */
    const sig=el.tagName.toLowerCase()+'|'+String(el.className||'').trim().replace(/\s+/g,'.')+'|'+(el.name||'');
    seen[sig]=(seen[sig]||0)+1;
    return {el:el,key:'~'+sig+'#'+seen[sig]};
  });
}
function captureForm(t){
  const d=docOf(t); if(!d) return '';
  const parts=[];
  fieldList(d).forEach(f=>{
    const el=f.el;
    if(el.type==='file'||el.type==='password') return;
    let v;
    if(el.type==='checkbox'||el.type==='radio') v=el.checked?'1':'0';
    else v=el.value;
    if(v===''||v==null) return;
    parts.push(f.key+'\u0001'+String(v).replace(/[\u0001\u0002\u0003]/g,' '));
  });
  return parts.join('\u0002');
}
function applyForm(t,str){
  const d=docOf(t); if(!d||!str) return 0;
  const map={};
  fieldList(d).forEach(f=>{ map[f.key]=f.el; });
  let n=0;
  str.split('\u0002').forEach(pair=>{
    const i=pair.indexOf('\u0001'); if(i<0) return;
    const key=pair.slice(0,i), v=pair.slice(i+1);
    const el=map[key]; if(!el) return;
    if(el.type==='checkbox'||el.type==='radio') el.checked=(v==='1');
    else el.value=(v==='\u0003'?'':v);
    try{ el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }catch(e){}
    n++;
  });
  return n;
}
/* ── ضغط بسيط (LZW) عشان السجل يستحمل ألف عينة ── */
function lzwEnc(s){
  if(!s) return '';
  const dict=new Map(); let code=256; const out=[];
  for(let i=0;i<256;i++) dict.set(String.fromCharCode(i),i);
  let w='';
  for(const c of s){
    const wc=w+c;
    if(dict.has(wc)) w=wc;
    else{ out.push(dict.get(w)); dict.set(wc,code++); w=c; }
  }
  if(w) out.push(dict.get(w));
  return out.map(c=>String.fromCharCode(c)).join('');
}
function lzwDec(s){
  if(!s) return '';
  const dict=[]; for(let i=0;i<256;i++) dict[i]=String.fromCharCode(i);
  let code=256;
  let w=dict[s.charCodeAt(0)];
  let out=w;
  for(let i=1;i<s.length;i++){
    const c=s.charCodeAt(i);
    let entry;
    if(dict[c]!==undefined) entry=dict[c];
    else entry=w+w[0];
    out+=entry;
    dict[code++]=w+entry[0];
    w=entry;
  }
  return out;
}
function pack(str){
  if(!str) return '';
  try{ const e=lzwEnc(str); if(lzwDec(e)===str) return 'z'+e; }catch(e){}
  return 'r'+str;
}
function unpack(s){ if(!s) return ''; return s[0]==='z'?lzwDec(s.slice(1)):s.slice(1); }

/* ── خط الأساس (حالة المنصات الافتراضية) — بيتخزن مرة واحدة ── */
const BASE_KEY='qlp_base_v3';
let BASE={};
function baseOf(t){
  if(BASE[t]!=null) return BASE[t];
  let store={};
  try{ store=JSON.parse(localStorage.getItem(BASE_KEY)||'{}'); }catch(e){}
  if(typeof store[t]!=='string'||!store[t]){
    store[t]=captureForm(t);
    try{ localStorage.setItem(BASE_KEY,JSON.stringify(store)); }catch(e){}
  }
  BASE[t]=store[t];
  return BASE[t];
}
/* رجّع كل حقول المنصة لقيمها الافتراضية اللي في HTML نفسه.
   (applyForm(base) مش كفاية لأنه مش بيمسح الحقول اللي افتراضيها فاضي) */
function resetForm(t){
  const d=docOf(t); if(!d) return 0;
  let n=0;
  d.querySelectorAll('input[id],select[id],textarea[id]').forEach(el=>{
    if(el.type==='file') return;
    try{
      if(el.type==='checkbox'||el.type==='radio'){ el.checked=el.defaultChecked; }
      else if(el.tagName==='SELECT'){ const o=[...el.options].find(o=>o.defaultSelected)||el.options[0]; el.value=o?o.value:''; }
      else { el.value=(el.defaultValue!==undefined?el.defaultValue:''); }
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.dispatchEvent(new Event('change',{bubbles:true}));
      n++;
    }catch(e){}
  });
  return n;
}
function diffForm(t){
  const cur=captureForm(t), base=baseOf(t);
  /* حقول بيانات العينة بتتكتب تلقائياً وقت الفتح، مش محتاجة تتخزن مع كل عينة */
  const meta={};
  const fr=FRAMES[t];
  if(fr) ['code','proj','client','date','recv','test','tech','consultant'].forEach(k=>(fr[k]||[]).forEach(id=>{ meta[id]=1; }));
  const bmap={};
  base.split('\u0002').forEach(p=>{ const i=p.indexOf('\u0001'); if(i>0) bmap[p.slice(0,i)]=p.slice(i+1); });
  const out=[], seen={};
  cur.split('\u0002').forEach(p=>{
    const i=p.indexOf('\u0001'); if(i<0) return;
    const id=p.slice(0,i), v=p.slice(i+1);
    seen[id]=1;
    if(meta[id]) return;
    if(bmap[id]===undefined || bmap[id]!==v) out.push(id+'\u0001'+v);
  });
  Object.keys(bmap).forEach(id=>{ if(meta[id]) return; if(!seen[id] && bmap[id]!=='') out.push(id+'\u0001\u0003'); });
  return out.join('\u0002');
}
/* نسبة المحجوز على 4.75 مم في D854 بتتسحب أوتوماتيك من تبويب التدرج (نفس كود العينة) */
function pushOversizeToD854(){
  try{
    const f=$('f-d854'); const w=f&&f.contentWindow;
    if(!w||typeof w.setOversizeFromGradation!=='function') return;
    let p4=NaN;
    try{ const g=readGradation(); if(g&&isFinite(g.p4)) p4=g.p4; }catch(e){}
    /* R و G1 قبل السحب — عشان نعرف إذا اتغيّروا ونحسب D854 على طول */
    const d854Snap=()=>{ try{ const dd=w.document; const a=dd.getElementById('R'), b=dd.getElementById('g1');
      return (a?a.value:'')+'|'+(b?b.value:''); }catch(e){ return ''; } };
    const d854Before=d854Snap();
    w.setOversizeFromGradation(isFinite(p4)?p4:null, ST.code||'');
    /* كثافة المحجوز G1@20 = الوزن النوعي الجاف (OD) للركام الخشن من تبويب C127 */
    try{
      const cd=docOf('c127'); let g1=NaN;
      if(cd){
        const A=parseFloat((cd.getElementById('A')||{}).value), B=parseFloat((cd.getElementById('B')||{}).value), C=parseFloat((cd.getElementById('C')||{}).value);
        if(isFinite(A)&&isFinite(B)&&isFinite(C)&&(B-C)>0) g1=A/(B-C);
        if(!isFinite(g1)){
          const e=cd.getElementById('rOD'); const v=e?numOf(e.textContent):NaN;
          if(isFinite(v)&&v>0) g1=v;
        }
      }
      if(typeof w.setOversizeG1==='function') w.setOversizeG1(isFinite(g1)?g1:null, ST.code||'');
    }catch(e){}
    /* لو R أو G1 اتغيّروا من تبويب تاني، نتيجة D854 تتحسب على طول من غير زرار */
    if(d854Snap()!==d854Before){ try{ if(typeof w.calcAll==='function') w.calcAll(); }catch(e){} }
    /* الوزن النوعي Gs(20) من D854 → خط التشبع (ZAV) في تبويب البروكتور */
    try{
      const df=docOf('d854'); let gs=NaN;
      if(df){
        const a=df.getElementById('rGf'), b=df.getElementById('rG');
        const va=a?numOf(a.textContent):NaN, vb=b?numOf(b.textContent):NaN;
        gs=(isFinite(va)&&va>0)?va:((isFinite(vb)&&vb>0)?vb:NaN);
      }
      const pw=$('f-proctor').contentWindow;
      if(pw&&typeof pw.setGsFromD854==='function'){
        const ch=pw.setGsFromD854(isFinite(gs)?gs:null, ST.code||'');
        if(ch){ try{ pw.calcAll('1557'); pw.calcAll('698'); }catch(e){} }
      }
    }catch(e){}
  }catch(e){}
}
function recalcAll(){
  try{ pushOversizeToD854(); }catch(e){}
  try{ const w=$('f-gradation').contentWindow;
    ['calculate','s1_calculate','ss_calculate'].forEach(fn=>{ try{ if(typeof w[fn]==='function') w[fn](); }catch(e){} });
  }catch(e){}
  try{ const w=$('f-proctor').contentWindow;
    ['1557','698'].forEach(p=>{ try{ if(typeof w.calcAll==='function') w.calcAll(p); }catch(e){} });
  }catch(e){}
  try{ const w=$('f-atterberg').contentWindow;
    try{ if(typeof w.calcPL==='function') w.calcPL(); }catch(e){}
    try{ if(typeof w.updateReport==='function') w.updateReport(); }catch(e){}
  }catch(e){}
  try{ pushOversizeToD854(); }catch(e){}
  ['d854','c127'].forEach(t=>{
    try{ const w=$('f-'+t).contentWindow;
      if(w && typeof w.calcAll==='function') w.calcAll();
      if(w && typeof w.fillReport==='function') w.fillReport();
    }catch(e){}
  });
  /* بعد ما D854 يحسب، نمرر Gs الجديد للبروكتور تاني عشان خط التشبع يرسم بالأرقام الأخيرة */
  try{ pushOversizeToD854(); }catch(e){}
}
function readClassification(){
  try{
    const f=$('f-classification'); const d=f&&f.contentDocument;
    if(!d) return null;
    const sym=sel=>{ const el=d.querySelector(sel+' .badge'); const t=el?(el.textContent||'').trim():''; return (t&&t!=='—')?t:''; };
    const nm=sel=>{ const el=d.querySelector(sel+' .bname'); const t=el?(el.textContent||'').trim():''; return (t&&t!=='—')?t:''; };
    const note=d.querySelector('#aashtoBox .note');
    const m=note?(note.textContent||'').match(/GI\s*=\s*(\d+)/):null;
    return {uscs:sym('#uscsBox'),uscsName:nm('#uscsBox'),aashto:sym('#aashtoBox'),aashtoName:nm('#aashtoBox'),gi:m?m[1]:''};
  }catch(e){ return null; }
}
function currentStatus(){
  let g=null,a=null,p=null;
  try{ g=readGradation(); }catch(e){}
  try{ a=readAtterberg(); }catch(e){}
  try{ p=readProctor(); }catch(e){}
  const cl=readClassification();
  const cDone=!!(cl&&(cl.uscs||cl.aashto));
  const done={g:(g&&isFinite(g.p200))?1:0, a:(a&&isFinite(a.ll))?1:0, p:(p&&isFinite(p.mdd))?1:0, c:cDone?1:0};
  const out={};
  ['g','a','p','c'].forEach(k=>{ out[k]= REQ[k] ? (done[k]?2:1) : 0; });
  /* الكثافة النوعية والركام الخشن مالهمش مربع في «الاختبارات المطلوبة»،
     فبيظهروا في السجل «محسوب» لو فيه نتيجة، و«مش مطلوب» لو التبويب فاضي */
  const res=(t,id)=>{ try{ const d=docOf(t); const e=d&&d.getElementById(id);
    const v=e?String(e.textContent||'').trim():''; return !!v && v!=='\u2014'; }catch(e){ return false; } };
  out.s=res('d854','rpG20')?2:0;
  out.x=res('c127','rOD')?2:0;
  return out;
}
/* ── علامة الحفظ الظاهرة في شريط كل تبويب ── */
function stampNow(){ const d=new Date(); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); }
function setMarks(code){
  const t=stampNow();
  document.querySelectorAll('.savemark').forEach(m=>{
    m.textContent='✔ اتحفظت في السجل '+t+' · '+code;
    m.classList.add('ok');
  });
}
function clearMarks(){
  document.querySelectorAll('.savemark').forEach(m=>{
    m.textContent='— فيه تغييرات مش محفوظة';
    m.classList.remove('ok');
  });
}
function wireMarks(doc){
  if(!doc||doc.__qlpMarks) return;
  doc.__qlpMarks=1;
  doc.addEventListener('input',clearMarks,true);
  doc.addEventListener('change',clearMarks,true);
}
function newSample(){
  if(!confirm('عينة جديدة؟ قراءات التبويبات الحالية هتتفرغ (العينات المحفوظة في السجل مش هتتأثر).')) return;
  ['gradation','atterberg','proctor'].forEach(t=>{ try{ resetForm(t); }catch(e){} });
  $('code').value=''; ST.code='';
  try{ localStorage.setItem(LS,JSON.stringify(ST)); }catch(e){}
  clearMarks();
  try{ applyToAll(); recalcAll(); }catch(e){}
  show('summary'); refreshResults();
  flash('جاهز لعينة جديدة — اكتب الكود وابدأ القراءات');
}
function saveFromTab(t){
  saveCurrentSample();
}
/* لو خانة الكود فوق فاضية، خد الكود من خانة العينة جوه التبويب نفسه
   (نفس اللي بيتطبع في التقرير) بدل ما الحفظ يوقف */
function codeFromTabs(){
  const tries=[['gradation',['sampleNo']],['atterberg',['sampleId']],['proctor',['sampleNo1557','sampleNo698']],
               ['d854',['sno']],['c127',['sno']]];
  for(const [t,ids] of tries){
    const d=docOf(t); if(!d) continue;
    for(const id of ids){
      const el=d.getElementById(id);
      const v=el?String(el.value||'').trim():'';
      if(v) return v;
    }
  }
  return '';
}
/* نفس الكلام للعميل والمشروع: لو اتكتبوا جوه تبويب المنصة نفسها
   (تبويب «بيانات المشروع» في التدرج) والخانة اللي فوق فاضية، نسحبهم لفوق
   بدل ما الحفظ يكتب فاضي ويصفّر اللي في التبويب */
function metaFromTabs(){
  const fill=(id,field)=>{
    const inp=$(field); if(!inp||inp.value.trim()) return 0;
    const d=docOf('gradation'); if(!d) return 0;
    const el=d.getElementById(id); if(!el) return 0;
    const v=String(el.value||'').trim(); if(!v) return 0;
    inp.value=v; return 1;
  };
  let n=0;
  ['projectName','projectName1557'].forEach(id=>{ n+=fill(id,'proj'); });
  ['clientName','clientName1557'].forEach(id=>{ n+=fill(id,'client'); });
  return n;
}
function saveCurrentSample(){
  try{
    let code=$('code').value.trim();
    if(!code){
      code=codeFromTabs();
      if(code){ $('code').value=code; ST.code=code; updateMini(); }
    }
    if(!code){ flash('اكتب كود العينة الأول'); $('code').focus(); return; }
    try{ metaFromTabs(); }catch(e){}
    try{ applyToAll(); }catch(e){}
    /* قبل الحفظ: اسحب النسب اللي جاية من التدرج (زي Pc بتاعة تصحيح D4718)
       لو الخانة فاضية — من غير ما نمسح رقم كتبه بإيده */
    try{ syncLinks(false); }catch(e){}
    try{ recalcAll(); }catch(e){}
    const arr=logRead();
    const old=arr.find(s=>s.code===code);
    const item={
      id: old?old.id:('s'+Date.now()+Math.random().toString(36).slice(2,6)),
      code: code,
      date: $('date').value,
      client: $('client').value.trim(),
      project: $('proj').value.trim(),
      testDate: ST.testDate||'', tech: ST.tech||'', consultant: ST.consultant||'',
      show: Object.assign({},ST.show||{}),
      t: currentStatus(),
      photo: fTabsOf(code).length?1:0,
      photos: FORM_TABS.reduce(function(o,t){ if(fHas(code,t)) o[t]=1; return o; },{}),
      req: {g:REQ.g,a:REQ.a,p:REQ.p,c:REQ.c},
      f: {g:pack(diffForm('gradation')), a:pack(diffForm('atterberg')), p:pack(diffForm('proctor')),
          sg:pack(diffForm('d854')), ca:pack(diffForm('c127'))},
      u: Date.now()
    };
    const i=arr.findIndex(s=>s.code===code);
    if(i>=0) arr[i]=item; else arr.unshift(item);
    const w=logWrite(arr);
    renderLog();
    setMarks(code);
    if(!w.disk){
      flash('اتحفظت في السجل — بس المتصفح رافض يخزنها على الجهاز (شوف التحذير في السجل)');
    }else{
      flash(old?('تم تحديث العينة '+code+' في السجل'):('تم حفظ العينة '+code+' في السجل'));
    }
  }catch(e){
    flash('الحفظ في السجل فشل — '+String(e&&e.message||e));
  }
}
function openSample(id){
  const arr=logRead(), s=arr.find(x=>x.id===id);
  if(!s) return;
  $('code').value=s.code||''; $('proj').value=s.project||''; $('client').value=s.client||''; $('date').value=s.date||'';
  if($('testDate')) $('testDate').value=s.testDate||'';
  if($('techName')) $('techName').value=s.tech||'';
  if($('consultant')) $('consultant').value=s.consultant||'';
  ST={code:s.code||'',project:s.project||'',client:s.client||'',date:s.date||'',
      testDate:s.testDate||'',tech:s.tech||'',consultant:s.consultant||'',show:s.show||{}};
  try{ syncShowUI(); }catch(e){}
  REQ = s.req ? {g:s.req.g?1:0,a:s.req.a?1:0,p:s.req.p?1:0,c:s.req.c?1:0} : {g:1,a:1,p:1,c:1};
  syncReqUI(); saveReq();
  const KEY={gradation:'g',atterberg:'a',proctor:'p',d854:'sg',c127:'ca'};
  ['gradation','atterberg','proctor','d854','c127'].forEach(t=>{
    resetForm(t);                                  /* رجّع المنصة لحالتها الافتراضية */
    try{ applyForm(t, baseOf(t)); }catch(e){}       /* وبعدين حالتها اللي كانت عليها وقت الفتح (حقول بتتحسب لوحدها) */
    const k = KEY[t];
    applyForm(t, unpack(s.f&&s.f[k]));             /* وبعدين قراءات العينة نفسها */
  });
  applyToAll(true);                                /* بيانات العينة (كود/مشروع/عميل/تاريخ) بعد التصفير */
  recalcAll();
  show('summary');
  setTimeout(()=>{ refreshResults(); },350);
  /* العينة المفتوحة من السجل محفوظة أصلاً — العلامة تقول كده بدل «فيه تغييرات» */
  setTimeout(()=>{ document.querySelectorAll('.savemark').forEach(m=>{ m.textContent='✔ العينة '+s.code+' محفوظة في السجل'; m.classList.add('ok'); }); },600);
  flash('فتحت العينة '+s.code);
}
/* «تعديل»: يفتح العينة وبعدها يودّيك على طول على أول تبويب فيه قراءات محفوظة
   للكود ده، بدل ما تدور على الكود في كل تبويب بنفسك */
function editSample(id){
  openSample(id);
  const arr=logRead(), s=arr.find(x=>x.id===id);
  const f=(s&&s.f)||{};
  const order=[['gradation','g'],['atterberg','a'],['proctor','p'],['d854','sg'],['c127','ca']];
  let target='summary';
  for(const [t,k] of order){
    const v=f[k];
    if(v && String(v).length>4){ target=t; break; }
  }
  const NAME={gradation:'التدرج',atterberg:'أتربيرج',proctor:'البروكتور',d854:'الكثافة النوعية',c127:'الركام الخشن'};
  setTimeout(()=>{ show(target); flash('بتعدّل العينة '+(s?s.code:'')+(NAME[target]?' — في تبويب «'+NAME[target]+'»':'')); },700);
}
function duplicateSample(id){
  const arr=logRead(), s=arr.find(x=>x.id===id);
  if(!s) return;
  let base=(s.code||'S')+'-C', n=1, code=base;
  while(arr.some(x=>x.code===code)){ n++; code=base+n; }
  const copy=JSON.parse(JSON.stringify(s));
  copy.id='s'+Date.now()+Math.random().toString(36).slice(2,6);
  copy.code=code; copy.u=Date.now();
  arr.unshift(copy);
  if(logWrite(arr).disk){ renderLog(); flash('اتعملت نسخة: '+code); }
  else { renderLog(); flash('اتعملت نسخة: '+code+' — بس المتصفح رافض يخزنها على الجهاز'); }
}
function deleteSample(id){
  const arr=logRead(), s=arr.find(x=>x.id===id);
  if(!s) return;
  if(!confirm('حذف العينة '+s.code+' نهائياً؟')) return;
  const w=logWrite(arr.filter(x=>x.id!==id));
  try{
    const ix=fIdx(), c=String(s.code||'');
    FORM_TABS.map(t=>fKey(c,t)).concat([c]).forEach(k=>{ if(ix[k]){ fdbDel(k); delete ix[k]; } });
    fIdxSet(ix);
  }catch(e){}
  renderLog(); try{ renderFormPhoto(); }catch(e){}
  flash(w.disk?('اتحذفت العينة '+s.code):('اتحذفت من السجل الحالي — المتصفح رافض يخزن التعديل'));
}
async function exportLog(){
  const arr=logRead();
  if(!arr.length){ flash('مفيش عينات للتصدير'); return; }
  /* صور الفورمة بتتحط جوه ملف التصدير نفسه (base64) لو موجودة */
  const idx=fIdx(); let withPhoto=0;
  for(const it of arr){
    if(!it||!it.code) continue;
    const c=String(it.code), phs={};
    for(const t of FORM_TABS){
      const k=fKey(c,t);
      if(!idx[k]) continue;
      try{ const rec=await fdbGet(k); if(rec&&rec.data){ phs[t]=rec.data; withPhoto++; } }catch(e){}
    }
    if(Object.keys(phs).length) it._photos=phs;
    if(idx[c]){ try{ const lg=await fdbGet(c); if(lg&&lg.data) it._photo=lg.data; }catch(e){} }
  }
  const blob=new Blob([JSON.stringify({app:'quick-lab',version:1,exportedAt:new Date().toISOString(),items:arr},null,1)],{type:'application/json'});
  const a=document.createElement('a');
  const d=new Date(), pad=x=>String(x).padStart(2,'0');
  a.href=URL.createObjectURL(blob);
  a.download='سجل-العينات-'+d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  flash('تم تصدير '+arr.length+' عينة'+(withPhoto?(' — منها '+withPhoto+' بصورة فورمة'):''));
}
function importLog(inp){
  const f=inp.files&&inp.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=()=>{
    let data;
    try{ data=JSON.parse(String(r.result)); }catch(e){ flash('الملف مش JSON صالح'); inp.value=''; return; }
    const items=Array.isArray(data)?data:(data.items||[]);
    if(!items.length){ flash('الملف مفيهوش عينات'); inp.value=''; return; }
    const arr=logRead();
    let added=0, upd=0;
    items.forEach(it=>{
      if(!it||!it.code) return;
      if(it._photo){
        try{
          fdbPut(it.code,{code:it.code,data:it._photo,ts:Date.now(),name:'من ملف التصدير'});
          const ix=fIdx(); ix[it.code]={ts:Date.now(),name:'من ملف التصدير'}; fIdxSet(ix);
        }catch(e){}
        delete it._photo;
      }
      if(it._photos&&typeof it._photos==='object'){
        FORM_TABS.forEach(t=>{
          const d=it._photos[t]; if(!d) return;
          try{
            const k=fKey(it.code,t);
            fdbPut(k,{code:it.code,tab:t,key:k,data:d,ts:Date.now(),name:'من ملف التصدير'});
            const ix=fIdx(); ix[k]={ts:Date.now(),name:'من ملف التصدير',tab:t}; fIdxSet(ix);
          }catch(e){}
        });
        delete it._photos;
      }
      const i=arr.findIndex(x=>x.code===it.code);
      if(i>=0){ arr[i]=Object.assign({},it,{id:arr[i].id}); upd++; }
      else { arr.push(Object.assign({},it,{id:it.id||('s'+Date.now()+Math.random().toString(36).slice(2,6))})); added++; }
    });
    const w=logWrite(arr);
    if(w.disk){ renderLog(); try{ renderFormPhoto(); }catch(e){} flash('استيراد: '+added+' جديدة و '+upd+' محدّثة'); }
    else { renderLog(); flash('استيراد: '+added+' جديدة و '+upd+' محدّثة — بس المتصفح رافض يخزنها على الجهاز'); }
    inp.value='';
  };
  r.readAsText(f);
}
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function stPill(v){
  if(v===2) return '<span class="pill g">محسوب</span>';
  if(v===1) return '<span class="pill warn">ناقص</span>';
  return '<span class="pill nr">مش مطلوب</span>';
}
/* بيانات قديمة (قبل الاختبارات المطلوبة): 1=محسوب و0=ناقص */
function normT(s){
  const t=(s&&s.t)||{};
  if(s&&s.req) return {g:t.g,a:t.a,p:t.p,c:t.c,s:t.s||0,x:t.x||0};
  const m=v=>(v===1?2:1);
  return {g:m(t.g),a:m(t.a),p:m(t.p),c:m(t.c),s:m(t.s||0),x:m(t.x||0)};
}
function renderLog(){
  const wrap=$('logWrap'); if(!wrap) return;
  let arr=logRead();
  const q=($('logSearch')?$('logSearch').value.trim().toLowerCase():'');
  const sort=$('logSort')?$('logSort').value:'new';
  if(q) arr=arr.filter(s=>[s.code,s.client,s.project,s.date].join(' ').toLowerCase().indexOf(q)>=0);
  /* الترتيب بتاريخ العينة نفسه (YYYY-MM-DD) — واللي مالهوش تاريخ يروح الآخر دايماً */
  const bySaved=(a,b)=>(a.u||0)-(b.u||0);
  const byCode=(a,b)=>String(a.code||'').localeCompare(String(b.code||''),'ar',{numeric:true});
  const tie=(a,b,desc)=>(desc? -bySaved(a,b): bySaved(a,b)) || byCode(a,b);
  const dateOrder=(desc)=>(a,b)=>{
    const da=String(a.date||''), db=String(b.date||'');
    if(!da && !db) return tie(a,b,desc);
    if(!da) return 1;                 /* بدون تاريخ → آخر الجدول */
    if(!db) return -1;
    if(da!==db) return desc ? (da<db?1:-1) : (da<db?-1:1);
    return tie(a,b,desc);             /* نفس التاريخ → الأحدث حفظاً، وبعدين الكود */
  };
  const cmp={
    new: dateOrder(true),             /* الأحدث أولاً — الافتراضي */
    old: dateOrder(false),
    code: byCode,
    saved: (a,b)=> -bySaved(a,b) || byCode(a,b)
  }[sort]||dateOrder(true);
  arr=arr.slice().sort(cmp);
  const total=logRead().length;
  if($('logCount')) $('logCount').textContent=total?((q?(arr.length+' من '+total):total)+' عينة'):'فاضي';
  if(!arr.length){
    wrap.innerHTML='<div class="note">'+(q?'مفيش نتايج للبحث ده.':'مفيش عينات محفوظة لسه — املأ بيانات العينة فوق، وبعد ما تسجل القراءات اضغط «حفظ في السجل» في شريط أي تبويب.')+'</div>';
    return;
  }
  const mark=(code,tab)=> fHas(code,tab)
    ? '<a href="#" onclick="viewFormPhoto(\''+esc(code)+'\',\''+tab+'\');return false;" title="صورة فورمة '+esc(FORM_TABNAME[tab])+'" style="text-decoration:none;font-size:11.5px;margin-right:3px">📷</a>'
    : '';
  const rows=arr.map(s=>{
    const t=normT(s);
    return '<tr>'+
      '<td data-l="الكود"><b>'+esc(s.code)+'</b></td>'+
      '<td data-l="التاريخ">'+esc(s.date||'—')+'</td>'+
      '<td data-l="العميل">'+esc(s.client||'—')+'</td>'+
      '<td data-l="المشروع">'+esc(s.project||'—')+'</td>'+
      '<td data-l="التدرج">'+stPill(t.g)+mark(s.code,'gradation')+'</td>'+
      '<td data-l="أتربيرج">'+stPill(t.a)+mark(s.code,'atterberg')+'</td>'+
      '<td data-l="البروكتور">'+stPill(t.p)+mark(s.code,'proctor')+'</td>'+
      '<td data-l="التصنيف">'+stPill(t.c)+'</td>'+
      '<td data-l="الكثافة النوعية">'+stPill(t.s)+mark(s.code,'d854')+'</td>'+
      '<td data-l="الركام الخشن">'+stPill(t.x)+mark(s.code,'c127')+'</td>'+
      '<td class="racts">'+(fLegacy(s.code)?'<button class="btn" title="صورة قديمة مش مربوطة بتبويب" onclick="viewFormPhoto(\''+esc(s.code)+'\',\'*\')">📷</button>':'')+
        '<button class="btn primary" onclick="editSample(\''+s.id+'\')">تعديل</button>'+
        '<button class="btn" onclick="openSample(\''+s.id+'\')">فتح</button>'+
        '<button class="btn" onclick="duplicateSample(\''+s.id+'\')">نسخة</button>'+
        '<button class="btn danger" onclick="deleteSample(\''+s.id+'\')">حذف</button></td>'+
    '</tr>';
  }).join('');
  wrap.innerHTML='<div class="logtable"><table><thead><tr>'+
    '<th>الكود</th><th>التاريخ</th><th>العميل</th><th>المشروع</th><th>التدرج</th><th>أتربيرج</th><th>البروكتور</th><th>التصنيف</th><th>الكثافة النوعية</th><th>الركام الخشن</th><th>إجراءات</th>'+
    '</tr></thead><tbody>'+rows+'</tbody></table></div>';
}

/* ══════════════════ إخفاء سجلات المنصات الداخلية ══════════════════
   السجل الأساسي بقى تبويب «سجل العينات» في المنصة الموحدة.
   بنخفي سجل كل منصة بالـ CSS من برّه — ملفات المنصات نفسها ما اتلمستش. */
const INNER_LOG_HIDE={
  gradation:'#btn_log,#tab_log,[onclick*="switchMainTab(\'log\')"]',
  proctor:'#tabBtnLog,#panel-log,.logsave,#logChip1557,#logChip698,[onclick*="SampleLog"]'
};
function hideInnerLogs(t,doc){
  if(!doc||!doc.head) return;
  const sel=INNER_LOG_HIDE[t];
  if(!sel) return;
  if(doc.getElementById('qlp-hide-logs')) return;
  const st=doc.createElement('style');
  st.id='qlp-hide-logs';
  st.textContent=sel+'{display:none!important}';
  doc.head.appendChild(st);
}

/* ══════════════════ زرار الحفظ اللي جوه المنصة نفسها ══════════════════
   كل منصة أصلية فيها زرار «حفظ في سجل العينات» جوه التبويب (btn-log-save في
   التدرج، logsave في البروكتور). الزرار ده كان بيحفظ في سجل المنصة القديم
   (IndexedDB خاص بيها) — والتبويب السادس بيقرا سجل المنصة الموحدة بس،
   فالعينة كانت بتتحفظ فعلًا وتفضل مستخبية. بقى بيحفظ في سجل المنصة الموحدة. */
const INNER_SAVE_SEL='.btn-log-save,.logsave';
/* تغيير طريقة الدمك في البروكتور بيغيّر منخل التصحيح — بنعيد السحب */
function wireProcMethods(dp){
  if(!dp) return;
  ['1557','698'].forEach(p=>{
    const el=dp.getElementById('compactionMethod'+p);
    if(!el||el.__qlpMethod) return;
    el.__qlpMethod=1;
    el.addEventListener('change',()=>{ setTimeout(()=>{ try{ syncLinks(false); refreshResults(); }catch(e){} },200); });
  });
}
function wireInnerSave(t,doc){
  if(!doc) return;
  let list=[];
  try{ list=[...doc.querySelectorAll(INNER_SAVE_SEL)]; }catch(e){ return; }
  list.forEach(b=>{
    if(b.__qlpSave) return;
    b.__qlpSave=1;
    try{ b.removeAttribute('onclick'); }catch(e){}
    b.onclick=function(ev){ if(ev){ ev.preventDefault(); ev.stopPropagation(); } saveFromTab(t); return false; };
  });
}

(function init(){
  try{
    const s=JSON.parse(localStorage.getItem(LS)||'{}');
    if(s.code) $('code').value=s.code;
    if(s.project) $('proj').value=s.project;
    if(s.client) $('client').value=s.client;
    if(s.date) $('date').value=s.date;
    if(s.testDate && $('testDate')) $('testDate').value=s.testDate;
    if(s.tech && $('techName')) $('techName').value=s.tech;
    if(s.consultant && $('consultant')) $('consultant').value=s.consultant;
    ST={code:s.code||'',project:s.project||'',client:s.client||'',date:s.date||'',
        testDate:s.testDate||'',tech:s.tech||'',consultant:s.consultant||'',show:s.show||{}};
    if(s.req) REQ={g:s.req.g?1:0,a:s.req.a?1:0,p:s.req.p?1:0,c:s.req.c?1:0};
  }catch(e){}
  syncReqUI();
  try{ syncShowUI(); }catch(e){}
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
  try{ renderFormPhoto(); }catch(e){}
  window.addEventListener('resize',function(){ try{ renderPhotoDock(); }catch(e){} });
  try{ logBoot(); }catch(e){ renderLog(); }
  try{ qlStatus(); }catch(e){}
  const h=(location.hash||'').replace('#','');
  if(h&&['summary','gradation','atterberg','proctor','d854','c127','classification','log'].indexOf(h)>=0) show(h);
  const frames=['f-gradation','f-atterberg','f-proctor','f-classification','f-d854','f-c127'];
  const idToTab={'f-gradation':'gradation','f-atterberg':'atterberg','f-proctor':'proctor',
                 'f-classification':'classification','f-d854':'d854','f-c127':'c127'};
  let left=frames.length;
  frames.forEach(id=>{
    const f=$(id);
    f.addEventListener('load',()=>{
      /* أي زرار طباعة جوه المنصة نفسها يطبع نسختها هي (مش صفحة المنصة الموحدة) */
      try{ f.contentWindow.print=function(){ printTabFor(idToTab[id]); }; }catch(e){}
      /* خط الأساس قبل أي بيانات تتكتب في المنصة */
      try{ if(idToTab[id]!=='classification') baseOf(idToTab[id]); }catch(e){}
      /* إخفاء السجلات الداخلية جوه المنصات (من غير أي لمس لكود المنصة) */
      try{ hideInnerLogs(idToTab[id], f.contentDocument); }catch(e){}
      try{ wireInnerSave(idToTab[id], f.contentDocument); }catch(e){}
      try{ wireMarks(f.contentDocument); }catch(e){}
      try{ injectFastEntry(idToTab[id], f.contentDocument); }catch(e){}
      if(ST.code||ST.project||ST.client||ST.date) setTimeout(applyToAll,200);
      left--;
      if(left===0) setTimeout(refreshResults,400);
    });
  });
  /* زرار الحفظ جوه التبويب ممكن يبان قبل ما التبويب نفسه يخلص تحميل،
     فبنعيد الربط كل ثانية لحد ما التحميل يخلص (أقصى حاجة 40 ثانية) */
  let wireTries=0;
  const wireTimer=setInterval(()=>{
    ['gradation','atterberg','proctor','d854','c127'].forEach(t=>{ try{ injectFastEntry(t,docOf(t)); }catch(e){} });
    ['gradation','atterberg','proctor'].forEach(t=>{ try{ wireInnerSave(t,docOf(t)); }catch(e){} });
    try{ wireProcMethods(docOf('proctor')); }catch(e){}
    if(++wireTries>=40) clearInterval(wireTimer);
  },1000);
  setInterval(()=>{ if(document.querySelector('#tabs button.active')?.dataset.t==='summary') refreshResults(); },4000);
})();

/* ══════════ شريط الخطوات ١ من ٣ + التقرير المجمّع ══════════ */
var STEP_TABS=['gradation','atterberg','proctor','classification'];
var STEP_MAP={gradation:'g',atterberg:'a',proctor:'p',classification:'cls'};
var __TAB='summary', __REPORTED=false;

(function(){
  var _show=show;
  show=function(t){ _show(t); __TAB=t; if(typeof updateStepper==='function') updateStepper(); };
  var _refresh=refreshResults;
  refreshResults=function(){ _refresh(); if(typeof updateStepper==='function') updateStepper(); };
})();

function stepHasData(t){
  var R=window.__RES||{};
  var k=STEP_MAP[t]; if(!k) return false;
  if(k==='cls') return !!(R.cls&&(R.cls.uscs||R.cls.aashto));
  var v=R[k];
  if(!v) return false;
  return (t==='gradation') ? isFinite(v.p200) : (t==='atterberg' ? isFinite(v.ll) : isFinite(v.mdd));
}

function updateStepper(){
  var bar=document.getElementById('stepper'); if(!bar) return;
  var t=__TAB;
  if(STEP_TABS.indexOf(t)<0){ bar.classList.add('off'); return; }
  bar.classList.remove('off');
  var has=stepHasData(t);
  var cur=has?(__REPORTED?3:2):1;
  bar.querySelectorAll('.stp').forEach(function(b){
    var n=+b.dataset.s;
    b.classList.toggle('done', n<cur);
    b.classList.toggle('now', n===cur);
  });
  var l1=document.getElementById('stpLine1'), l2=document.getElementById('stpLine2');
  if(l1) l1.classList.toggle('on', cur>1);
  if(l2) l2.classList.toggle('on', cur>2);
  var now=document.getElementById('stpNow');
  if(now) now.textContent=['','١','٢','٣'][cur]+' من ٣';
}

function gotoStep(n){
  var t=__TAB;
  if(STEP_TABS.indexOf(t)<0){ flash('افتح تبويب اختبار الأول'); return; }
  if(n===1){
    try{ var f=document.getElementById('f-'+t); if(f&&f.contentWindow) f.contentWindow.scrollTo(0,0); }catch(e){}
    flash('املا القراءات في التبويب');
    return;
  }
  if(n===2){
    try{ recalcAll(); }catch(e){}
    try{ refreshResults(); }catch(e){}
    flash('تم الحساب');
    return;
  }
  openCombinedReport();
}

/* ── اختيار اختبارات التقرير ── */
var RPT_KEY='qlp_rpt_sel_v1';
var RPT_STYLE_KEY='qlp_rpt_style_v1';
function rptStyle(){ try{ return localStorage.getItem(RPT_STYLE_KEY)==='classic'?'classic':'color'; }catch(e){ return 'color'; } }
function setRptStyle(v){
  v=(v==='classic')?'classic':'color';
  try{ localStorage.setItem(RPT_STYLE_KEY,v); }catch(e){}
  try{ Array.prototype.forEach.call(document.querySelectorAll('input[name="rptStyle"],input[name="rptStylePrev"]'),function(el){ el.checked=(el.value===v); }); }catch(e){}
  rptInit();
  var pm=document.getElementById('rptPrevModal');
  if(pm&&pm.classList.contains('on')){ rptPrevRebuild(); }
}
/* أنماط تقارير التبويبات نفسها (التدرج 1..4، البروكتور 4 قوالب) بتتختار من هنا */
function rptPlatStyle(t,v,silent){
  if(!silent){ try{ localStorage.setItem('qlp_rpt_plat_'+t,v); }catch(e){} }
  var f=document.getElementById('f-'+(t==='g'?'gradation':'proctor'));
  if(!f||!f.contentWindow) return;
  var w=f.contentWindow;
  try{
    if(t==='g' && typeof w.setReportStyle==='function'){ w.setReportStyle(parseInt(v,10)||1); }
    if(t==='p'){
      ['1557','698'].forEach(function(k){
        var sel=w.document.getElementById('reportTemplate'+k);
        if(sel){ sel.value=v; sel.dispatchEvent(new Event('change',{bubbles:true})); }
      });
      if(typeof w.calcAll==='function'){ try{ w.calcAll('1557'); }catch(e){} }
    }
  }catch(e){}
}
function rptPlatStyleInit(){
  try{
    var g=document.getElementById('rptStyleG'), p=document.getElementById('rptStyleP');
    if(g) g.value=localStorage.getItem('qlp_rpt_plat_g')||'1';
    if(p) p.value=localStorage.getItem('qlp_rpt_plat_p')||'classic';
  }catch(e){}
}
/* معاينة التقرير قبل الطباعة */
function rptPrevOpen(doc){
  var m=document.getElementById('rptPrevModal'); if(!m) return false;
  var f=document.getElementById('rptPrevFrame'); if(!f) return false;
  try{ window.__rptDoc=doc; }catch(e){}
  /* المعاينة بس: بنكبّر المستند لعرض المودال عشان تبان الصفحة بعرضها الكامل،
     والطباعة بتاخد __rptDoc الأصلي من غير التكبير ده */
  var sep='<style>.pgcover,.pgwrap{margin-bottom:16px!important;box-shadow:0 2px 9px rgba(15,23,42,.30)}</style>';
  var zs=sep+'<scr'+'ipt>(function(){function f(){try{var w=document.documentElement.clientWidth||0;if(!w||!document.body)return;var z=Math.min(2.4,Math.max(.35,w/'+PAGE_W+'));document.body.style.zoom=z.toFixed(4);}catch(e){}}f();window.addEventListener("resize",f);setTimeout(f,300);})();</scr'+'ipt>';
  f.srcdoc=doc.replace('</body>', zs+'</body>'); m.classList.add('on');
  var msg=document.getElementById('rptPrevMsg'); if(msg) msg.textContent='';
  return true;
}
function closeRptPrev(){ var m=document.getElementById('rptPrevModal'); if(m) m.classList.remove('on'); }
function rptPrevRebuild(){
  var msg=document.getElementById('rptPrevMsg');
  if(msg) msg.textContent='بجهّز المعاينة بالنمط الجديد…';
  try{ _buildCombinedReport(); }catch(e){ if(msg) msg.textContent='حصل خطأ في بناء المعاينة'; }
}
function rptPrevPrint(){
  var doc=''; try{ doc=window.__rptDoc||''; }catch(e){}
  if(!doc){ flash('مفيش تقرير جاهز'); return; }
  var w=window.open('','_blank');
  if(!w){ flash('المتصفح منع النافذة — اسمح بالنوافذ المنبثقة'); return; }
  w.document.open(); w.document.write(doc); w.document.close();
  setTimeout(function(){ try{ w.focus(); w.print(); }catch(e){} },700);
}
function rptStyleInit(){
  var v=rptStyle();
  Array.prototype.forEach.call(document.querySelectorAll('input[name="rptStyle"]'), function(el){ el.checked=(el.value===v); });
}
function rptSel(){ try{ var o=JSON.parse(localStorage.getItem(RPT_KEY)||'null'); return o&&typeof o==='object'?o:{g:1,a:1,p:1,s:1,c:1}; }catch(e){ return {g:1,a:1,p:1,s:1,c:1}; } }
function rptToggle(k,on){ var s=rptSel(); s[k]=on?1:0; try{ localStorage.setItem(RPT_KEY,JSON.stringify(s)); }catch(e){} rptInit(); }
function rptInit(){
  try{ rptStyleInit(); }catch(e){}
  var s=rptSel();
  ['g','a','p','s','c'].forEach(function(k){ var el=document.getElementById('rpt'+k.toUpperCase()); if(el) el.checked=!!s[k]; });
  var any=!!(s.g||s.a||s.p||s.s||s.c);
  var btn=document.getElementById('rptBtn'); if(btn) btn.disabled=!any;
  var note=document.getElementById('rptNote');
  if(note){
    note.classList.toggle('ok',any);
    var ready=false; try{ ready=(s.g&&stepHasData('gradation'))||(s.a&&stepHasData('atterberg'))||(s.p&&stepHasData('proctor')); }catch(e){ ready=true; }
    note.textContent=!any?'علّم على اختبار واحد على الأقل.':(ready?'بيطبع تقرير كل تبويب كامل بنمطه، ورا بعض في مستند واحد، وبيانات المشروع والعينة مرة واحدة فوق.':'لسه مفيش نتايج محسوبة — احسب النتايج في التبويبات الأول، وبعدها اطبع التقرير.');
  }
}
if(document.readyState!=='loading') setTimeout(rptInit,0); else document.addEventListener('DOMContentLoaded',rptInit);
if(document.readyState!=='loading') setTimeout(rptPlatStyleInit,0); else document.addEventListener('DOMContentLoaded',rptPlatStyleInit);

/* ── بناء التقرير المجمّع ── */
function rptKV(list){
  return '<div class="rp-kpi">'+list.map(function(x){
    return '<div class="rp-k"><span>'+x[0]+'</span><b>'+x[1]+'</b></div>';
  }).join('')+'</div>';
}
function rptSection(t,title){
  var has=stepHasData(t);
  var head='<section class="rp-sec">'
    +'<div class="rp-h"><span class="rp-n">'+title.n+'</span><h2>'+title.t+'</h2><span class="rp-code">'+title.c+'</span></div>';
  var R=(window.__RES||{});
  var kv=null,note='';
  if(t==='gradation'){
    var g=R.g;
    if(has&&g&&isFinite(g.p200)){
      kv=[['مار No.4',fmt(g.p4,1)+'%'],['مار No.10',fmt(g.p10,1)+'%'],['مار No.40',fmt(g.p40,1)+'%'],
          ['مار No.200',fmt(g.p200,1)+'%'],['D10',fmt(g.d10,2)+' مم'],['D30',fmt(g.d30,2)+' مم'],
          ['D60',fmt(g.d60,2)+' مم'],['Cu',fmt(g.cu,2)],['Cc',fmt(g.cc,2)]];
      var cls=[];
      if(g.uscs) cls.push('USCS: '+g.uscs+(g.uscsName?(' — '+g.uscsName):''));
      if(g.aashto) cls.push('AASHTO: '+g.aashto);
      if(g.gi!==undefined&&g.gi!==null&&g.gi!=='') cls.push('GI: '+g.gi);
      if(cls.length) note='<div class="rp-note">'+cls.join('  ·  ')+'</div>';
    }
  }
  if(t==='atterberg'){
    var a=R.a;
    if(has&&a&&isFinite(a.ll)){
      kv=[['حد السيولة LL',fmt(a.ll,1)+'%'],['حد اللدونة PL',fmt(a.pl,1)+'%'],['معامل اللدونة PI',fmt(a.pi,1)+'%']];
    }
  }
  if(t==='proctor'){
    var p=R.p;
    if(has&&p&&isFinite(p.mdd)){
      kv=[['الكثافة الجافة القصوى MDD',fmt(p.mdd,3)+' جم/سم³'],['المحتوى المائي الأمثل OMC',fmt(p.omc,1)+'%']];
      if(isFinite(p.mddCorr)&&p.mddCorr>0) kv.push(['MDD بعد التصحيح',fmt(p.mddCorr,3)+' جم/سم³']);
    }
  }
  if(!kv) return head+'<div class="rp-miss">غير مُسجَّل — الاختبار ده مش محسوب في العينة الحالية.</div></section>';
  return head+rptKV(kv)+note+'</section>';
}

function _b64(str){ return btoa(unescape(encodeURIComponent(str))); }
function _esc(str){ return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
var RPT_W={gradation:794,atterberg:1000,proctor:900,d854:900,c127:900};
function _stripBrand(root){
  var bad=['منصة القصبي','دليل الأكواد','mohamedsd-lab','MATERIALS AND DESIGN'];
  var els=root.querySelectorAll('*');
  for(var i=els.length-1;i>=0;i--){
    var el=els[i]; if(el.children.length>2) continue;
    var t=el.textContent||''; if(!t||t.length>200) continue;
    for(var k=0;k<bad.length;k++){ if(t.indexOf(bad[k])>=0){ if(el.parentNode) el.parentNode.removeChild(el); break; } }
  }
}
function _stripPageNo(root){
  var els=root.querySelectorAll('*');
  for(var i=0;i<els.length;i++){
    var el=els[i]; if(el.children.length>3) continue;
    var t=(el.textContent||'').replace(/\s+/g,' ').trim();
    if(t.length>48) continue;
    if(/page/i.test(t) && /\d+\s*(of|\/)\s*\d+/i.test(t)) el.style.display='none';
  }
}
function _imgFromCanvas(d,cv,u){
  var im=d.createElement('img'); im.src=u;
  var w0=cv.offsetWidth||cv.width||300, h0=cv.offsetHeight||cv.height||200;
  im.setAttribute('width',w0); im.setAttribute('height',h0);
  im.style.cssText='max-width:100%;height:auto;display:block';
  return im;
}
function platReport(t,W0,opts){
  var f=document.getElementById('f-'+t); if(!f||!f.contentDocument) return null;
  var w=f.contentWindow, d=f.contentDocument, node=null;
  try{ if(!(t==='gradation' && w.__cap && w.__cap.length>800)) _prepPlatform(t); }catch(e){}
  var body='', css='', dir=(t==='atterberg')?'rtl':'ltr';
  if(t==='gradation' && w.__cap && w.__cap.length>800){
    var cap=w.__cap;
    var mm=cap.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    var re=/<style[^>]*>([\s\S]*?)<\/style>/gi, m2;
    while((m2=re.exec(cap))){ css+=m2[1]+'\n'; }
    body=(mm?mm[1]:cap).replace(/Page\s*\d+\s*of\s*\d+/gi,'');
    body=body.replace(/<img[^>]*ql-lh-(head|foot)[^>]*>/gi,'');
    body=body.replace(/<([a-z]+)[^>]*>[^<]*(?:mohamedsd-lab|Platform\s*:)[^<]*<\/\1>/gi,'');
    body=body.replace(/MATERIALS AND DESIGN/gi,'');
  } else {
    if(t==='gradation') node=d.getElementById('a4Report');
    else if(t==='atterberg') node=d.getElementById('reportWrapper');
    else if(t==='d854') node=d.getElementById('reportD854');
    else if(t==='c127') node=d.getElementById('reportC127');
    else node=d.getElementById('reportOverlay1557')||d.getElementById('reportOverlay698');
    if(!node) return null;
    var st=node.style, prev=[st.display, st.visibility, st.position, st.left, st.top], forced=false;
    if(!node.offsetHeight || w.getComputedStyle(node).display==='none'){
      st.display='block'; st.visibility='hidden'; st.position='absolute'; st.left='-12000px'; st.top='0'; forced=true;
    }
    var clone=node.cloneNode(true);
    if(forced){ clone.style.display='block'; clone.style.visibility='visible'; clone.style.position='static'; clone.style.left='auto'; clone.style.top='auto'; }
    var si=node.querySelectorAll('input,select,textarea'), di=clone.querySelectorAll('input,select,textarea');
    for(var i=0;i<di.length;i++){
      var src=si[i], el=di[i], v=src?(src.value||''):'';
      var sp=d.createElement('span'); sp.textContent=v; sp.style.cssText='font:inherit;color:inherit';
      if(el.parentNode) el.parentNode.replaceChild(sp, el);
    }
    Array.prototype.forEach.call(clone.querySelectorAll('button,.btn,.btn-calc,.no-print'), function(b){ if(b.parentNode) b.parentNode.removeChild(b); });
    if(t==='gradation' && w.__png && w.__png.grad){
      var gd=clone.querySelector('#reportChartDiv');
      if(gd){ var gi=d.createElement('img'); gi.src=w.__png.grad; gi.style.cssText='width:100%;height:auto;display:block'; gd.innerHTML=''; gd.appendChild(gi); }
    }
    if(t==='proctor'){
      var pi=clone.querySelector('#rp-chartImg');
      if(pi){ if(w.__pngP){ pi.src=w.__pngP; pi.style.width='100%'; pi.style.maxWidth='100%'; pi.style.height='auto'; } else if(pi.parentNode){ pi.parentNode.style.display='none'; } }
    }
    if(t==='atterberg' && w.__png){
      var pmap={'flowChartReport':w.__png.flow2||w.__png.flow,'plasticityChartReport':w.__png.plast2||w.__png.plast};
      Array.prototype.forEach.call(clone.querySelectorAll('canvas'), function(cv){
        var u=pmap[cv.id];
        if(!cv.parentNode) return;
        if(u){ cv.parentNode.replaceChild(_imgFromCanvas(d,cv,u), cv); return; }
        if(!pmap.hasOwnProperty(cv.id)) return;
        var ph=d.createElement('div');
        ph.style.cssText='display:flex;align-items:center;justify-content:center;height:100%;color:#9ca3af;font-size:9px;text-align:center;padding:4px';
        ph.textContent='Chart not available — run calculation first';
        cv.parentNode.replaceChild(ph, cv);
      });
    }
    var sc=node.querySelectorAll('canvas'), dc=clone.querySelectorAll('canvas');
    for(var j=0;j<dc.length;j++){
      try{ var u2=sc[j].toDataURL('image/png'); if(u2 && u2.length>4000 && dc[j].parentNode) dc[j].parentNode.replaceChild(_imgFromCanvas(d,dc[j],u2), dc[j]); }catch(e){}
    }
    if(clone.className && /overlay/.test(clone.className)){
      clone.style.position='static'; clone.style.inset='auto'; clone.style.background='#fff';
      clone.style.padding='0'; clone.style.overflow='visible'; clone.style.zIndex='auto';
    }
    st.display=prev[0]; st.visibility=prev[1]; st.position=prev[2]; st.left=prev[3]; st.top=prev[4];
    try{ if(t==='proctor' && typeof w.closeReport1557==='function' && !prev[0]) w.closeReport1557(); }catch(e){}
    /* لو التبويب اطبع لوحده قبل كده بتكون صور الكليشيه اتضافت جواه — بنشيلها هنا
       عشان التقرير المجمع بيحط الهيدر والفوتر بنفسه */
    Array.prototype.forEach.call(clone.querySelectorAll('.ql-lh-head,.ql-lh-foot'), function(x){ if(x.parentNode) x.parentNode.removeChild(x); });
    _stripBrand(clone); _stripPageNo(clone);
    body=clone.outerHTML;
    Array.prototype.forEach.call(d.querySelectorAll('style'), function(x){ css+=x.textContent+'\n'; });
  }
  if((t==='d854'||t==='c127') && opts && opts.h){
    var fillCss='<style>.rptfill{display:flex;flex-direction:column;box-sizing:border-box}'
      +'.rptfill>section{flex:1 1 auto;display:flex;flex-direction:column;min-height:0}'
      +'.rptfill .rpt-grow{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}'
      +'.rptfill .rpt-grow>table{height:100%;flex:1 1 auto}'
      +'.rptfill .rpt-grow>table td,.rptfill .rpt-grow>table th{vertical-align:middle}</style>';
    body='<div class="rptfill" style="height:'+opts.h+'px">'+fillCss+body+'</div>';
  }
  var W=W0||RPT_W[t]||794;
  /* التقارير بترسم بعرض ثابت، فقواعد الموبايل الخاصة بالمنصات مش لازم تشتغل هنا:
     لو عرض الإطار أقل من 768px كانت الجداول بتتحول عمود واحد والتقرير يطول ويتصغر. */
  var force='.rep-grid{grid-template-columns:1fr 1fr!important}'
    +'.rep-header{flex-wrap:nowrap!important}.rep-headerbox{min-width:190px!important;width:auto!important}'
    +'.rep-sign{flex-direction:row!important}.rep-chart-row{flex-direction:row!important}'
    +'.rep-mdd-box{width:auto!important;min-width:190px!important}'
    +'.report-page{max-width:100%!important;font-size:10px!important;line-height:1.25!important}'
    +'.rep-table{font-size:8.5px!important}.rep-table th,.rep-table td{padding:2px 3px!important}'
    +'.rep-box{font-size:9px!important}'
    /* تقرير أتربيرج بيتثبت على 196مم — بنخليه يملا عرض الإطار عشان يطلع بنفس عرض باقي التقارير */
    +'.report-wrapper{width:100%!important;max-width:100%!important;margin:0!important}';
  /* تقرير البروكتور قصير عن الصفحة، فخانة الرسم بتتحدد بالبكسل من بره */
  var stretch='';
  /* رسمة البروكتور في التقرير لازم تاخد عرض الخانة كله مهما كان مقاس الشاشة */
  stretch+='html,body{overflow:hidden!important}::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}'
    +'#rp-chartImg,.rep-chart-row img{width:100%!important;max-width:100%!important;height:228px!important;max-height:none!important;flex:1 1 100%!important;object-fit:fill!important;display:block!important}'
    +'.rep-chart-row{width:100%!important;align-items:stretch!important;height:228px!important}'
    +'.rep-box-body{padding:4px!important}';
  if(opts && opts.chartH){
    stretch='#rp-chartImg{height:'+opts.chartH+'px!important;max-height:none!important;width:100%!important;object-fit:contain!important}'
      +'.rep-chart-row{align-items:stretch!important}';
  }
  /* رسوم أتربيرج جوه تقريرها في خانة بارتفاع ثابت — الصورة لازم تفضل جواها */
  stretch+='.rpt-chart-canvas-wrap img{width:100%!important;height:100%!important;object-fit:contain!important;display:block}'
    +'.rpt-pl-charts-row{display:grid!important;grid-template-columns:34% minmax(0,1fr)!important;grid-auto-rows:auto!important;gap:0!important;align-items:stretch!important;min-height:0!important}'
    +'.rpt-pl-side{grid-column:1!important;grid-row:1!important;flex:none!important;min-width:0!important;display:flex!important;flex-direction:column!important}'
    +'.rpt-charts-side{display:contents!important}'
    +'.rpt-charts-side>.rpt-chart-box:nth-child(1){grid-column:2!important;grid-row:1!important;height:188px!important;max-width:100%!important}'
    +'.rpt-charts-side>.rpt-chart-box:nth-child(2){grid-column:1/-1!important;grid-row:2!important;height:178px!important;margin-top:3px!important;max-width:100%!important;width:100%!important}'
    +'.rpt-chart-box{display:flex!important;flex-direction:column!important;min-height:0!important;min-width:0!important;max-width:100%!important;overflow:hidden!important}'
    +'.rpt-chart-canvas-wrap{height:auto!important;flex:1 1 auto!important;min-height:0!important;padding:3px!important;overflow:hidden!important}'
    +'.rpt-chart-title{font-size:7.5px!important;padding:1px 6px!important}'
    +'.rpt-pl-side .rpt-pl-table td{padding:5px 5px!important}'
    +'.rpt-pl-side .rpt-pl-table th{padding:2px 4px!important}';
  /* نمط كلاسيك: أبيض وأسود بالكامل، من غير أي تعبئة ملوّنة */
  var classic='';
  if(rptStyle()==='classic'){
    classic='*{color:#000!important;background-color:transparent!important;background-image:none!important;box-shadow:none!important;border-color:#000!important}'
      +'body{background:#fff!important}'
      +'img{filter:grayscale(1) contrast(1.05)!important}'
      +'.rep-box h3,.rep-table caption,.rpt-section-title,.rpt-table th,.rep-table th,.rpt-chart-title,.rpt-header-box,.rpt-results-box,.rpt-box-head,.rpt-th{background:#fff!important;color:#000!important}'
      +'.rep-flag,.rep-box.results .rep-box-body{background:#000!important}'
      +'.rep-box.results .rep-box-body{background:#fff!important}'
      +'.rep-table tbody tr:nth-child(even){background:#fff!important}';
  }
  var html='<!doctype html><html lang="en" dir="'+dir+'"><head><meta charset="utf-8"><style>'+css+'</style>'
    +'<style>html,body{margin:0;background:#fff}body{width:'+W+'px;overflow-x:hidden}img{max-width:100%}'+force+stretch+classic+'</style></head><body>'+body+'</body></html>';
  return {html:html,w:W};
}
function _measureH(html,W){
  return new Promise(function(res){
    var f=document.createElement('iframe');
    f.style.cssText='position:fixed;left:-20000px;top:0;width:'+W+'px;height:900px;border:0;visibility:hidden';
    document.body.appendChild(f);
    var d=f.contentDocument||f.contentWindow.document;
    d.open(); d.write(html); d.close();
    function meas(){
      var h=0;
      try{
        var b=d.body, top=b.getBoundingClientRect().top, maxB=0;
        for(var i=0;i<b.children.length;i++){
          var el=b.children[i];
          if(el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.tagName==='LINK') continue;
          var rc=el.getBoundingClientRect();
          if(rc.height>0 && rc.bottom>maxB) maxB=rc.bottom;
        }
        h=Math.ceil(maxB-top);
        if(!h||h<200) h=Math.max(b.scrollHeight||0, d.documentElement.scrollHeight||0);
      }catch(e){}
      if(f.parentNode) f.parentNode.removeChild(f);
      res(h||1000);
    }
    var imgs=[].slice.call((d.images||[]));
    var n=imgs.length, done=0, fired=false;
    function fin(){ if(fired) return; fired=true; setTimeout(meas,60); }
    if(!n){ setTimeout(fin,90); return; }
    imgs.forEach(function(im){
      if(im.complete){ if(++done>=n) fin(); }
      else { im.onload=im.onerror=function(){ if(++done>=n) fin(); }; }
    });
    setTimeout(fin,1800);
  });
}
/* صفحة A4 واحدة بهامش 8مم = 1062px؛ بنسيب فرق أمان عشان مفيش صفحة تانية تطلع فاضية */
var PAGE_H=1040;
/* عرض المحتوى في صفحة A4 بعد هامش 8مم = 194مم ≈ 733px. قبل كده كان 718 ثابت،
   فكان المحتوى بيقعد في نص الصفحة ويسيب فراغ أبيض يمين وشمال. */
var PAGE_W=733;
/* الكليشيه: صورة الهيدر بعرض الصفحة كامل وبنسبها الأصلية، والفوتر كذلك.
   بنحسب ارتفاعهم الفعلي ونسيب الباقي للمحتوى — مفيش قص ومفيش تعارف فوق بعض. */
function lhBlock(kind,scale){
  var o=lhRead(); var im=o&&o[kind];
  if(!im||!im.src||!im.w||!im.h) return {html:'',h:0};
  var s=scale||1;
  var W=Math.round(PAGE_W*s);
  var H=Math.round(W*(im.h/im.w));
  return {html:'<div class="lh" style="width:'+W+'px;margin:0 auto"><img src="'+im.src+'" alt=""></div>',h:H};
}
/* لو الهيدر+الفوتر واخدين أكتر من نص الصفحة (كليشيه بصفحة كاملة مثلاً) بنصغّرهم
   سوا بنفس النسبة عشان يفضل للمحتوى مساحة معقولة */
function lhSet(){
  var h=lhBlock('h'), f=lhBlock('f');
  var tot=h.h+f.h, max=Math.round(PAGE_H*0.50);
  if(tot>max&&tot>0){ var k=max/tot; h=lhBlock('h',k); f=lhBlock('f',k); }
  return {h:h,f:f};
}
function lhHead(){ return lhBlock('h'); }
function lhFoot(){ return lhBlock('f'); }
/* شبكة أمان جوه مستند التقرير: بتشتغل لحظة الطباعة، فلو أي صفحة زادت عن طول A4
   (خط مختلف، صورة، متصفح مختلف) بتصغر المحتوى بدل ما تطلع صفحة زيادة فاضية. */
var FIT_SCRIPT='<scr'+'ipt>(function(){'
+'function px(v){return parseFloat(v)||0}'
+'function fitCover(){var b=document.querySelector(".cov-body");if(!b)return;b.style.zoom="";var sh=b.scrollHeight;if(!sh)return;var over=sh-b.clientHeight;if(over>2){var z=Math.max(.7,b.clientHeight/sh);b.style.zoom=z.toFixed(3)}}'
+'function fitPages(){var list=document.querySelectorAll(".pgwrap");for(var i=0;i<list.length;i++){var sec=list[i];var sc=sec.querySelector(".pgsc");if(!sc)continue;var over=sec.scrollHeight-sec.clientHeight;if(over<=2)continue;var h=px(sc.style.height);var f=sc.querySelector("iframe");if(!f||!h)continue;var k=Math.max(.5,(h-over-2)/h);var m=/scale\\(([\\d.]+)\\)/.exec(f.style.transform||"");var s0=m?parseFloat(m[1]):1;var s1=s0*k;f.style.transform="scale("+s1.toFixed(4)+")";sc.style.height=Math.round(px(f.style.height)*s1)+"px";sc.style.width=Math.round(px(f.style.width)*s1)+"px"}}'
+'function all(){try{fitCover()}catch(e){}try{fitPages()}catch(e){}}'
+'var p=window.print;window.print=function(){all();try{p.call(window)}catch(e){}};'
+'if(document.readyState==="complete")all();else window.addEventListener("load",all);'
+'})();</scr'+'ipt>';
function _fitReport(t,avail,opts){
  avail=Math.max(300,avail);
  var W0=RPT_W[t]||794, Wmin=Math.round(W0*0.74);
  function rend(W,H){ return H*PAGE_W/W; }
  var isP=(t==='proctor');
  var r0=platReport(t,W0,isP?{chartH:340}:opts); if(!r0) return Promise.resolve(null);
  return _measureH(r0.html,W0).then(function(H0){
    if(isP){
      /* تقرير البروكتور قصير أو طويل حسب خانة الرسم، فبنظبط ارتفاع الرسمة
         عشان التقرير يملا الصفحة بنفس عرض باقي التقارير */
      var target=Math.round(avail*W0/PAGE_W);
      var ch=Math.max(150,Math.min(560,Math.round(340+(target-H0))));
      if(Math.abs(ch-340)>6){
        var r1=platReport(t,W0,{chartH:ch});
        return _measureH(r1.html,W0).then(function(H1){
          return {r:r1,W:W0,H:H1,S:Math.min(PAGE_W/W0,avail/H1)};
        });
      }
      return {r:r0,W:W0,H:H0,S:Math.min(PAGE_W/W0,avail/H0)};
    }
    if(rend(W0,H0)>=avail-4) return {r:r0,W:W0,H:H0,S:Math.min(PAGE_W/W0,avail/H0)};
    var rMin=platReport(t,Wmin,opts);
    return _measureH(rMin.html,Wmin).then(function(Hmin){
      if(rend(Wmin,Hmin)<=avail+2) return {r:rMin,W:Wmin,H:Hmin,S:Math.min(PAGE_W/Wmin,avail/Hmin)};
      var lo=Wmin, hi=W0, best=null;
      function step(){
        if(hi-lo<8) return Promise.resolve(best);
        var mid=Math.round((lo+hi)/2);
        var rm=platReport(t,mid,opts);
        return _measureH(rm.html,mid).then(function(Hm){
          if(rend(mid,Hm)<=avail+2){ best={r:rm,W:mid,H:Hm}; hi=mid; } else { lo=mid; }
          return step();
        });
      }
      return step().then(function(b){
        if(!b) b={r:rMin,W:Wmin,H:Hmin};
        return {r:b.r,W:b.W,H:b.H,S:Math.min(PAGE_W/b.W, avail/b.H)};
      });
    });
  });
}
function rptFull(t,title,no){
  var cap='<div class="pgcap"><b>Report '+title.n+' — '+title.t+'</b><span>'+title.c+'</span></div>';
  var lhF=lhSet(), lh=lhF.h, ft=lhF.f;
  /* 24 (شريط اسم التقرير) + 24 (فرق الأمان تحت المحتوى) + 18 (رقم الصفحة) */
  /* + مساحة كود التحقق اللي بيتحط في فوتر كل صفحة (qlsync بيرسمه بعد كده) عشان ما يزحمش المحتوى */
  var qrH=(window.QLV&&QLV.opts&&QLV.opts().qr)?54:0;
  var avail=PAGE_H-24-lh.h-ft.h-24-18-qrH;
  if(t==='d854'||t==='c127'){
    var W0=RPT_W[t]||900, S0=PAGE_W/W0, H0=Math.round(avail/S0);
    var rr=platReport(t,W0,{h:H0});
    if(!rr) return Promise.resolve('<section class="pgwrap">'+cap+lh.html+'<div class="rp-miss">Report not ready — run the calculation in the tab first.</div><div class="pgfoot">'+ft.html+'</div><div class="pgno">'+no+'</div></section>');
    return Promise.resolve('<section class="pgwrap">'+lh.html+cap
      +'<div class="pgsc" style="height:'+avail+'px;width:'+Math.round(W0*S0)+'px;overflow:hidden"><iframe class="pgf" style="width:'+W0+'px;height:'+H0+'px;transform:scale('+S0+');transform-origin:top right" srcdoc="'+_esc(rr.html)+'"></iframe></div>'
      +'<div class="pgfoot">'+ft.html+'</div>'
      +'<div class="pgno">'+no+'</div></section>');
  }
  var opts=null;
  return _fitReport(t,avail,opts).then(function(f){
    if(!f) return '<section class="pgwrap">'+cap+lh.html+'<div class="rp-miss">Report not ready — run the calculation in the tab first.</div><div class="pgfoot">'+ft.html+'</div><div class="pgno">'+no+'</div></section>';
    var r=f.r, H=f.H+24, S=f.S, H2=Math.ceil(H*S);
    try{ (window.__FIT=window.__FIT||[]).push([t,f.W,f.H,Math.round(S*1000)/1000,H2,Math.round(r.w*S)]); }catch(e){}
    return '<section class="pgwrap">'+lh.html+cap
      +'<div class="pgsc" style="height:'+H2+'px;width:'+Math.round(r.w*S)+'px"><iframe class="pgf" style="width:'+r.w+'px;height:'+H+'px;transform:scale('+S+');transform-origin:top right" srcdoc="'+_esc(r.html)+'"></iframe></div>'
      +'<div class="pgfoot">'+ft.html+'</div>'
      +'<div class="pgno">'+no+'</div></section>';
  });
}
function _snap(w,cv){
  try{ if(!cv) return '';
    if(w.Chart && w.Chart.getChart){ var ch=w.Chart.getChart(cv); if(ch){ try{ ch.options.animation=false; ch.resize(); ch.update('none'); if(ch.render) ch.render(); }catch(e){} } }
    var u=cv.toDataURL('image/png'); return (u&&u.length>4000)?u:'';
  }catch(e){ return ''; }
}
/* رسم أتربيرج بيتصور بمقاس الخانة اللي هيظهر فيها (وبدقة أعلى) عشان ما يطلعش صغير
   في نص الخانة ولا خطه يتعصر */
function _snapSized(w,cv,W,H){
  if(!cv) return '';
  var old=cv.getAttribute('style'), ch=null;
  try{
    ch=(w.Chart&&w.Chart.getChart)?w.Chart.getChart(cv):null;
    cv.style.width=W+'px'; cv.style.height=H+'px'; cv.style.maxWidth='none';
    if(ch){ try{ ch.resize(W,H); }catch(e){} try{ ch.options.animation=false; ch.update('none'); }catch(e){} }
  }catch(e){}
  var u='';
  try{ u=cv.toDataURL('image/png'); }catch(e){ u=''; }
  try{ if(old!=null) cv.setAttribute('style',old); else cv.removeAttribute('style'); }catch(e){}
  try{ if(ch) setTimeout(function(){ try{ ch.resize(); }catch(e){} },60); }catch(e){}
  return (u&&u.length>4000)?u:'';
}
function _prepPlatform(t){
  var f=document.getElementById('f-'+t); if(!f||!f.contentWindow) return;
  var w=f.contentWindow;
  if(t!=='gradation' && w.__prepped) return;
  if(t!=='gradation') w.__prepped=1;
  try{
    var el=f;
    while(el && el!==document.body){
      var cs=window.getComputedStyle(el);
      if(cs && (cs.display==='none'||cs.visibility==='hidden')){
        el.style.setProperty('display','block','important');
        el.style.setProperty('visibility','visible','important');
      }
      el=el.parentElement;
    }
  }catch(e){}
  try{ if(!w.__printHooked){ w.__printHooked=1; w.print=function(){}; } }catch(e){}
  try{
    if(t==='gradation'){
      w.__png={};
      try{
        if(typeof w.updateReportChart==='function') w.updateReportChart();
        var gdiv=w.document.getElementById('reportChartDiv');
        if(w.Plotly && gdiv && w.Plotly.toImage){
          w.Plotly.toImage(gdiv,{format:'png',width:1100,height:800,scale:2}).then(function(u){ w.__png.grad=u; }).catch(function(){});
        }
      }catch(e){}
      w.__cap='';
      w.open=function(){ return {document:{open:function(){},write:function(h){ w.__cap+=h; },close:function(){}}, focus:function(){}, print:function(){}, closed:false}; };
      if(typeof w.printReport==='function') w.printReport();
    } else if(t==='atterberg'){
      w.__png={};
      try{ w.switchTab(3); }catch(e){}
      setTimeout(function(){
        try{ w.__png.flow=_snap(w, w.document.getElementById('flowChartTab3')); }catch(e){}
        try{ w.switchTab(4); }catch(e){}
        setTimeout(function(){
          try{ w.__png.plast=_snap(w, w.document.getElementById('plasticityTab4')); }catch(e){}
          try{ w.switchTab(5); }catch(e){}
          setTimeout(function(){
            /* بنحط مقاس الرسمتين قبل ما نعيد رسمهم، عشان الصورة تطلع بنفس نسبة الخانة */
            try{
              var fcv=w.document.getElementById('flowChartReport');
              if(fcv&&fcv.parentNode){ fcv.parentNode.__qlOld=fcv.parentNode.getAttribute('style'); fcv.parentNode.style.width='1000px'; fcv.parentNode.style.height='276px'; }
              var pcv=w.document.getElementById('plasticityChartReport');
              if(pcv&&pcv.parentNode){ pcv.parentNode.__qlOld=pcv.parentNode.getAttribute('style'); pcv.parentNode.style.width='1480px'; pcv.parentNode.style.height='253px'; }
              if(typeof w.renderFlowChartReport==='function') w.renderFlowChartReport();
              if(typeof w.renderPlasticityChartReport==='function') w.renderPlasticityChartReport();
            }catch(e){}
            setTimeout(function(){
              try{ w.__png.flow2=_snap(w, w.document.getElementById('flowChartReport')); }catch(e){}
              try{ w.__png.plast2=_snap(w, w.document.getElementById('plasticityChartReport')); }catch(e){}
              try{
                ['flowChartReport','plasticityChartReport'].forEach(function(id){
                  var cv=w.document.getElementById(id);
                  if(cv&&cv.parentNode){
                    if(cv.parentNode.__qlOld!=null) cv.parentNode.setAttribute('style',cv.parentNode.__qlOld);
                    else cv.parentNode.removeAttribute('style');
                  }
                });
              }catch(e){}
            }, 450);
          }, 600);
        }, 600);
      }, 600);
    } else if(t==='proctor'){
      if(typeof w.buildReport1557==='function') w.buildReport1557();
      /* الرسم بيتصور بعرض ثابت عشان يطلع في التقرير بشكل مستطيل عريض
         مهما كان مقاس شاشة الموبايل */
      var cvP=w.document.getElementById('proctorChart1557');
      if(cvP){ try{ cvP.__qlOld=cvP.getAttribute('style'); cvP.style.width='820px'; cvP.style.height='380px'; cvP.style.maxWidth='none'; }catch(e){}
        try{ var chP=(w.Chart&&w.Chart.getChart)?w.Chart.getChart(cvP):null; if(chP){ chP.resize(820,380); chP.options.animation=false; chP.update('none'); if(chP.render) chP.render(); } }catch(e){} }
      if(typeof w.forceChartRender==='function') w.forceChartRender('1557');
      setTimeout(function(){
        var u=null;
        try{ if(typeof w.qlReportChartImage==='function') u=w.qlReportChartImage('1557'); }catch(e){ u=null; }
        if(!u) u=_snap(w, w.document.getElementById('proctorChart1557'));
        try{ if(cvP){ if(cvP.__qlOld!=null) cvP.setAttribute('style',cvP.__qlOld); else cvP.removeAttribute('style'); } }catch(e){}
        w.__pngP=u||'';
        var im=w.document.getElementById('rp-chartImg');
        if(u&&im){ try{ im.src=u; }catch(e){} }
      }, 700);
    }
  }catch(e){}
}
/* ═══ الغلاف لازم يلاقي نتايج مهما كان التبويب المفتوح ═══
   لو تبويب التدرج فاضي (الصفحة اتعملها إعادة تحميل أو العينة اتفتحت من السجل
   من غير ما التبويب يتحسب)، بنرجّع العينة المحفوظة بنفس الكود قبل الطباعة.
   بنعمل ده بس لما التبويب مفيهوش أي قراءة — عشان ما نضيعش تعديل لسه ما اتحفظش. */
function _gradationTabEmpty(){
  try{
    var d=docOf('gradation'); if(!d) return false;
    var has=false;
    d.querySelectorAll('#summaryBody tr, #s1_summaryBody tr, #ss_tbody tr').forEach(function(tr){
      var td=tr.querySelectorAll('td'); if(td.length<4) return;
      var pass=numOf(td[3].textContent);
      if(isFinite(pass)&&pass>0) has=true;
    });
    return !has;
  }catch(e){ return false; }
}
function _restoreSampleForReport(){
  try{
    var code=String(ST.code||'').trim(); if(!code) return false;
    var arr=logRead(), s=null;
    for(var i=0;i<arr.length;i++){ if(String(arr[i].code||'').trim()===code){ s=arr[i]; break; } }
    if(!s||!s.f||!s.f.g) return false;
    var cur=activeTab();
    openSample(s.id);
    if(cur&&cur!=='summary'){ setTimeout(function(){ try{ show(cur); }catch(e){} },80); }
    return true;
  }catch(e){ return false; }
}
function openCombinedReport(){
  var s=rptSel();
  try{ if(s.g && _gradationTabEmpty()){ _restoreSampleForReport(); } }catch(e){}
  try{
    var eg=document.getElementById('rptStyleG'), ep=document.getElementById('rptStyleP');
    if(eg) rptPlatStyle('g', eg.value, true);
    if(ep) rptPlatStyle('p', ep.value, true);
  }catch(e){}
  if(s.g) _prepPlatform('gradation');
  if(s.a) _prepPlatform('atterberg');
  if(s.p) _prepPlatform('proctor');
  setTimeout(_buildCombinedReport, 3200);
}
function _buildCombinedReport(){
  var s=rptSel();
  if(!(s.g||s.a||s.p)){ flash('علّم على اختبار واحد على الأقل'); return; }
  try{ refreshResults(); }catch(e){}
  var sel=[];
  function _hasData(t){
    try{
      var f=document.getElementById('f-'+t); if(!f||!f.contentDocument) return false;
      var ids=(t==='d854')?['rGf','rG']:((t==='c127')?['rOD']:null);
      if(!ids) return true;
      return ids.some(function(id){
        var e=f.contentDocument.getElementById(id);
        var v=e?String(e.textContent||'').trim():'';
        return !!v && v!=='\u2014';
      });
    }catch(e){ return false; }
  }
  if(s.g) sel.push(['gradation',{t:'Gradation',c:'ASTM D6913'}]);
  if(s.a) sel.push(['atterberg',{t:'Atterberg Limits',c:'ASTM D4318'}]);
  if(s.p) sel.push(['proctor',{t:'Proctor',c:'ASTM D1557 / D698'}]);
  if(s.s && _hasData('d854')) sel.push(['d854',{t:'Specific Gravity of Soil Solids',c:'ASTM D854-14'}]);
  if(s.c && _hasData('c127')) sel.push(['c127',{t:'Relative Density and Absorption of Coarse Aggregate',c:'ASTM C127-15'}]);
  sel.forEach(function(x,i){ x[1].n=String(i+1); });
  function _noOf(k){ for(var i=0;i<sel.length;i++){ if(sel[i][0]===k) return String(i+1); } return ''; }
  var N=sel.length+1;
  function pgno(i){ return 'Page '+i+' of '+N; }
  var secsP=Promise.all(sel.map(function(x,i){ return rptFull(x[0],x[1],pgno(i+2)); }));
  var meta=[
    ST.code?['Sample Code',ST.code]:null,
    ST.project?['Project',ST.project]:null,
    ST.client?['Client',ST.client]:null,
    ST.date?['Date',ST.date]:null
  ].filter(Boolean);
  /* ═══ ملخص الغلاف: كل قيمة بتتقرأ من نفس التقرير اللي التبويب بيطبعه ═══
     مفيش إعادة حساب ولا مصدر تاني: بنقرأ نود الـDOM بتاع التقرير نفسه.
     أي خانة مش موجودة في التقرير بتتحط «—». */
  function _cw(t){ var f=document.getElementById('f-'+t); return (f&&f.contentWindow)?f.contentWindow:null; }
  function _t(x){ return String(x==null?'':x).replace(/\s+/g,' ').trim(); }
  function _norm(k){
    return String(k||'').replace(/[\u2080-\u2089]/g,function(c){ return String(c.charCodeAt(0)-0x2080); })
      .replace(/\u1D64/g,'u').replace(/\u00A0/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
  }
  function _rowMap(w,tbId){
    var out={};
    try{
      var tb=w.document.getElementById(tbId); if(!tb) return out;
      Array.prototype.forEach.call(tb.querySelectorAll('tr'), function(tr){
        var c=tr.children; if(!c||c.length<2) return;
        var k=_t(c[0].textContent); if(!k) return;
        out[_norm(k)]=_t(c[1].textContent);
        if(c.length===3){ out[_norm(k)+'__note']=_t(c[2].textContent); }
        else if(c.length>=4){
          for(var i=2;i+1<c.length;i+=2){
            var k2=_t(c[i].textContent);
            if(k2) out[_norm(k2)]=_t(c[i+1].textContent);
          }
        }
      });
    }catch(e){}
    return out;
  }
  function _byId(w,id){ try{ var el=w.document.getElementById(id); return el?_t(el.textContent):''; }catch(e){ return ''; } }
  function _cell(k,v,u,sub){
    var val=(v===''||v==null)?'—':String(v);
    return '<div class="cov-cell"><span class="k">'+k+'</span>'
      +'<span class="v" dir="ltr">'+val+(u?(' <small class="u">'+u+'</small>'):'')+'</span>'
      +(sub?('<span class="s">'+sub+'</span>'):'')+'</div>';
  }
  var blocks=[];
  if(s.g){
    var wg=_cw('gradation'), GR=(wg&&wg.document.getElementById('rpt_classBody'))?_rowMap(wg,'rpt_classBody'):{};
    /* احتياطي: لو جدول التصنيف في التبويب لسه ما اتبناش (تبويب ما اتفتحش أو الصفحة اتعملها
       إعادة تحميل)، بناخد الأرقام من نتايج التبويب المحسوبة (window.__RES) بدل شرطات. */
    var RG=(window.__RES||{}).g||{}, RC=(window.__RES||{}).cls||{};
    var _pick=function(a,b){ a=(a==null?'':String(a)).trim(); return (a&&a!=='—')?a:(b==null?'':String(b)); };
    var _num=function(x,d){ return (isFinite(x)?fmt(x,d):''); };
    var _p4=RG.p4, _p200=RG.p200;
    var _fGrav=isFinite(_p4)?((100-_p4).toFixed(1)+'%'):'';
    var _fSand=(isFinite(_p4)&&isFinite(_p200))?((_p4-_p200).toFixed(1)+'%'):'';
    var _fFines=isFinite(_p200)?(_p200.toFixed(1)+'%'):'';
    var uscsCode=_pick(GR['uscs'],RC.uscs||RG.uscs), uscsName=GR['uscs__note']||RC.uscsName||RG.uscsName||'';
    if(uscsName===uscsCode) uscsName='';
    blocks.push({n:_noOf('gradation'),t:'Gradation',c:'ASTM D6913',cells:[
      _cell('USCS Classification',uscsCode,'',uscsName),
      _cell('AASHTO',_pick(GR['aashto'],RC.aashto||RG.aashto),'',GR['aashto__note']||''),
      _cell('D10',_pick(GR['d10'],_num(RG.d10,3)),'mm'),
      _cell('D30',_pick(GR['d30'],_num(RG.d30,3)),'mm'),
      _cell('D60',_pick(GR['d60'],_num(RG.d60,3)),'mm'),
      _cell('Cu',_pick(GR['cu'],_num(RG.cu,2)),''),
      _cell('Cc',_pick(GR['cc'],_num(RG.cc,2)),''),
      _cell('% Gravel',_pick(GR['% gravel'],_fGrav),''),
      _cell('% Sand',_pick(GR['% sand'],_fSand),''),
      _cell('% Fines',_pick(GR['% fines'],_fFines),''),
      '<div class="cov-cell" style="grid-column:span 2;justify-content:center"><span class="s">Silt and clay are not reported by D6913 (sieves down to No. 200 only) — they come from the hydrometer curve once it is added.</span></div>'
    ]});
  }
  if(s.a){
    var wa=_cw('atterberg');
    blocks.push({n:_noOf('atterberg'),t:'Atterberg Limits',c:'ASTM D4318',cells:[
      _cell('LL — Liquid Limit',_byId(wa,'rpt_LL'),'%'),
      _cell('PL — Plastic Limit',_byId(wa,'rpt_PL'),'%'),
      _cell('PI — Plasticity Index',_byId(wa,'rpt_PI'),'%'),
      _cell('LI — Liquidity Index',_byId(wa,'rpt_LI'),'')
    ]});
  }
  if(s.p){
    var wp=_cw('proctor');
    function _proctorMap(w){
      var o={};
      try{
        var ov=w.document.getElementById('reportOverlay1557')||w.document;
        Array.prototype.forEach.call(ov.querySelectorAll('[class*="label"]'), function(lb){
          var p=lb.parentElement; if(!p) return;
          var vv=p.lastElementChild;
          if(!vv || vv===lb) return;
          var k=_norm(lb.textContent); if(!k) return;
          if(o[k]===undefined) o[k]=_t(vv.textContent);
        });
      }catch(e){}
      return o;
    }
    try{ if(wp && typeof wp.generateReport==='function') wp.generateReport('1557'); else if(wp && typeof wp.buildReport1557==='function') wp.buildReport1557(); }catch(e){}
    var pr=_proctorMap(wp);

    if(!Object.keys(pr).length){ try{ if(wp) wp.__prepped=0; _prepPlatform('proctor'); }catch(e){} pr=_proctorMap(wp); }
    var mddB=pr['maximum dry density (mdd)']||pr['uncorrected mdd']||'';
    var omcB=pr['optimum moisture content (omc)']||pr['uncorrected omc']||'';
    var mddC=pr['corrected mdd (d4718)']||'';
    var omcC=pr['corrected omc (d4718)']||'';
    blocks.push({n:_noOf('proctor'),t:'Proctor',c:'ASTM D1557 / D698',cells:[
      _cell('MDD (uncorrected)',mddB,''),
      _cell('OMC (uncorrected)',omcB,''),
      _cell('MDD (corrected)',mddC,''),
      _cell('OMC (corrected)',omcC,'')
    ]});
  }
  if(s.s && _hasData('d854')){
    var ws=_cw('d854');
    blocks.push({n:_noOf('d854'),t:'Specific Gravity',c:'ASTM D854-14',cells:[
      _cell('G@20&deg;C',_byId(ws,'rpG20'),''),
      _cell('Gt at test temp.',_byId(ws,'rpGt'),''),
      _cell('Temperature coeff. K',_byId(ws,'rpK'),''),
      _cell('Water density &rho;w,t',_byId(ws,'rpRwt'),'g/mL')
    ]});
  }
  if(s.c && _hasData('c127')){
    var wa=_cw('c127');
    blocks.push({n:_noOf('c127'),t:'Coarse Aggregate',c:'ASTM C127-15',cells:[
      _cell('Relative density (OD)',_byId(wa,'rpOD'),''),
      _cell('Relative density (SSD)',_byId(wa,'rpSSD'),''),
      _cell('Apparent relative density',_byId(wa,'rpAPP'),''),
      _cell('Absorption',_byId(wa,'rpABS'),'')
    ]});
  }
  var sumHTML='<div class="cov-lab">Results Summary</div><div class="cov-blocks">'
    +blocks.map(function(b){
        return '<div class="cov-block"><div class="cov-bhead"><b>'+b.n+' — '+b.t+'</b><span>'+b.c+'</span></div>'
          +'<div class="cov-grid">'+b.cells.join('')+'</div>'
          +(b.note?('<div class="cov-note">'+b.note+'</div>'):'')+'</div>';
      }).join('')
    +'</div>';
  var lhC=lhSet(), lhc=lhC.h, ftc=lhC.f;
  var cover='<section class="pgcover" style="height:'+PAGE_H+'px">'
    +lhc.html
    +'<div class="cov-top"><h1>Soil Tests Report</h1><p>Combined report — '+sel.length+' tests in '+N+' pages</p></div>'
    +'<div class="cov-body">'
    +'<table class="rp-meta"><tbody>'
    + meta.map(function(m){ return '<tr><th>'+m[0]+'</th><td>'+m[1]+'</td></tr>'; }).join('')
    +'</tbody></table>'
    +'<div class="cov-lab">Included Tests</div>'
    +'<div class="cov-list">'+sel.map(function(x){ return '<div><b>'+x[1].n+' — '+x[1].t+'</b><span>'+x[1].c+'</span></div>'; }).join('')+'</div>'
    +sumHTML
    +'</div>'
    +'<div class="cov-foot"><span>'+(ST.code||'')+'</span><span>'+pgno(1)+'</span></div>'
    +'<div class="pgfoot">'+ftc.html+'</div>'
    +'</section>';
  var classicDoc='';
  if(rptStyle()==='classic'){
    classicDoc='body{color:#000!important}img{filter:grayscale(1) contrast(1.05)!important}'
      +'.cov-top{border-bottom:2px solid #000!important}.cov-top h1{color:#000!important}.cov-top p{color:#333!important}'
      +'.cov-lab{color:#000!important;border-top:1px solid #000!important}'
      +'.cov-list div{background:#fff!important;border:1px solid #000!important}'
      +'.cov-list b,.cov-list span{color:#000!important}'
      +'.cov-block{border:1px solid #000!important}'
      +'.cov-bhead{background:#fff!important;border-bottom:1px solid #000!important}'
      +'.cov-bhead b,.cov-bhead span{color:#000!important}'
      +'.cov-grid{background:#000!important}'
      +'.cov-cell{background:#fff!important}'
      +'.cov-cell .k,.cov-cell .v,.cov-cell .u,.cov-cell .s{color:#000!important}'
      +'.cov-note{background:#fff!important;border-top:1px solid #000!important;color:#000!important}'
      +'.cov-foot{color:#000!important;border-top:1px solid #000!important}'
      +'.rp-meta th{background:#fff!important;color:#000!important;border:1px solid #000!important}'
      +'.rp-meta td{border:1px solid #000!important}'
      +'.pgcap{background:#fff!important;border:1px solid #000!important}'
      +'.pgcap b,.pgcap span{color:#000!important}'
      +'.pgno{color:#000!important;border-top:1px solid #000!important}';
  }
  var docBase='<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8">'
    +'<title>'+(ST.code||'Soil Tests Report')+'</title>'
    +'<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">'
    +'<style>'
    +'@page{size:A4;margin:8mm 8mm 8mm}'
    +'*{box-sizing:border-box}'
    +'body{margin:0 auto;width:100%;max-width:'+PAGE_W+'px;font-family:Cairo,system-ui,sans-serif;color:#1f2937;font-size:11px;line-height:1.6;background:#fff}'
    +'.pgcover{page-break-after:always;display:flex;flex-direction:column;height:'+PAGE_H+'px;overflow:hidden}'+'.cov-body{flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:6px;min-height:0}'
    +'.cov-top{border-bottom:3px solid #1E3A8A;padding-bottom:10px;margin-bottom:14px}'
    +'.cov-top h1{font-size:27px;margin:0;color:#111827}'
    +'.cov-top p{margin:4px 0 0;font-size:11px;color:#6b7280}'
    +'.rp-meta{width:100%;border-collapse:collapse;margin-bottom:8px}'
    +'.rp-meta th{background:#f3f4f6;text-align:right;font-size:10px;padding:4px 6px;border:1px solid #e5e7eb;width:18%;color:#374151}'
    +'.rp-meta td{font-size:10px;padding:4px 6px;border:1px solid #e5e7eb;font-weight:700}'
    +'.pgcover .rp-meta{margin-top:2mm}'
    +'.pgcover .rp-meta th{font-size:11px;padding:8px 12px;width:24%}'
    +'.pgcover .rp-meta td{font-size:12px;padding:8px 12px}'
    +'.cov-lab{margin:4mm 0 2mm;font-size:12px;font-weight:800;color:#1E3A8A;border-top:1px solid #e5e7eb;padding-top:10px}'
    +'.cov-list{display:flex;flex-direction:column;justify-content:flex-start;gap:6px;flex:0 0 auto}'
    +'.cov-list div{background:#eef2ff;border:1px solid #dbeafe;border-radius:6px;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;gap:10px}'+'.cov-blocks{display:flex;flex-direction:column;gap:7px;flex:1;justify-content:space-evenly}'+'.cov-block{border:1px solid #dbeafe;border-radius:7px;overflow:hidden;background:#fff}'+'.cov-bhead{display:flex;justify-content:space-between;align-items:center;gap:10px;background:#eef2ff;border-bottom:1px solid #dbeafe;padding:7px 11px}'+'.cov-bhead b{font-size:12.5px;color:#1E3A8A;font-weight:800}'+'.cov-bhead span{font-size:9.5px;color:#6b7280;font-weight:700}'+'.cov-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:#e5e7eb}'+'.cov-cell{background:#fff;padding:6px 9px;display:flex;flex-direction:column;justify-content:center;gap:2px;min-height:44px}'+'.cov-cell .k{font-size:9.5px;color:#6b7280;font-weight:700}'+'.cov-cell .v{font-size:13.5px;color:#111827;font-weight:800;line-height:1.3}'+'.cov-cell .u{font-size:10.5px;color:#6b7280;font-weight:700}'+'.cov-cell .s{font-size:9px;color:#9ca3af;font-weight:700;line-height:1.4}'
 +'.cov-note{background:#fffbeb;border-top:1px solid #fde68a;color:#92400e;font-size:8.5px;font-weight:700;padding:5px 10px;line-height:1.5}'+'.cov-sum th{background:#1E3A8A;color:#fff;text-align:right;padding:6px 8px;font-size:10px}'+'.cov-sum td{border:1px solid #e5e7eb;padding:6px 8px;vertical-align:middle;line-height:1.7}'+'.cov-sum td:first-child{font-weight:800;color:#1E3A8A;width:26%}'+'.cov-sum td:nth-child(2){width:15%;font-size:9.5px;color:#6b7280;font-weight:700;white-space:nowrap}'+'.cov-sum .sv{color:#6b7280;font-size:9px}'+'.cov-sum b{color:#111827;font-weight:800}'+'.cov-sum tbody tr:nth-child(even) td{background:#f8fafc}'+'.cov-sum tbody tr:hover td{background:#fff}'
    +'.cov-list b{font-size:13.5px;font-weight:800;color:#1E3A8A}'
    +'.cov-list span{font-size:11px;color:#6b7280;font-weight:700;white-space:nowrap}'
    +'.cov-foot{margin-top:auto;border-top:1px solid #e5e7eb;padding-top:7px;display:flex;justify-content:space-between;font-size:9.5px;color:#6b7280}'
    +'.pgwrap{page-break-inside:avoid;margin:0;height:'+PAGE_H+'px;display:flex;flex-direction:column;overflow:hidden}'
    +'.pgwrap+.pgwrap{page-break-before:always}'
    +'.pgfoot{margin-top:auto;padding-top:5px}.pgfoot:empty{display:none}'
    +'.pgcap{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#eef2ff;border-radius:4px;padding:4px 8px;margin-bottom:4px}'
    +'.pgcap b{font-size:10px;font-weight:800;color:#1E3A8A}'
    +'.pgcap span{font-size:8.5px;color:#6b7280;font-weight:700}'
    +'.lh{margin:0 0 5px}.lh img{width:100%;max-width:100%;height:auto;display:block}'
    +'.pgsc{position:relative;overflow:hidden;margin:0 auto}'
    +'.pgf{border:0;display:block;position:absolute;top:0;right:0;background:#fff}'
    +'.pgno{font-size:9px;color:#6b7280;text-align:center;margin-top:4px;border-top:1px solid #f3f4f6;padding-top:3px}'
    +'.rp-miss{border:1px dashed #d1d5db;border-radius:6px;padding:10px;text-align:center;color:#6b7280;font-size:10px;background:#fafafa}'
    +classicDoc+'</style></head><body>'+cover;

  return secsP.then(function(arr){
  var doc=docBase+arr.join('')+FIT_SCRIPT+'</body></html>';
  __REPORTED=true; updateStepper();
  /* QR التحقق على غلاف التقرير المجمّع + تجهيز نسخة قابلة للنشر */
  try{ if(window.QLS) doc=QLS.combined(doc,{code:ST.code,client:ST.client,project:ST.project,date:ST.date,style:'تقرير مجمّع'}); }catch(e){}
  try{ window.__rptDoc=doc; }catch(e){}
  if(rptPrevOpen(doc)) return;
  var w=window.open('','_blank');
  if(!w){ flash('المتصفح منع النافذة — اسمح بالنوافذ المنبثقة'); return; }
  w.document.open(); w.document.write(doc); w.document.close();
  setTimeout(function(){ try{ w.focus(); w.print(); }catch(e){} },700);
  });
}
