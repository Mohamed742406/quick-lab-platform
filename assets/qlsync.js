/* ══════════════════════════════════════════════════════════════════
   المزامنة السحابية لسجل العينات والنتائج + QR التقرير المجمّع
   منصة اختبارات التربة السريعة — تشتغل مع أي مشروع Firebase،
   والإعدادات كلها في مكان واحد: fbconfig.js
   ══════════════════════════════════════════════════════════════════ */
(function(){
'use strict';

var AUTH_KEY='qlp_fb_auth';      /* نفس مفتاح الدخول اللي qlver.js بيستخدمه */
var SYNC_KEY='qlp_sync_v1';      /* آخر نسخة اترفعت من كل عينة */
var COLL='quick_samples';

function J(k,v){
  try{
    if(v===undefined){ var s=localStorage.getItem(k); return s?JSON.parse(s):null; }
    localStorage.setItem(k,JSON.stringify(v)); return v;
  }catch(e){ return null; }
}
function cfg(){ try{ return window.QLV?QLV.cfg():null; }catch(e){ return null; } }
function configured(){ var c=cfg(); return !!(c&&c.configured); }
function signedIn(){ var a=J(AUTH_KEY); return !!(a&&a.rt); }
function email(){ var a=J(AUTH_KEY); return (a&&a.e)||''; }
function flashMsg(m){ try{ if(typeof window.flash==='function') flash(m); }catch(e){} }

/* ── التوكن ── */
var _t=null;
function token(){
  var c=cfg(); if(!c||!c.configured) return Promise.reject(new Error('not-configured'));
  var a=J(AUTH_KEY); if(!a||!a.rt) return Promise.reject(new Error('not-signed-in'));
  if(_t&&_t.exp>Date.now()+60000&&_t.e===(a.e||'')) return Promise.resolve(_t.t);
  return fetch(c.tok+'/v1/token?key='+c.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.rt)})
    .then(function(r){ return r.json(); })
    .then(function(j){
      if(!j.id_token) throw new Error('session');
      _t={t:j.id_token,exp:Date.now()+(+j.expires_in||3600)*1000,e:a.e||''};
      if(j.refresh_token) J(AUTH_KEY,{rt:j.refresh_token,e:a.e});
      return j.id_token;
    });
}
function uidOf(t){
  try{
    var p=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    var j=JSON.parse(decodeURIComponent(escape(atob(p))));
    return j.user_id||j.sub||'';
  }catch(e){ return ''; }
}
function fsBase(){ var c=cfg(); return c.fs+'/v1/projects/'+encodeURIComponent(c.projectId)+'/databases/(default)/documents'; }
function H(idt){ return {Authorization:'Bearer '+idt,'Content-Type':'application/json'}; }

/* ── قراءة/كتابة مستندات Firestore ── */
function pullDocs(idt){
  var uid=uidOf(idt);
  if(!uid) return Promise.reject(new Error('no-uid'));
  var body={structuredQuery:{
    from:[{collectionId:COLL}],
    where:{fieldFilter:{field:{fieldPath:'uid'},op:'EQUAL',value:{stringValue:uid}}},
    limit:1000
  }};
  return fetch(fsBase()+':runQuery',{method:'POST',headers:H(idt),body:JSON.stringify(body)})
    .then(function(r){ if(!r.ok) throw new Error('pull-'+r.status); return r.json(); })
    .then(function(arr){
      var out=[];
      (arr||[]).forEach(function(x){
        var d=x&&x.document; if(!d) return;
        var f=d.fields||{};
        var id=(d.name||'').split('/').pop();
        out.push({
          id:id,
          u:+(f.u&&(f.u.integerValue||f.u.doubleValue)||0),
          del:!!(f.del&&f.del.booleanValue),
          data:(f.data&&f.data.stringValue)||''
        });
      });
      return out;
    });
}
function putDoc(idt,id,obj){
  var fields={
    uid:{stringValue:uidOf(idt)},
    email:{stringValue:email()},
    at:{stringValue:new Date().toISOString()},
    u:{integerValue:String(obj.u||Date.now())},
    del:{booleanValue:!!obj.del}
  };
  if(!obj.del){
    fields.code={stringValue:String(obj.code||'')};
    fields.date={stringValue:String(obj.date||'')};
    fields.data={stringValue:obj.data||''};
  }
  return fetch(fsBase()+'/'+COLL+'/'+encodeURIComponent(id),{method:'PATCH',headers:H(idt),body:JSON.stringify({fields:fields})})
    .then(function(r){ if(!r.ok) return r.text().then(function(t){ throw new Error('push-'+r.status+' '+String(t||'').slice(0,120)); }); return r.json(); });
}

