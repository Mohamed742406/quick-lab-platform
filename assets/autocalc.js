/* ══════════════════════════════════════════════════════════════════
   الحساب الفوري — أي رقم يتكتب في أي تبويب يحسب على طول
   مفيش زرار «احسب» لازم يتضغط: كل ما القيمة تتغيّر، الحساب بيشتغل
   بعد لحظة قصيرة (debounce) وبعدها بيبلّغ المنصة الأم إن فيه نتيجة جديدة.

   الاستخدام:
     QLPAuto({ tab:'c127', calc:function(){ calcAll(); } });

   خيارات:
     tab    : اسم التبويب (بيتبعت للمنصة الأم)
     calc   : الدالة اللي بتحسب — بتستقبل الحقل اللي اتغيّر
     keyOf  : (اختياري) مفتاح للـ debounce لو فيه أكتر من حساب في نفس الصفحة
     delay  : (اختياري) مدة الانتظار بالمللي ثانية، الافتراضي 350
     after  : (اختياري) سيلكتورات لأزرار بتغيّر وضع الحساب (تبويب/طريقة)
   ══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.QLPAuto) return;

  window.QLPAuto = function (cfg) {
    cfg = cfg || {};
    var delay = typeof cfg.delay === 'number' ? cfg.delay : 350;
    var timers = {};

    function notify() {
      try {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'qlp-autocalc', tab: cfg.tab || '' }, '*');
        }
      } catch (e) {}
    }

    function fire(el) {
      if (typeof cfg.calc !== 'function') return;
      try { cfg.calc(el); } catch (e) { if (window.console) console.warn('auto-calc:', e); }
      notify();
    }

    function schedule(key, ms, el) {
      key = key || '';
      clearTimeout(timers[key]);
      timers[key] = setTimeout(function () { fire(el); }, ms === undefined ? delay : ms);
    }

    function eligible(el) {
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toLowerCase();
      if (tag !== 'input' && tag !== 'select' && tag !== 'textarea') return false;
      var t = (el.type || '').toLowerCase();
      if (t === 'file' || t === 'checkbox' || t === 'radio' || t === 'button' ||
          t === 'submit' || t === 'reset' || t === 'range' || t === 'color') return false;
      if (el.disabled || el.readOnly) return false;
      if (el.closest && el.closest('.no-auto')) return false;
      return true;
    }

    function keyFor(el) {
      if (typeof cfg.keyOf !== 'function') return '';
      try { return cfg.keyOf(el) || ''; } catch (e) { return ''; }
    }

    /* الكتابة الحقيقية بس اللي بتشغّل الحساب. أي تغيير برمجي (المنصة الأم
       بتكتب الكود وبيانات العينة في التبويبات) بيحسبه اللي عمله بنفسه،
       فمفيش لوب بين التبويب والمنصة. */
    document.addEventListener('input', function (ev) {
      if (ev.isTrusted === false) return;
      var el = ev.target;
      if (!eligible(el)) return;
      schedule(keyFor(el), undefined, el);
    }, true);

    /* القوائم والتواريخ بتغيّر الوضع (طريقة الفصل مثلاً) — احسب على طول */
    document.addEventListener('change', function (ev) {
      if (ev.isTrusted === false) return;
      var el = ev.target;
      if (!eligible(el)) return;
      if (el.tagName && el.tagName.toLowerCase() === 'select') schedule(keyFor(el), 60, el);
    }, true);

    /* أزرار تغيير الوضع (تبويب الفصل / نوع النخل) → احسب الوضع الجديد */
    (cfg.after || []).forEach(function (sel) {
      try {
        Array.prototype.forEach.call(document.querySelectorAll(sel), function (b) {
          b.addEventListener('click', function () { schedule('', 130); });
        });
      } catch (e) {}
    });

    return { fire: fire, schedule: schedule };
  };
})();
