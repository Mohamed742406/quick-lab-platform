/* نشر التقارير والـ QR — منصة اختبارات التربة السريعة
   - كل تقرير مطبوع شايل QR بيفتح verify.html?t=<token>
   - صفحة التحقق بتعرض التقرير الأصلي كامل بدون تسجيل دخول + شريط «أصلي ومطابق»
   - النشر محتاج دخول المعمل (Firebase Auth)، والفحص بالـ QR مش محتاج أي حساب
   إعدادات المشروع في fbconfig.js (مشروع المنصة السريعة لوحدها: quick-lab-45393) */
(function(){
var FB=window.QL_FB||{};
var REG='qlp_ver_reg', AUTH='qlp_fb_auth', OPTS='qlp_ver_opts', NUM='qlp_ver_num';
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function dirBase(){var u=location.href.split('#')[0].split('?')[0];return u.replace(/\/[^\/]*$/,'')}
function cfg(){var c={apiKey:FB.apiKey||'',projectId:FB.projectId||'',baseUrl:FB.baseUrl||'',fsBase:'',authBase:'',tokenBase:''};
 var s=store('qlp_fb_cfg');if(s&&s.apiKey&&s.projectId){c.apiKey=s.apiKey;c.projectId=s.projectId;c.baseUrl=s.baseUrl||c.baseUrl;c.fsBase=s.fsBase||'';c.authBase=s.authBase||'';c.tokenBase=s.tokenBase||''}
 c.baseUrl=(c.baseUrl||dirBase()).replace(/\/+$/,'');
 c.configured=!!(c.apiKey&&c.projectId);
 c.fs=c.fsBase||'https://firestore.googleapis.com';c.auth=c.authBase||'https://identitytoolkit.googleapis.com';c.tok=c.tokenBase||'https://securetoken.googleapis.com';return c}
/* ── ترقيم التقارير ──
   الرقم بيتحدد من السحابة (أعلى رقم منشور في quick_reports + ١) مش من الجهاز،
   عشان جهازين في نفس المعمل ما يطلعوش نفس الرقم. القيمة المحلية احتياطي
   لو الشبكة واقفة، وبتتحدّث من السحابة بعد أي نشر وعند فتح المنصة. */
function yearNow(){return String(new Date().getFullYear())}
function idNum(id){var m=/^QL-(\d{4})-(\d+)$/.exec(String(id||''));return m?{y:m[1],n:parseInt(m[2],10)}:null}
function fmtNum(y,n){return 'QL-'+y+'-'+('000000'+n).slice(-6)}
function numGet(){var s=store(NUM)||{};return {y:String(s.y||''),n:+s.n||0}}
function numPut(y,n){store(NUM,{y:String(y),n:Math.max(0,+n||0)})}
function knownMax(y){var s=numGet();return s.y===y?s.n:0}
function localMax(y){var db=store(REG)||{},by=db.by||{},max=0;
 Object.keys(by).forEach(function(k){var p=idNum(by[k]&&by[k].id);if(p&&p.y===y&&p.n>max)max=p.n});return max}
function fsDocs(){var C=cfg();return C.fs+'/v1/projects/'+C.projectId+'/databases/(default)/documents'}
function runQuery(idt,q){return fetch(fsDocs()+':runQuery',{method:'POST',headers:{Authorization:'Bearer '+idt,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:q})})
 .then(function(r){if(!r.ok)throw new Error('num-read-'+r.status);return r.json()})}
/* أعلى رقم منشور على السحابة للسنة الحالية */
function cloudMax(idt,y){y=y||yearNow();
 return runQuery(idt,{from:[{collectionId:'quick_reports'}],orderBy:[{field:{fieldPath:'id'},direction:'DESCENDING'}],limit:1})
 .then(function(rows){
   var row=(rows||[]).filter(function(x){return x&&x.document})[0];
   var f=row&&row.document.fields,p=(f&&f.id)?idNum(f.id.stringValue):null;
   return (p&&p.y===y)?p.n:0;
 });}
/* هل الرقم ده محجوز فعلًا على السحابة؟ (تحقق قبل الكتابة) */
function numTaken(idt,id){
 return runQuery(idt,{from:[{collectionId:'quick_reports'}],where:{fieldFilter:{field:{fieldPath:'id'},op:'EQUAL',value:{stringValue:String(id)}}},limit:1})
 .then(function(rows){return (rows||[]).some(function(x){return !!(x&&x.document&&x.document.fields&&x.document.fields.id)})});}
/* تحديث مرجع الرقم من السحابة — عند الفتح وقبل الطباعة وكل دقيقتين */
function refresh(){
 if(!cfg().configured||!signedIn()){paint();return Promise.resolve(knownMax(yearNow()))}
 var y=yearNow();
 return getToken().then(function(idt){return cloudMax(idt,y)})
  .then(function(max){numPut(y,max);paint();return max})
  .catch(function(){return knownMax(y)});
}
/* إعادة ترقيم تقرير اتحجز رقمه قبل كده — نفس التوكن، رقم جديد */
/* شريط الحالة في المنصة بيوري رقم التقرير الجاي — نعيد رسمه بعد ما الرقم يتحدّث */
function paint(){try{ if(typeof window.qlStatus==='function') window.qlStatus(); }catch(e){}}
function renumber(fp,rec,y,n){
 var id=fmtNum(y,n);rec.id=id;
 var db=store(REG)||{n:0,by:{}};if(!db.by)db.by={};
 if(db.by[fp]){db.by[fp].id=id;db.n=Math.max(db.n||0,n);store(REG,db)}
 return id;
}
function sha256(str){var enc=unescape(encodeURIComponent(str)),l=enc.length,i,j,w=[],hh=[],k=[];var rr=function(v,a){return(v>>>a)|(v<<(32-a))};var p=0,isP={},c=2;for(;p<64;c++){if(!isP[c]){for(i=0;i<313;i+=c)isP[i]=c;hh[p]=(Math.pow(c,.5)*4294967296)|0;k[p++]=(Math.pow(c,1/3)*4294967296)|0}}hh=hh.slice(0,8);enc+='\x80';while(enc.length%64-56)enc+='\x00';for(i=0;i<enc.length;i++){j=enc.charCodeAt(i);w[i>>2]|=j<<((3-i)%4)*8}w[w.length]=((l*8)/4294967296)|0;w[w.length]=(l*8)|0;for(j=0;j<w.length;){var ww=w.slice(j,j+=16),old=hh.slice(0);for(i=0;i<64;i++){var w15=ww[i-15],w2=ww[i-2],a=hh[0],e=hh[4];var t1=hh[7]+(rr(e,6)^rr(e,11)^rr(e,25))+((e&hh[5])^(~e&hh[6]))+k[i]+(ww[i]=(i<16)?ww[i]:(ww[i-16]+(rr(w15,7)^rr(w15,18)^(w15>>>3))+ww[i-7]+(rr(w2,17)^rr(w2,19)^(w2>>>10)))|0);var t2=(rr(a,2)^rr(a,13)^rr(a,22))+((a&hh[1])^(a&hh[2])^(hh[1]&hh[2]));hh=[(t1+t2)|0].concat(hh);hh[4]=(hh[4]+t1)|0;hh.length=8}for(i=0;i<8;i++)hh[i]=(hh[i]+old[i])|0}var out='';for(i=0;i<8;i++)for(j=3;j+1;j--){var b=(hh[i]>>(j*8))&255;out+=(b<16?'0':'')+b.toString(16)}return out}
function token(){var a=new Uint8Array(32),s='',A='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';(window.crypto||window.msCrypto).getRandomValues(a);for(var i=0;i<32;i++)s+=A[a[i]%A.length];return s}
function qrSvg(url,mm){var q=qrcode(0,'M');q.addData(url);q.make();var n=q.getModuleCount(),m=4,d='';
 for(var r=0;r<n;r++){var c=0;while(c<n){if(q.isDark(r,c)){var s=c;while(c<n&&q.isDark(r,c))c++;d+='M'+(s+m)+' '+(r+m)+'h'+(c-s)+'v1h-'+(c-s)+'z'}else c++}}
 var t=n+2*m;return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR" width="'+mm+'mm" height="'+mm+'mm" viewBox="0 0 '+t+' '+t+'" shape-rendering="crispEdges" style="display:block;width:'+mm+'mm;height:'+mm+'mm;background:#fff"><rect width="'+t+'" height="'+t+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>'}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function opts(){var o=store(OPTS)||{};return{qr:o.qr===true}}
function setQR(on){var o=store(OPTS)||{};o.qr=!!on;store(OPTS,o)}
function recFor(fp){var y=yearNow(),db=store(REG)||{n:0,by:{}};if(!db.by)db.by={};
 if(!db.by[fp]){var n=Math.max(localMax(y),knownMax(y))+1;db.n=Math.max(db.n||0,n);
  db.by[fp]={id:fmtNum(y,n),tok:token(),at:new Date().toISOString(),pub:false};store(REG,db);numPut(y,Math.max(knownMax(y),n))}
 return db.by[fp]}
function markPub(fp){var db=store(REG);if(db&&db.by[fp]){db.by[fp].pub=true;store(REG,db)}}
function lastRec(){var db=store(REG);if(!db||!db.n)return null;var last=null;Object.keys(db.by).forEach(function(k){if(!last||db.by[k].at>last.at)last=db.by[k]});return last}
function verifyUrl(tok){return cfg().baseUrl+'/verify.html?t='+tok}
/* بلوك الـ QR اللي بيتطبع جنب التوقيع: SVG مباشر — نفس الشكل في كل المتصفحات وفي معاينة الطباعة */
function qrBlock(rec,fp,mm){mm=mm||20;var u=verifyUrl(rec.tok);
 return '<div class="ql-qr" style="display:flex;align-items:center;justify-content:flex-end;gap:3mm;margin:3mm 0 0;direction:rtl;font-family:Tahoma,Arial,sans-serif">'
  +'<div style="text-align:right;font-size:7pt;color:#222;line-height:1.5"><div style="font-weight:700">امسح الكود للتحقق من التقرير</div>'
  +'<div dir="ltr" style="font-size:7pt">'+esc(rec.id)+' | FP '+fp.slice(0,8).toUpperCase()+'</div></div>'
  +qrSvg(u,mm)+'</div>'}
/* QR صغير لفوتر كل صفحة في التقرير المجمّع — نفس التوكن، حجم يمشي في الفوتر من غير زحمة */
function qrMini(rec,mm){ mm=mm||11; var u=verifyUrl(rec.tok);
 return '<div class="ql-qr" style="display:inline-block;background:#fff;padding:0.7mm;border:0.4px solid #dbeafe;border-radius:2px">'+qrSvg(u,mm)+'</div>'}
/* ---- تسجيل دخول المعمل (Email/Password أو Google) ---- */
var _tok=null;
function authSave(a){store(AUTH,{rt:a.refreshToken||a.refresh_token,e:a.email||(store(AUTH)||{}).e||''});_tok=null}
function signedIn(){var a=store(AUTH);return !!(a&&a.rt)}
function authEmail(){var a=store(AUTH);return (a&&a.e)||''}
function getToken(){var C=cfg();if(_tok&&_tok.exp>Date.now()+60000)return Promise.resolve(_tok.t);
 var au=store(AUTH);if(!au||!au.rt)return Promise.reject(new Error('not signed in'));
 return fetch(C.tok+'/v1/token?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(au.rt)}).then(function(r){return r.json()}).then(function(j){if(!j.id_token)throw new Error('session expired');_tok={t:j.id_token,exp:Date.now()+(+j.expires_in||3600)*1000};if(j.refresh_token)authSave({refreshToken:j.refresh_token,email:au.e});return j.id_token})}
function signInEmail(e,p){var C=cfg();return fetch(C.auth+'/v1/accounts:signInWithPassword?key='+C.apiKey,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:e,password:p,returnSecureToken:true})}).then(function(r){return r.json()}).then(function(a){if(!a.idToken)throw new Error((a.error&&a.error.message)||'auth failed');authSave({refreshToken:a.refreshToken,email:a.email||e});try{refresh()}catch(x){}return a.email||e})}
function loadJs(u){return new Promise(function(ok,no){var x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=function(){no(new Error('SDK load failed'))};document.head.appendChild(x)})}
function signInGoogle(){var C=cfg(),base='https://www.gstatic.com/firebasejs/10.12.2/';
 return(window.firebase&&firebase.auth?Promise.resolve():loadJs(base+'firebase-app-compat.js').then(function(){return loadJs(base+'firebase-auth-compat.js')})).then(function(){if(!firebase.apps.length)firebase.initializeApp({apiKey:C.apiKey,authDomain:C.projectId+'.firebaseapp.com',projectId:C.projectId});var A=firebase.auth(),P=new firebase.auth.GoogleAuthProvider();return A.signInWithPopup(P)}).then(function(r){authSave({refreshToken:r.user.refreshToken,email:r.user.email});try{refresh()}catch(x){}return r.user.email})}
function signOut(){store(AUTH,null);_tok=null}
/* ---- نشر التقرير: إنشاء مستند مرة واحدة في quick_reports (القواعد بتمنع التعديل) ---- */
function publish(res){
 var C=cfg(),r=res&&res.rec;if(!r)return Promise.reject(new Error('no-qr'));
 if(!C.configured)return Promise.reject(new Error('not-configured'));
 if(res.html.length>900000)return Promise.reject(new Error('too-large'));
 if(!signedIn())return Promise.reject(new Error('not-signed-in'));
 var m=res.meta||{},y=yearNow();
 function fieldsFor(rec){return {id:{stringValue:rec.id},fp:{stringValue:res.fp},hfp:{stringValue:sha256(res.html)},at:{stringValue:rec.at},status:{stringValue:'active'},
   html:{stringValue:res.html},
   code:{stringValue:String(m.code||'')},client:{stringValue:String(m.client||'')},project:{stringValue:String(m.project||'')},
   sampleDate:{stringValue:String(m.date||'')},style:{stringValue:String(m.style||'')},
   readings:{stringValue:JSON.stringify(m.readings||{})},results:{stringValue:JSON.stringify(m.results||{})}}}
 return getToken().then(function(idt){
   /* ١) تحقق قبل الكتابة: الرقم اللي على الورقة محجوز على السحابة؟ */
   return numTaken(idt,r.id).then(function(taken){
     if(!taken) return null;
     return cloudMax(idt,y).then(function(max){
       var p=idNum(r.id),old=r.id,n=Math.max(max,p?p.n:0)+1;
       renumber(res.fp,r,y,n);numPut(y,n);
       var e=new Error('number-taken');e.oldId=old;e.newId=r.id;throw e;
     });
   }).then(function(){
     /* ٢) إنشاء المستند — مرة واحدة بس، والقواعد بتمنع التعديل */
     return fetch(fsDocs()+'/quick_reports?documentId='+r.tok,{method:'POST',headers:{Authorization:'Bearer '+idt,'Content-Type':'application/json'},body:JSON.stringify({fields:fieldsFor(r)})});
   }).then(function(x){
     if(x.status===409){markPub(res.fp);r.pub=true;return 'exists'}
     if(!x.ok)throw new Error('publish-failed-'+x.status);
     markPub(res.fp);r.pub=true;
     /* ٣) بعد النشر: حدّث العدّاد المحلي من السحابة */
     var p=idNum(r.id);numPut(y,Math.max(knownMax(y),p?p.n:0));
     return cloudMax(idt,y).then(function(max){numPut(y,Math.max(max,knownMax(y)));return 'published'})
      .catch(function(){return 'published'});
   });
 });
}
window.QLV={cfg:cfg,opts:opts,setQR:setQR,recFor:recFor,verifyUrl:verifyUrl,qrBlock:qrBlock,qrMini:qrMini,sha256:sha256,publish:publish,refresh:refresh,numGet:numGet,idNum:idNum,
 signedIn:signedIn,signInEmail:signInEmail,signInGoogle:signInGoogle,signOut:signOut,authEmail:authEmail,lastRec:lastRec,esc:esc};
/* تحديث رقم التقرير الجاي من السحابة: عند الفتح وكل دقيقتين */
try{
 setTimeout(function(){refresh()},800);
 setInterval(function(){ if(!document.hidden&&signedIn()) refresh(); },120000);
 window.addEventListener('focus',function(){ if(signedIn()) refresh(); });
 document.addEventListener('visibilitychange',function(){ if(!document.hidden&&signedIn()) refresh(); });
}catch(e){}
})();