/* ── الدمج: الأحدث u بيكسب ── */
function mergeCloud(cloud){
  var local=(typeof window.logRead==='function')?window.logRead():[];
  var byId={}, changed=false;
  local.forEach(function(it){ if(it&&it.id) byId[it.id]=it; });
  cloud.forEach(function(c){
    if(!c.id) return;
    var cur=byId[c.id];
    if(!cur){
      if(c.del) return;
      var obj=null; try{ obj=JSON.parse(c.data); }catch(e){ obj=null; }
      if(obj&&obj.code){ byId[c.id]=obj; changed=true; }
      return;
    }
    if(c.u>(cur.u||0)){
      if(c.del){ delete byId[c.id]; changed=true; }
      else{
        var o=null; try{ o=JSON.parse(c.data); }catch(e){ o=null; }
        if(o&&o.code){ byId[c.id]=o; changed=true; }
      }
    }
  });
  if(!changed) return false;
  var arr=Object.keys(byId).map(function(k){ return byId[k]; });
  arr.sort(function(a,b){ return (b.u||0)-(a.u||0); });
  try{ if(typeof window.logWrite==='function') window.logWrite(arr); }catch(e){}
  try{ if(typeof window.renderLog==='function') window.renderLog(); }catch(e){}
  return true;
}

/* ── المزامنة ── */
var busy=false, lastRun=0;
function sync(quiet){
  if(busy) return Promise.resolve('busy');
  if(!configured()||!signedIn()){ status(); return Promise.resolve('off'); }
  busy=true; status('بيزامن...');
  var cache=J(SYNC_KEY)||{pushed:{}};
  if(!cache.pushed) cache.pushed={};
  var idt='';
  return token().then(function(t){
    idt=t;
    return pullDocs(idt);
  }).then(function(cloud){
    var cloudMap={};
    cloud.forEach(function(c){ cloudMap[c.id]=c; });
    mergeCloud(cloud);
    var local=(typeof window.logRead==='function')?window.logRead():[];
    var jobs=[], seen={};
    local.forEach(function(it){
      if(!it||!it.id) return;
      seen[it.id]=1;
      var c=cloudMap[it.id];
      if(c&&c.del&&c.u>=(it.u||0)) return;
      if(!c || (it.u||0)>(c.u||0)){
        var data=JSON.stringify(it);
        jobs.push(putDoc(idt,it.id,{u:it.u||Date.now(),code:it.code,date:it.date,data:data})
          .then(function(){ cache.pushed[it.id]=it.u||Date.now(); }));
      }else{
        cache.pushed[it.id]=c.u;
      }
    });
    /* عينات اترفعت قبل كده ومش موجودة محلياً = اتمسحت */
    Object.keys(cache.pushed).forEach(function(id){
      if(seen[id]) return;
      if(cache.pushed[id]===-1) return;
      if(cloudMap[id]&&cloudMap[id].del) { cache.pushed[id]=-1; return; }
      var u=Date.now();
      jobs.push(putDoc(idt,id,{u:u,del:true}).then(function(){ cache.pushed[id]=-1; }));
    });
    return Promise.all(jobs.map(function(p){ return p.catch(function(e){ return e; }); })).then(function(res){
      var fails=res.filter(function(x){ return x&&x.message; });
      J(SYNC_KEY,cache);
      lastRun=Date.now();
      busy=false;
      if(fails.length){ status('خطأ في المزامنة — '+fails[0].message); }
      else { status(); if(!quiet){ flashMsg('السجل متزامن على السحابة'); } }
      return fails.length?'error':'ok';
    });
  }).catch(function(e){
    busy=false;
    var m=String(e&&e.message||e);
    status(m==='not-signed-in'?'السحابة: محتاج دخول المعمل':'السحابة: '+m);
    return 'error';
  });
}

