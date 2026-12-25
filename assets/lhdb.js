/* ══════════════════ تخزين صور الكليشيه في IndexedDB ══════════════════
   الصور بتتحفظ في المتصفح (IndexedDB) عشان تفضل بعد إغلاق الصفحة وتشتغل
   في كل تبويبات المنصة، ومن غير حد localStorage (حوالي 5 ميجا).
   لو المتصفح مش مدعوم بنرجع لـ localStorage عادي. */
(function(){
  var DB='qlp_letterhead_db', ST='imgs', KEY='qlp_letterhead_v1';
  var api={supported:('indexedDB' in window), ready:false, db:null};
  function openDb(){
    return new Promise(function(res){
      if(!api.supported) return res(null);
      var r; try{ r=indexedDB.open(DB,1); }catch(e){ return res(null); }
      r.onupgradeneeded=function(){ try{ var d=r.result; if(!d.objectStoreNames.contains(ST)) d.createObjectStore(ST); }catch(e){} };
      r.onsuccess=function(){ res(r.result); };
      r.onerror=function(){ res(null); };
      r.onblocked=function(){ res(null); };
    });
  }
  function store(mode){ try{ return api.db.transaction(ST,mode).objectStore(ST); }catch(e){ return null; } }
  api.get=function(k){ return new Promise(function(res){ var s=store('readonly'); if(!s) return res(null); var q=s.get(k); q.onsuccess=function(){ res(q.result||null); }; q.onerror=function(){ res(null); }; }); };
  api.put=function(k,v){ return new Promise(function(res){ var s=store('readwrite'); if(!s) return res(false); try{ var q=s.put(v==null?null:v,k); q.onsuccess=function(){ res(true); }; q.onerror=function(){ res(false); }; }catch(e){ res(false); } }); };
  api.del=function(k){ return new Promise(function(res){ var s=store('readwrite'); if(!s) return res(false); try{ var q=s.delete(k); q.onsuccess=function(){ res(true); }; q.onerror=function(){ res(false); }; }catch(e){ res(false); } }); };
  api.all=function(){ return Promise.all([api.get('h'),api.get('f')]).then(function(a){ return {h:a[0]||null,f:a[1]||null}; }); };
  api.localRead=function(){ try{ var o=JSON.parse(localStorage.getItem(KEY)||'{}'); return {h:o.h||null,f:o.f||null}; }catch(e){ return {h:null,f:null}; } };
  api.localWrite=function(o){ try{ localStorage.setItem(KEY,JSON.stringify({h:(o&&o.h)||null,f:(o&&o.f)||null})); return true; }catch(e){ return false; } };
  api.localClear=function(){ try{ localStorage.removeItem(KEY); }catch(e){} };
  api.init=function(){
    if(api._p) return api._p;
    api._p=openDb().then(function(db){ api.db=db; api.ready=!!db; return db; });
    return api._p;
  };
  api.broadcast=function(){ try{ if(window.BroadcastChannel){ var ch=new BroadcastChannel('qlp_lh'); ch.postMessage('changed'); ch.close(); } }catch(e){} };
  window.LHDB=api;

  /* في صفحات المنصات: نحمّل الصور من IndexedDB أول ما الصفحة تفتح،
     ونعمل نسخة صغيرة في localStorage للتوافق مع أي كود قديم بيقرأ منها. */
  api.init().then(function(){
    if(!api.ready) return;
    api.all().then(function(st){
      if(st.h||st.f){
        window.__LH_IMGS={h:st.h||null,f:st.f||null};
        api.localWrite(st);
        try{ document.dispatchEvent(new CustomEvent('lhdb-ready',{detail:window.__LH_IMGS})); }catch(e){}
      }
    });
  });
})();
