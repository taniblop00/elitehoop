/* ==========================================================================
   EliteHooper — Admin Panel Engine
   ========================================================================== */
(function () {
  'use strict';
  var D = window.EliteData;
  var data = D.load();
  var dirty = false;

  /* ------------------------------ utils ------------------------------ */
  function $(s, c) { return (c || document).querySelector(s); }
  function $all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getPath(o, p) { return p.split('.').reduce(function (x, k) { return x == null ? x : x[k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'), x = o; for (var i = 0; i < ks.length - 1; i++) x = x[ks[i]]; x[ks[ks.length - 1]] = v; }
  function uid(base) { return (base || 'id') + '-' + Math.random().toString(36).slice(2, 7); }
  function slug(s) { return String(s).toLowerCase().trim().replace(/[^\w֐-׿]+/g, '-').replace(/^-+|-+$/g, '') || uid('cat'); }
  function markDirty() { dirty = true; var d = $('#saved-dot'); d.classList.add('dirty'); $('#saved-txt').textContent = 'יש שינויים שלא נשמרו'; }
  function markClean() { dirty = false; var d = $('#saved-dot'); d.classList.remove('dirty'); $('#saved-txt').textContent = 'הכל שמור'; }

  function toast(msg) { var t = $('#a-toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('show'); }, 2400); }

  function save() {
    if (D.save(data)) { markClean(); toast('✓ נשמר בהצלחה'); }
    else toast('⚠ שמירה נכשלה — ייתכן שאין מספיק מקום בדפדפן');
  }

  // Resize uploaded image to keep localStorage small, return dataURL
  function fileToDataURL(file, maxW, cb) {
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxW / img.width);
        var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        try { cb(cv.toDataURL('image/jpeg', 0.82)); } catch (err) { cb(e.target.result); }
      };
      img.onerror = function () { cb(e.target.result); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* --------------------------- field builders ------------------------ */
  function fText(path, label, sub, ph) {
    return '<div class="field"><label>' + esc(label) + (sub ? ' <span class="sub">' + esc(sub) + '</span>' : '') + '</label>' +
      '<input class="inp" data-bind="' + path + '" placeholder="' + esc(ph || '') + '"></div>';
  }
  function fNum(path, label, sub) {
    return '<div class="field"><label>' + esc(label) + (sub ? ' <span class="sub">' + esc(sub) + '</span>' : '') + '</label>' +
      '<input class="inp" type="number" data-type="number" data-bind="' + path + '"></div>';
  }
  function fArea(path, label, sub) {
    return '<div class="field"><label>' + esc(label) + (sub ? ' <span class="sub">' + esc(sub) + '</span>' : '') + '</label>' +
      '<textarea class="ta" data-bind="' + path + '"></textarea></div>';
  }
  function fCheck(path, label) {
    return '<label class="check" style="margin-bottom:16px"><input type="checkbox" data-bind="' + path + '"> ' + esc(label) + '</label>';
  }
  function fColor(path, label) {
    return '<div class="field"><label>' + esc(label) + '</label><div class="row-inline">' +
      '<input type="color" class="swatch-inp" data-bind="' + path + '"><input class="inp" data-bind="' + path + '" style="max-width:130px"></div></div>';
  }
  function fImage(path, label, sub) {
    return '<div class="field"><label>' + esc(label) + (sub ? ' <span class="sub">' + esc(sub) + '</span>' : '') + '</label>' +
      '<div class="imgfield"><img class="imgprev" data-prev alt=""><div class="grow">' +
      '<input class="inp" data-imgurl="' + path + '" placeholder="הדבק קישור לתמונה (URL)">' +
      '<div style="margin-top:6px"><label class="b b-ghost b-sm filebtn">📁 העלה תמונה מהמחשב<input type="file" accept="image/*" data-imgfile="' + path + '"></label></div>' +
      '</div></div></div>';
  }

  function wire(container) {
    $all('[data-bind]', container).forEach(function (inp) {
      var path = inp.getAttribute('data-bind'), v = getPath(data, path);
      if (inp.type === 'checkbox') inp.checked = !!v;
      else inp.value = v == null ? '' : v;
      var ev = (inp.type === 'checkbox' || inp.tagName === 'SELECT' || inp.type === 'color') ? 'change' : 'input';
      inp.addEventListener(ev, function () {
        var val = inp.type === 'checkbox' ? inp.checked : inp.value;
        if (inp.getAttribute('data-type') === 'number') val = val === '' ? null : Number(val);
        setPath(data, path, val); markDirty();
        if (inp.type === 'color') { // sync sibling text field
          $all('[data-bind="' + path + '"]', container).forEach(function (o) { if (o !== inp) o.value = val; });
        }
      });
    });
    // image url + preview
    $all('[data-imgurl]', container).forEach(function (inp) {
      var path = inp.getAttribute('data-imgurl'), v = getPath(data, path);
      var prev = inp.closest('.imgfield').querySelector('[data-prev]');
      inp.value = v || ''; if (prev) prev.src = v || '';
      inp.addEventListener('input', function () { setPath(data, path, inp.value); if (prev) prev.src = inp.value; markDirty(); });
    });
    $all('[data-imgfile]', container).forEach(function (f) {
      var path = f.getAttribute('data-imgfile');
      f.addEventListener('change', function () {
        if (!f.files || !f.files[0]) return;
        fileToDataURL(f.files[0], 1000, function (url) {
          setPath(data, path, url); markDirty();
          var wrap = f.closest('.imgfield');
          var urlInp = wrap.querySelector('[data-imgurl]'); if (urlInp) urlInp.value = url;
          var prev = wrap.querySelector('[data-prev]'); if (prev) prev.src = url;
          toast('✓ התמונה נטענה');
        });
      });
    });
  }

  /* --------------------- string list (repeatable) -------------------- */
  function stringList(arr, opts) {
    // opts: {placeholder, image:bool, addLabel}
    var box = document.createElement('div');
    function render() {
      box.innerHTML = '';
      arr.forEach(function (val, i) {
        var row = document.createElement('div'); row.className = 'rrow';
        if (opts.image) {
          row.innerHTML = '<img class="imgprev" style="width:44px;height:44px" src="' + esc(val) + '" alt="">' +
            '<input class="inp" value="' + esc(val) + '" placeholder="' + esc(opts.placeholder || '') + '">' +
            '<label class="b b-ghost b-sm filebtn">📁<input type="file" accept="image/*"></label>' +
            '<button class="rdel" title="מחק">×</button>';
          var img = row.querySelector('img'), inp = row.querySelector('.inp'), file = row.querySelector('input[type=file]');
          inp.addEventListener('input', function () { arr[i] = inp.value; img.src = inp.value; markDirty(); });
          file.addEventListener('change', function () { if (file.files[0]) fileToDataURL(file.files[0], 1000, function (u) { arr[i] = u; inp.value = u; img.src = u; markDirty(); }); });
        } else {
          row.innerHTML = '<input class="inp" value="' + esc(val) + '" placeholder="' + esc(opts.placeholder || '') + '"><button class="rdel" title="מחק">×</button>';
          row.querySelector('.inp').addEventListener('input', function (e) { arr[i] = e.target.value; markDirty(); });
        }
        row.querySelector('.rdel').addEventListener('click', function () { arr.splice(i, 1); markDirty(); render(); });
        box.appendChild(row);
      });
      var add = document.createElement('button'); add.className = 'b b-ghost b-sm'; add.textContent = '+ ' + (opts.addLabel || 'הוסף');
      add.addEventListener('click', function () { arr.push(''); markDirty(); render(); });
      box.appendChild(add);
    }
    render();
    return box;
  }

  /* ------------------------------ tabs ------------------------------- */
  var TABS = [
    { id: 'general', icon: '⚙️', label: 'כללי', render: tGeneral },
    { id: 'products', icon: '👟', label: 'מוצרים', render: tProducts },
    { id: 'categories', icon: '🗂️', label: 'קטגוריות', render: tCategories },
    { id: 'hero', icon: '🖼️', label: 'באנר ראשי (Hero)', render: tHero },
    { id: 'announce', icon: '📣', label: 'פס הודעות', render: tAnnounce },
    { id: 'urgency', icon: '⏱️', label: 'טיימר מבצע', render: tUrgency },
    { id: 'trust', icon: '🛡️', label: 'פס אמון', render: tTrust },
    { id: 'testimonials', icon: '⭐', label: 'ביקורות', render: tTestimonials },
    { id: 'story', icon: '📖', label: 'סיפור מותג', render: tStory },
    { id: 'ugc', icon: '📸', label: 'אינסטגרם (גלריה)', render: tUGC },
    { id: 'newsletter', icon: '✉️', label: 'ניוזלטר', render: tNewsletter },
    { id: 'popup', icon: '🎁', label: 'פופאפ הנחה', render: tPopup },
    { id: 'proof', icon: '🔔', label: 'הוכחה חברתית', render: tProof },
    { id: 'social', icon: '🔗', label: 'רשתות חברתיות', render: tSocial },
    { id: 'footer', icon: '🔻', label: 'פוטר', render: tFooter },
    { id: 'backup', icon: '💾', label: 'ייצוא / גיבוי', render: tBackup }
  ];

  function tGeneral() {
    return '<div class="card"><h2>זהות המותג</h2><p class="hint">שם המותג מופיע בלוגו. החלק הראשון בשחור, החלק השני בצבע הדגשה.</p>' +
      '<div class="grid3">' + fText('settings.brandFirst', 'שם — חלק ראשון', '', 'ELITE') + fText('settings.brandSecond', 'שם — חלק שני', '', 'HOOPER') + fText('settings.brandTm', 'סימן', '', '™') + '</div>' +
      '<div class="grid2">' + fText('settings.metaTitle', 'כותרת האתר (Title)') + fText('settings.currency', 'סימן מטבע', '', '₪') + '</div>' +
      fArea('settings.metaDescription', 'תיאור לגוגל (Meta description)') +
      '</div>' +
      '<div class="card"><h2>צבעים</h2><p class="hint">צבע ההדגשה הוא הצבע הראשי של הכפתורים, המבצעים וההיילייטים.</p>' +
      '<div class="grid3">' + fColor('settings.accent', 'צבע הדגשה') + fColor('settings.ink', 'צבע כהה (טקסט/רקע כהה)') + fColor('settings.paper', 'צבע רקע בהיר') + '</div></div>' +
      '<div class="card"><h2>מסחר ומשלוחים</h2>' +
      '<div class="grid3">' + fNum('settings.freeShipThreshold', 'סכום למשלוח חינם') + fNum('settings.returnsDays', 'ימי החזרה') + fText('settings.athletesCount', 'מס׳ ספורטאים (לתצוגה)') + '</div>' +
      fText('settings.whatsapp', 'וואטסאפ לקבלת הזמנות', 'עם קידומת בינ״ל, למשל 972501234567', '972501234567') +
      '<p class="hint" style="margin-top:8px">אם תמלא מספר וואטסאפ — כפתור "לתשלום" בעגלה ישלח את ההזמנה ישירות לוואטסאפ שלך. מושלם לדרופשיפ בלי סליקה.</p>' +
      '</div>';
  }

  function tHero() {
    var h = data.hero;
    var out = '<div class="card"><h2>טקסט הבאנר</h2>' +
      fText('hero.eyebrow', 'תווית עליונה') +
      '<div class="grid2">' + fText('hero.titleLine1', 'כותרת — שורה 1') + fText('hero.titleLine2', 'כותרת — שורה 2', 'אפשר HTML: <em>מודגש</em>') + '</div>' +
      fArea('hero.subtitle', 'תת-כותרת') +
      '<div class="grid2">' + fText('hero.ctaPrimaryText', 'כפתור ראשי — טקסט') + fText('hero.ctaPrimaryUrl', 'כפתור ראשי — קישור') + '</div>' +
      '<div class="grid2">' + fText('hero.ctaSecondaryText', 'כפתור משני — טקסט') + fText('hero.ctaSecondaryUrl', 'כפתור משני — קישור') + '</div>' +
      '</div>' +
      '<div class="card"><h2>תמונת רקע</h2>' + fImage('hero.image', 'תמונת Hero', 'רוחב מומלץ 1800px') + '</div>' +
      '<div class="card"><h2>נתונים (3 בלוקים)</h2><div class="grid3">';
    h.stats.forEach(function (s, i) { out += '<div>' + fText('hero.stats.' + i + '.num', 'מספר ' + (i + 1)) + fText('hero.stats.' + i + '.label', 'תווית ' + (i + 1)) + '</div>'; });
    out += '</div></div>';
    return out;
  }

  function tAnnounce() {
    setTimeout(function () { $('#annList').appendChild(stringList(data.announcements, { placeholder: 'טקסט הודעה', addLabel: 'הוסף הודעה' })); }, 0);
    return '<div class="card"><h2>פס הודעות עליון</h2><p class="hint">ההודעות מתחלפות אוטומטית. גרור לקוחות עם משלוח חינם, מבצעים ומתנות.</p><div id="annList"></div></div>';
  }

  function tUrgency() {
    return '<div class="card"><h2>טיימר מבצע</h2><p class="hint">טיימר ספירה לאחור יוצר דחיפות ומעודד רכישה מיידית.</p>' +
      fCheck('urgency.enabled', 'הצג טיימר') +
      fText('urgency.label', 'טקסט לפני הטיימר') +
      fText('urgency.endDate', 'תאריך סיום', 'פורמט: 2026-12-31T23:59 — השאר ריק לטיימר מתגלגל של 3 ימים') +
      '</div>';
  }

  function tTrust() {
    var out = '<div class="card"><h2>פס אמון</h2><p class="hint">ארבעה יתרונות שמופיעים מתחת לבאנר. אפשר HTML פשוט (למשל <b>מודגש</b>).</p>';
    data.trustBar.forEach(function (t, i) {
      out += '<div class="grid2" style="align-items:end">' +
        '<div class="field"><label>אייקון ' + (i + 1) + '</label><select class="sel" data-bind="trustBar.' + i + '.icon">' +
        ['users', 'truck', 'refresh', 'lock', 'shield', 'star'].map(function (ic) { return '<option value="' + ic + '"' + (t.icon === ic ? ' selected' : '') + '>' + ic + '</option>'; }).join('') +
        '</select></div>' + fText('trustBar.' + i + '.text', 'טקסט ' + (i + 1)) + '</div>';
    });
    return out + '</div>';
  }

  function tStory() {
    return '<div class="card"><h2>באנר סיפור מותג</h2>' +
      fText('story.eyebrow', 'תווית') +
      '<div class="grid2">' + fText('story.titleLine1', 'כותרת שורה 1') + fText('story.titleLine2', 'כותרת שורה 2') + '</div>' +
      fArea('story.body', 'טקסט', 'אפשר <strong>הדגשה</strong>') +
      '<div class="grid2">' + fText('story.ctaText', 'כפתור — טקסט') + fText('story.ctaUrl', 'כפתור — קישור') + '</div>' +
      '</div><div class="card"><h2>תמונה</h2>' + fImage('story.image', 'תמונת סיפור') + '</div>';
  }

  function tUGC() {
    setTimeout(function () { $('#ugcList').appendChild(stringList(data.ugc.images, { placeholder: 'קישור לתמונה', image: true, addLabel: 'הוסף תמונה' })); }, 0);
    return '<div class="card"><h2>גלריית אינסטגרם</h2>' +
      '<div class="grid2">' + fText('ugc.handle', 'שם משתמש', '', '@elitehooper') + fText('ugc.title', 'כותרת') + '</div>' +
      '<div class="field"><label>תמונות</label><div id="ugcList"></div></div></div>';
  }

  function tNewsletter() {
    return '<div class="card"><h2>ניוזלטר</h2>' +
      fText('newsletter.eyebrow', 'תווית') + fText('newsletter.title', 'כותרת') + fArea('newsletter.subtitle', 'תת-כותרת') + '</div>';
  }

  function tPopup() {
    return '<div class="card"><h2>פופאפ הנחה</h2><p class="hint">מופיע אחרי כמה שניות. לוכד לידים ומעודד הרשמה.</p>' +
      fCheck('popup.enabled', 'הפעל פופאפ') +
      fText('popup.badge', 'תגית (Badge)') +
      '<div class="grid2">' + fText('popup.titleLine1', 'כותרת שורה 1') + fText('popup.titleLine2', 'כותרת שורה 2') + '</div>' +
      fArea('popup.subtitle', 'תת-כותרת') + fNum('popup.delaySeconds', 'עיכוב (שניות)') +
      '</div><div class="card"><h2>תמונת פופאפ</h2>' + fImage('popup.image', 'תמונה') + '</div>';
  }

  function tProof() {
    setTimeout(function () { $('#proofList').appendChild(stringList(data.salesProof.names, { placeholder: 'למשל: יואב מ׳ מתל אביב', addLabel: 'הוסף שם' })); }, 0);
    return '<div class="card"><h2>הוכחה חברתית (התראות רכישה)</h2><p class="hint">התראות "מישהו רכש זה עתה" שקופצות בפינה. מגבירות אמון ודחיפות.</p>' +
      fCheck('salesProof.enabled', 'הפעל התראות') +
      '<div class="field"><label>שמות לתצוגה</label><div id="proofList"></div></div></div>';
  }

  function tSocial() {
    return '<div class="card"><h2>קישורי רשתות חברתיות</h2>' +
      fText('social.instagram', 'Instagram') + fText('social.tiktok', 'TikTok') + fText('social.facebook', 'Facebook') + '</div>';
  }

  function tFooter() {
    setTimeout(function () {
      var host = $('#footLinks');
      var box = document.createElement('div');
      function render() {
        box.innerHTML = '';
        data.footer.service.forEach(function (l, i) {
          var row = document.createElement('div'); row.className = 'rrow';
          row.innerHTML = '<input class="inp" value="' + esc(l.text) + '" placeholder="טקסט"><input class="inp" value="' + esc(l.url) + '" placeholder="קישור" style="max-width:180px"><button class="rdel">×</button>';
          var inps = row.querySelectorAll('.inp');
          inps[0].addEventListener('input', function () { l.text = inps[0].value; markDirty(); });
          inps[1].addEventListener('input', function () { l.url = inps[1].value; markDirty(); });
          row.querySelector('.rdel').addEventListener('click', function () { data.footer.service.splice(i, 1); markDirty(); render(); });
          box.appendChild(row);
        });
        var add = document.createElement('button'); add.className = 'b b-ghost b-sm'; add.textContent = '+ הוסף קישור';
        add.addEventListener('click', function () { data.footer.service.push({ text: '', url: '#' }); markDirty(); render(); });
        box.appendChild(add);
      }
      render(); host.appendChild(box);
    }, 0);
    return '<div class="card"><h2>פוטר</h2>' +
      fArea('footer.tagline', 'סלוגן') + fText('footer.copyright', 'זכויות יוצרים') +
      '<div class="field"><label>קישורי שירות לקוחות</label><div id="footLinks"></div></div></div>';
  }

  /* --------------------------- categories ---------------------------- */
  function tCategories() {
    setTimeout(function () {
      var host = $('#catList');
      function render() {
        host.innerHTML = '';
        data.categories.forEach(function (c, i) {
          var count = data.products.filter(function (p) { return p.category === c.id; }).length;
          var item = document.createElement('div'); item.className = 'item';
          item.innerHTML = '<img class="item-thumb" src="' + esc(c.image) + '" alt=""><div class="item-main"><div class="item-name">' + esc(c.name) + '</div><div class="item-meta">' + count + ' מוצרים · ' + esc(c.id) + '</div></div>' +
            '<div class="item-actions"><button class="b b-ghost b-sm" data-edit>ערוך</button><button class="b b-danger b-sm" data-del>מחק</button></div>';
          item.querySelector('[data-edit]').onclick = function () { catModal(c, render); };
          item.querySelector('[data-del]').onclick = function () {
            if (count) { toast('יש מוצרים בקטגוריה — העבר או מחק אותם קודם'); return; }
            if (confirm('למחוק את "' + c.name + '"?')) { data.categories.splice(i, 1); markDirty(); render(); }
          };
          host.appendChild(item);
        });
      }
      render();
      $('#addCat').onclick = function () { catModal(null, function () { $('#catList') && renderTab(); }); };
    }, 0);
    return '<div class="sec-head"><h2>קטגוריות</h2><button class="b b-primary" id="addCat">+ קטגוריה חדשה</button></div><div class="ilist" id="catList"></div>';
  }

  function catModal(cat, after) {
    var isNew = !cat;
    var c = cat ? JSON.parse(JSON.stringify(cat)) : { id: '', name: '', image: '' };
    openModal(isNew ? 'קטגוריה חדשה' : 'עריכת קטגוריה',
      '<div id="cm">' +
        '<div class="field"><label>שם הקטגוריה</label><input class="inp" id="cm-name" value="' + esc(c.name) + '"></div>' +
        '<div class="field"><label>מזהה (handle) <span class="sub">אותיות אנגלית ומקפים</span></label><input class="inp" id="cm-id" value="' + esc(c.id) + '" placeholder="נוצר אוטומטית"></div>' +
        '<div class="field"><label>תמונת קטגוריה</label><div class="imgfield"><img class="imgprev" id="cm-prev" src="' + esc(c.image) + '" alt=""><div class="grow">' +
          '<input class="inp" id="cm-img" value="' + esc(c.image) + '" placeholder="קישור לתמונה">' +
          '<div style="margin-top:6px"><label class="b b-ghost b-sm filebtn">📁 העלה<input type="file" accept="image/*" id="cm-file"></label></div></div></div></div>' +
      '</div>',
      function () {
        var name = $('#cm-name').value.trim();
        if (!name) { toast('חסר שם'); return false; }
        c.name = name;
        c.id = ($('#cm-id').value.trim() || slug(name));
        c.image = $('#cm-img').value;
        if (isNew) data.categories.push(c);
        else { var idx = data.categories.findIndex(function (x) { return x === cat; }); data.categories[idx] = c; }
        markDirty(); after && after(); return true;
      });
    $('#cm-img').addEventListener('input', function () { $('#cm-prev').src = this.value; });
    $('#cm-file').addEventListener('change', function () { if (this.files[0]) fileToDataURL(this.files[0], 1000, function (u) { $('#cm-img').value = u; $('#cm-prev').src = u; }); });
  }

  /* ---------------------------- products ----------------------------- */
  function tProducts() {
    setTimeout(function () {
      var host = $('#prodList');
      function render() {
        host.innerHTML = '';
        if (!data.products.length) host.innerHTML = '<p class="hint">אין מוצרים עדיין. הוסף את המוצר הראשון שלך.</p>';
        data.products.forEach(function (p, i) {
          var cat = data.categories.filter(function (c) { return c.id === p.category; })[0];
          var tag = p.badge === 'new' ? '<span class="tag tag-new">חדש</span>' : p.badge === 'sale' ? '<span class="tag tag-sale">מבצע</span>' : p.badge === 'hot' ? '<span class="tag tag-hot">חם</span>' : '';
          var item = document.createElement('div'); item.className = 'item';
          item.innerHTML = '<img class="item-thumb" src="' + esc(p.images[0] || '') + '" alt=""><div class="item-main"><div class="item-name">' + esc(p.name) + ' ' + tag + '</div>' +
            '<div class="item-meta">' + esc(cat ? cat.name : '—') + ' · ' + data.settings.currency + p.price + (p.compareAt ? ' <s>' + data.settings.currency + p.compareAt + '</s>' : '') + ' · מלאי ' + p.stock + '</div></div>' +
            '<div class="item-actions"><button class="b b-ghost b-sm" data-edit>ערוך</button><button class="b b-danger b-sm" data-del>מחק</button></div>';
          item.querySelector('[data-edit]').onclick = function () { prodModal(p, render); };
          item.querySelector('[data-del]').onclick = function () { if (confirm('למחוק את "' + p.name + '"?')) { data.products.splice(i, 1); markDirty(); render(); } };
          host.appendChild(item);
        });
      }
      render();
      $('#addProd').onclick = function () { prodModal(null, render); };
    }, 0);
    return '<div class="sec-head"><h2>מוצרים</h2><button class="b b-primary" id="addProd">+ מוצר חדש</button></div>' +
      '<div class="banner">💡 <b>טיפ לדרופשיפ:</b> העתק שם, מחיר ותמונות מהספק (AliExpress וכו׳), הדבק כאן קישורי תמונה, וקבע מחיר מכירה עם רווח.</div>' +
      '<div class="ilist" id="prodList"></div>';
  }

  function prodModal(prod, after) {
    var isNew = !prod;
    var p = prod ? JSON.parse(JSON.stringify(prod)) : {
      id: '', name: '', category: (data.categories[0] || {}).id || '', price: 0, compareAt: null, badge: '',
      images: [''], sizes: [], colors: [], rating: 5, reviews: 0, stock: 20, featured: false, description: ''
    };
    var catOpts = data.categories.map(function (c) { return '<option value="' + esc(c.id) + '"' + (p.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
    var badgeOpts = [['', 'ללא'], ['new', 'חדש'], ['sale', 'מבצע'], ['hot', 'חם 🔥']].map(function (b) { return '<option value="' + b[0] + '"' + (p.badge === b[0] ? ' selected' : '') + '>' + b[1] + '</option>'; }).join('');

    openModal(isNew ? 'מוצר חדש' : 'עריכת מוצר',
      '<div class="field"><label>שם המוצר</label><input class="inp" id="pm-name" value="' + esc(p.name) + '"></div>' +
      '<div class="grid2"><div class="field"><label>קטגוריה</label><select class="sel" id="pm-cat">' + catOpts + '</select></div>' +
        '<div class="field"><label>תגית</label><select class="sel" id="pm-badge">' + badgeOpts + '</select></div></div>' +
      '<div class="grid3"><div class="field"><label>מחיר מכירה</label><input class="inp" type="number" id="pm-price" value="' + p.price + '"></div>' +
        '<div class="field"><label>מחיר לפני (מבצע)</label><input class="inp" type="number" id="pm-compare" value="' + (p.compareAt || '') + '" placeholder="ריק = ללא"></div>' +
        '<div class="field"><label>מלאי</label><input class="inp" type="number" id="pm-stock" value="' + p.stock + '"></div></div>' +
      '<div class="grid2"><div class="field"><label>דירוג (0-5)</label><input class="inp" type="number" step="0.1" id="pm-rating" value="' + p.rating + '"></div>' +
        '<div class="field"><label>מספר ביקורות</label><input class="inp" type="number" id="pm-reviews" value="' + p.reviews + '"></div></div>' +
      '<div class="field"><label>תיאור</label><textarea class="ta" id="pm-desc">' + esc(p.description) + '</textarea></div>' +
      '<div class="field"><label>מידות <span class="sub">מופרד בפסיקים</span></label><input class="inp" id="pm-sizes" value="' + esc(p.sizes.join(', ')) + '" placeholder="S, M, L, XL"></div>' +
      '<div class="field"><label>צבעים</label><div id="pm-colors"></div></div>' +
      '<div class="field"><label>תמונות <span class="sub">התמונה הראשונה היא הראשית</span></label><div id="pm-images"></div></div>' +
      '<label class="check"><input type="checkbox" id="pm-featured"' + (p.featured ? ' checked' : '') + '> מוצר מומלץ (מודגש בעמוד הבית)</label>',
      function () {
        var name = $('#pm-name').value.trim(); if (!name) { toast('חסר שם מוצר'); return false; }
        p.name = name; p.category = $('#pm-cat').value; p.badge = $('#pm-badge').value;
        p.price = Number($('#pm-price').value) || 0;
        p.compareAt = $('#pm-compare').value ? Number($('#pm-compare').value) : null;
        p.stock = Number($('#pm-stock').value) || 0;
        p.rating = Number($('#pm-rating').value) || 5;
        p.reviews = Number($('#pm-reviews').value) || 0;
        p.description = $('#pm-desc').value;
        p.sizes = $('#pm-sizes').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        p.images = p.images.filter(function (x) { return x; }); if (!p.images.length) p.images = [''];
        if (!p.id) p.id = slug(name);
        p.featured = $('#pm-featured').checked;
        if (isNew) data.products.push(p);
        else { var idx = data.products.findIndex(function (x) { return x === prod; }); data.products[idx] = p; }
        markDirty(); after && after(); return true;
      });

    // colors repeatable
    (function () {
      var host = $('#pm-colors');
      function render() {
        host.innerHTML = '';
        p.colors.forEach(function (col, i) {
          var row = document.createElement('div'); row.className = 'rrow';
          row.innerHTML = '<input type="color" class="swatch-inp" value="' + esc(col.hex || '#000000') + '"><input class="inp" value="' + esc(col.name) + '" placeholder="שם הצבע"><button class="rdel">×</button>';
          var color = row.querySelector('[type=color]'), name = row.querySelector('.inp');
          color.addEventListener('input', function () { col.hex = color.value; });
          name.addEventListener('input', function () { col.name = name.value; });
          row.querySelector('.rdel').addEventListener('click', function () { p.colors.splice(i, 1); render(); });
          host.appendChild(row);
        });
        var add = document.createElement('button'); add.className = 'b b-ghost b-sm'; add.textContent = '+ הוסף צבע';
        add.addEventListener('click', function () { p.colors.push({ name: '', hex: '#000000' }); render(); });
        host.appendChild(add);
      }
      render();
    })();

    // images repeatable
    (function () {
      var host = $('#pm-images');
      function render() {
        host.innerHTML = '';
        p.images.forEach(function (src, i) {
          var row = document.createElement('div'); row.className = 'rrow';
          row.innerHTML = '<img class="imgprev" style="width:44px;height:44px" src="' + esc(src) + '" alt=""><input class="inp" value="' + esc(src) + '" placeholder="קישור לתמונה"><label class="b b-ghost b-sm filebtn">📁<input type="file" accept="image/*"></label><button class="rdel">×</button>';
          var img = row.querySelector('img'), inp = row.querySelector('.inp'), file = row.querySelector('[type=file]');
          inp.addEventListener('input', function () { p.images[i] = inp.value; img.src = inp.value; });
          file.addEventListener('change', function () { if (file.files[0]) fileToDataURL(file.files[0], 1000, function (u) { p.images[i] = u; inp.value = u; img.src = u; }); });
          row.querySelector('.rdel').addEventListener('click', function () { p.images.splice(i, 1); if (!p.images.length) p.images.push(''); render(); });
          host.appendChild(row);
        });
        var add = document.createElement('button'); add.className = 'b b-ghost b-sm'; add.textContent = '+ הוסף תמונה';
        add.addEventListener('click', function () { p.images.push(''); render(); });
        host.appendChild(add);
      }
      render();
    })();
  }

  /* -------------------------- testimonials --------------------------- */
  function tTestimonials() {
    setTimeout(function () {
      var host = $('#tList');
      function render() {
        host.innerHTML = '';
        data.testimonials.forEach(function (t, i) {
          var item = document.createElement('div'); item.className = 'item';
          item.innerHTML = '<div class="item-thumb" style="display:flex;align-items:center;justify-content:center;color:#fff;font-family:var(--a-head);font-weight:700;background:' + esc(t.color) + '">' + esc(t.initial) + '</div>' +
            '<div class="item-main"><div class="item-name">' + esc(t.name) + ' · ' + '★'.repeat(t.stars) + '</div><div class="item-meta">' + esc(t.quote.slice(0, 60)) + '…</div></div>' +
            '<div class="item-actions"><button class="b b-ghost b-sm" data-edit>ערוך</button><button class="b b-danger b-sm" data-del>מחק</button></div>';
          item.querySelector('[data-edit]').onclick = function () { testiModal(t, render); };
          item.querySelector('[data-del]').onclick = function () { if (confirm('למחוק ביקורת?')) { data.testimonials.splice(i, 1); markDirty(); render(); } };
          host.appendChild(item);
        });
      }
      render();
      $('#addT').onclick = function () { testiModal(null, render); };
    }, 0);
    return '<div class="sec-head"><h2>ביקורות לקוחות</h2><button class="b b-primary" id="addT">+ ביקורת חדשה</button></div><div class="ilist" id="tList"></div>';
  }

  function testiModal(t, after) {
    var isNew = !t;
    var d = t ? JSON.parse(JSON.stringify(t)) : { name: '', initial: '', color: '#0A0A0A', stars: 5, verified: true, quote: '' };
    openModal(isNew ? 'ביקורת חדשה' : 'עריכת ביקורת',
      '<div class="grid2"><div class="field"><label>שם</label><input class="inp" id="tm-name" value="' + esc(d.name) + '"></div>' +
        '<div class="field"><label>אות ראשונה (לאווטאר)</label><input class="inp" id="tm-initial" value="' + esc(d.initial) + '" maxlength="2"></div></div>' +
      '<div class="grid2"><div class="field"><label>צבע אווטאר</label><div class="row-inline"><input type="color" class="swatch-inp" id="tm-color" value="' + esc(d.color) + '"><input class="inp" id="tm-color2" value="' + esc(d.color) + '" style="max-width:130px"></div></div>' +
        '<div class="field"><label>כוכבים</label><select class="sel" id="tm-stars">' + [5, 4, 3, 2, 1].map(function (n) { return '<option value="' + n + '"' + (d.stars === n ? ' selected' : '') + '>' + '★'.repeat(n) + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="field"><label>הביקורת</label><textarea class="ta" id="tm-quote">' + esc(d.quote) + '</textarea></div>' +
      '<label class="check"><input type="checkbox" id="tm-verified"' + (d.verified ? ' checked' : '') + '> רכישה מאומתת</label>',
      function () {
        d.name = $('#tm-name').value.trim(); if (!d.name) { toast('חסר שם'); return false; }
        d.initial = $('#tm-initial').value || d.name[0];
        d.color = $('#tm-color2').value; d.stars = Number($('#tm-stars').value);
        d.quote = $('#tm-quote').value; d.verified = $('#tm-verified').checked;
        if (isNew) data.testimonials.push(d);
        else { var idx = data.testimonials.findIndex(function (x) { return x === t; }); data.testimonials[idx] = d; }
        markDirty(); after && after(); return true;
      });
    var c1 = $('#tm-color'), c2 = $('#tm-color2');
    c1.addEventListener('input', function () { c2.value = c1.value; });
    c2.addEventListener('input', function () { c1.value = c2.value; });
  }

  /* ---------------------------- backup ------------------------------- */
  function tBackup() {
    setTimeout(function () {
      $('#exp-btn').onclick = function () {
        var blob = new Blob([D.export()], { type: 'application/json' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'store.json'; a.click();
        toast('✓ קובץ הגיבוי הורד');
      };
      $('#copy-btn').onclick = function () {
        $('#exp-area').value = D.export(); $('#exp-area').select();
        try { document.execCommand('copy'); toast('✓ הועתק'); } catch (e) { toast('בחר והעתק ידנית'); }
      };
      $('#imp-file').onchange = function () {
        if (!this.files[0]) return;
        var r = new FileReader();
        r.onload = function (e) { try { data = D.import(e.target.result); markClean(); toast('✓ יובא בהצלחה'); renderTab(); } catch (err) { toast('⚠ קובץ לא תקין'); } };
        r.readAsText(this.files[0]);
      };
      $('#reset-btn').onclick = function () {
        if (confirm('לאפס את כל התוכן לברירת המחדל? פעולה זו אינה הפיכה.')) { data = D.reset(); markClean(); toast('אופס לברירת מחדל'); renderTab(); }
      };
      $('#exp-area').value = D.export();
    }, 0);
    return '<div class="card"><h2>ייצוא ופרסום</h2>' +
      '<div class="banner">💡 השינויים שלך נשמרים בדפדפן הזה. כדי לפרסם אותם באתר החי לכל המבקרים — <b>הורד את קובץ <code>store.json</code></b> ובקש מהמפתח להעלות אותו לתיקיית <code>data/</code> באתר (או שלח לי אותו).</div>' +
      '<div class="row-inline" style="flex-wrap:wrap;gap:9px;margin-bottom:16px"><button class="b b-primary" id="exp-btn">⬇ הורד קובץ גיבוי (store.json)</button><button class="b b-ghost" id="copy-btn">📋 העתק תוכן</button></div>' +
      '<textarea class="codebox" id="exp-area" readonly></textarea></div>' +
      '<div class="card"><h2>שחזור מקובץ</h2><p class="hint">טען קובץ store.json קודם כדי לשחזר את כל התוכן.</p>' +
      '<label class="b b-ghost filebtn">📁 בחר קובץ לשחזור<input type="file" accept="application/json,.json" id="imp-file"></label></div>' +
      '<div class="card"><h2 style="color:#c82119">איפוס</h2><p class="hint">מחזיר את כל התוכן לברירת המחדל של התבנית.</p>' +
      '<button class="b b-danger" id="reset-btn">↺ אפס הכל לברירת מחדל</button></div>';
  }

  /* ---------------------------- modal -------------------------------- */
  var modalSave = null;
  function openModal(title, bodyHTML, onSave) {
    modalSave = onSave;
    $('#modal').innerHTML =
      '<div class="modal-hdr"><h3>' + esc(title) + '</h3><button class="b b-ghost b-sm" id="modal-x">✕</button></div>' +
      '<div class="modal-body">' + bodyHTML + '</div>' +
      '<div class="modal-foot"><button class="b b-ghost" id="modal-cancel">ביטול</button><button class="b b-primary" id="modal-ok">שמור</button></div>';
    $('#modal-ov').classList.add('open');
    $('#modal-x').onclick = closeModal; $('#modal-cancel').onclick = closeModal;
    $('#modal-ok').onclick = function () { if (!modalSave || modalSave() !== false) closeModal(); };
  }
  function closeModal() { $('#modal-ov').classList.remove('open'); $('#modal').innerHTML = ''; }
  $('#modal-ov').addEventListener('click', function (e) { if (e.target === this) closeModal(); });

  /* ---------------------------- routing ------------------------------ */
  var current = 'general';
  function renderNav() {
    $('#side-nav').innerHTML = TABS.map(function (t) {
      return '<button class="snav' + (t.id === current ? ' on' : '') + '" data-tab="' + t.id + '"><span class="ic">' + t.icon + '</span>' + esc(t.label) + '</button>';
    }).join('');
    $all('[data-tab]').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-tab')); $('#side').classList.remove('open'); }; });
  }
  function go(id) { current = id; renderNav(); renderTab(); window.scrollTo(0, 0); }
  function renderTab() {
    var tab = TABS.filter(function (t) { return t.id === current; })[0];
    $('#page-title').textContent = tab.label;
    $('#content').innerHTML = tab.render();
    wire($('#content'));
  }

  /* ------------------------------ boot ------------------------------- */
  $('#save-btn').onclick = save;
  $('#menu-toggle') && ($('#menu-toggle').onclick = function () { $('#side').classList.toggle('open'); });
  window.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  renderNav();
  renderTab();
  markClean();
})();