/* ── شريط الحالة في تبويب سجل العينات ── */
function status(msg){
  var el=document.getElementById('qlsStat');
  if(!el) return;
  if(msg){ el.textContent=msg; el.style.color='#8a4b00'; return; }
  if(!configured()){ el.textContent='السحابة: Firebase مش مضبوط'; el.style.color='#8a4b00'; return; }
  if(!signedIn()){ el.textContent='السحابة: محتاج دخول المعمل'; el.style.color='#8a4b00'; return; }
  var n=(typeof window.logRead==='function')?window.logRead().length:0;
  el.textContent='☁ متزامن على '+email()+' — '+n+' عينة'+(lastRun?(' · آخر مزامنة '+new Date(lastRun).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})):'');
  el.style.color='#1f8f4a';
}
function wireUI(){
  var card=document.getElementById('logCard');
  if(card&&!document.getElementById('qlsStat')){
    var bar=card.querySelector('.logbar')||card;
    var wrap=document.createElement('div');
    wrap.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0 10px';
    wrap.innerHTML='<button class="btn" type="button" id="qlsBtn">☁ مزامنة السحابة الآن</button>'
      +'<span id="qlsStat" style="font-size:12.5px;font-weight:700"></span>';
    if(bar&&bar.parentNode) bar.parentNode.insertBefore(wrap,bar.nextSibling); else card.appendChild(wrap);
    document.getElementById('qlsBtn').onclick=function(){ sync(false); };
  }
  /* إعدادات Firebase جوه نافذة دخول المعمل */
  var am=document.getElementById('authModal');
  if(am&&!document.getElementById('qlsCfgBox')){
    var box=document.createElement('div');
    box.id='qlsCfgBox';
    box.style.cssText='margin-top:12px;border-top:1px solid #e5e7eb;padding-top:10px';
    var c=cfg()||{};
    box.innerHTML='<div style="font-size:12px;font-weight:700;margin-bottom:6px">إعدادات Firebase (مشروع المنصة السريعة)</div>'
      +'<input id="qlsApi" dir="ltr" placeholder="apiKey" value="'+(c.apiKey||'')+'" style="width:100%;padding:6px;border:1px solid #bbb;border-radius:6px;margin-bottom:6px;font-family:inherit">'
      +'<input id="qlsProj" dir="ltr" placeholder="projectId" value="'+(c.projectId||'')+'" style="width:100%;padding:6px;border:1px solid #bbb;border-radius:6px;margin-bottom:6px;font-family:inherit">'
      +'<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="qlsSave">حفظ الإعدادات على الجهاز</button>'
      +'<button class="btn" type="button" id="qlsSnippet">كود fbconfig.js</button></div>'
      +'<div id="qlsSnippetOut" dir="ltr" style="display:none;margin-top:8px;background:#0f2a4a;color:#fff;padding:8px;border-radius:6px;font-size:11px;white-space:pre-wrap;font-family:monospace"></div>';
    am.querySelector('.modalBox').appendChild(box);
    document.getElementById('qlsSave').onclick=function(){
      var a=document.getElementById('qlsApi').value.trim(), p=document.getElementById('qlsProj').value.trim();
      if(!a||!p){ flashMsg('اكتب الـ apiKey والـ projectId'); return; }
      J('qlp_fb_cfg',{apiKey:a,projectId:p});
      flashMsg('اتحفظت على الجهاز — اعمل تحديث للصفحة');
      setTimeout(function(){ location.reload(); },900);
    };
    document.getElementById('qlsSnippet').onclick=function(){
      var a=document.getElementById('qlsApi').value.trim(), p=document.getElementById('qlsProj').value.trim();
      var out=document.getElementById('qlsSnippetOut');
      out.style.display='block';
      out.textContent="window.QL_FB = {\n  apiKey: '"+a+"',\n  projectId: '"+p+"',\n  baseUrl: ''\n};";
    };
  }
  status();
}

/* ── QR على التقرير المجمّع ── */
var LASTC=null;
function combined(doc, meta){
  LASTC=null;
  try{
    if(!window.QLV||!QLV.opts().qr) return doc;
    var fp=QLV.sha256(doc);
    var rec=QLV.recFor(fp);
    var block=QLV.qrBlock(rec,fp,20);
    var out=doc;
    var mini=(typeof QLV.qrMini==='function')?QLV.qrMini(rec,11):'';
    if(mini){
      /* QR في فوتر كل صفحة: الغلاف بياخد البلوك الكامل، وباقي الصفحات كود صغير
         في الركن — نفس التوكن، فكل صفحة تتحقق لوحدها */
      out=out.replace(/<section class="pgwrap"/g,'<section style="position:relative" class="pgwrap"');
      out=out.replace(/<section class="pgcover"/g,'<section style="position:relative" class="pgcover"');
      var chip='<div class="ql-qrp" style="position:absolute;bottom:1.5mm;left:0;z-index:6">'+mini+'</div>';
      var parts=out.split('<div class="pgfoot">');
      if(parts.length>1){
        var rebuilt=parts[0];
        for(var i=1;i<parts.length;i++){
          rebuilt+=(i===1?('<div style="margin-top:4mm;page-break-inside:avoid">'+block+'</div>'):chip)+'<div class="pgfoot">'+parts[i];
        }
        out=rebuilt;
      }
    } else {
      var k=out.indexOf('<div class="pgfoot">');
      if(k<0) k=out.indexOf('</body>');
      if(k<0) return doc;
      out=out.slice(0,k)+'<div style="margin-top:4mm;page-break-inside:avoid">'+block+'</div>'+out.slice(k);
    }
    LASTC={html:out,fp:fp,rec:rec,tab:'combined',meta:meta||{}};
    return out;
  }catch(e){ return doc; }
}
function publishCombined(){
  if(!LASTC){ flashMsg('اعمل التقرير المجمّع الأول (اطبع / معاينة)'); return; }
  if(!configured()){ flashMsg('Firebase مش مضبوط'); return; }
  if(!signedIn()){ try{ window.openAuth(); }catch(e){} return; }
  flashMsg('بيتنشر...');
  QLV.publish(LASTC).then(function(r){
    flashMsg((r==='exists'?'التقرير المجمّع منشور بالفعل ✓ ':'اتنشر ✓ ')+LASTC.rec.id);
    try{ qlStatus(); }catch(e){}
  }).catch(function(e){
    var m=String(e&&e.message||e);
    flashMsg(m==='not-signed-in'?'سجّل دخول المعمل الأول':('النشر فشل — '+m));
  });
}

/* ── التوصيل التلقائي ── */
window.QLS={sync:sync,status:status,combined:combined,publishCombined:publishCombined,
  signedIn:signedIn,configured:configured,email:email,pull:function(){ return sync(true); }};

function boot(){
  wireUI();
  /* QR يشتغل لوحده أول مرة بعد ما فايربيز يبقى مضبوط */
  try{
    if(window.QLV&&configured()&&!localStorage.getItem('qlp_qr_choice')){
      QLV.setQR(true); localStorage.setItem('qlp_qr_choice','auto');
      try{ qlStatus(); }catch(e){}
    }
  }catch(e){}
  /* مزامنة أول ما تفتح، وبعد كل حفظ */
  setTimeout(function(){ sync(true); },1500);
  if(typeof window.saveCurrentSample==='function'){
    var _save=window.saveCurrentSample;
    window.saveCurrentSample=function(){
      var r=_save.apply(this,arguments);
      setTimeout(function(){ sync(true); },900);
      return r;
    };
  }
  document.addEventListener('visibilitychange',function(){
    if(!document.hidden && Date.now()-lastRun>60000) sync(true);
  });
  setInterval(function(){ if(!document.hidden && signedIn()) sync(true); },120000);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
