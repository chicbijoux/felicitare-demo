(function () {
  'use strict';
  /* Chic Bijoux - felicitare cu poza si mesaj: clientul incadreaza poza si vede felicitarea intreaga
     (poza + mesaj + sigla) inainte de incarcare. In magazin se incarca felicitarea gata de print,
     104 x 154 mm (100 x 150 mm + 2 mm bleed), 300 dpi, JPG.
     Unde se pune: admin AvantiCart -> produs -> Script personalizat. Se lipeste tot fisierul, neschimbat,
     fara taguri script. Pe un produs care nu e in lista CARDS nu face nimic.
     Reguli pastrate in cod: fara backslash, fara taguri HTML, doar comentarii bloc, fiecare instructiune
     se termina cu punct si virgula. */
  if (window.cbfcLoaded) { return; }

  /* ===== DATE (singura parte care se schimba la un produs nou) =====
     CARDS: ID produs AvantiCart -> [cod, nume radio mesaj, ID valoare "Doresc propriul mesaj", ID valoare "Nu doresc mesaj"]. */
  var CARDS = {
    "7040": ["FELICITARE", "mesaj-personalizat", "1025", "1028"]
  };
  /* Machetare in mm, pe felicitarea cu bleed (104 x 154). */
  var CARD = { w: 104, h: 154 };
  var WIN = { x: 6, y: 6, w: 92, h: 112 };
  /* MSG: w = latimea randurilor din dreptul siglei, full = latimea randurilor de deasupra siglei. */
  var MSG = { x: 6, y: 121.5, w: 78, h: 27.5, full: 92 };
  /* Cele doua machete din Felicitare Design PRINT.ai: p = portret (104 x 154), l = peisaj (154 x 104).
     card [w, h], win [x, y, w, h], msg [x, y, w, h, full], logo [x, y, latime]. Valorile de mai sus si
     din LOGO sunt cele de portret; setLayout le schimba dupa orientarea pozei. */
  /* Un mesaj scurt se scrie la marimea din macheta de print (max, mai jos); unul care nu incape se
     micsoreaza singur pana incape. */
  var LAYOUTS = {
    p: { card: [104, 154], win: [6, 6, 92, 112.9], msg: [6, 120.3, 78, 27.5, 92], min: 15.6, max: 7.76, logo: [86.72, 137.51, 11.32] },
    l: { card: [154, 104], win: [6, 6, 142, 65.57], msg: [6, 74.5, 128, 24, 142], min: 8.97, max: 7.06, logo: [136.48, 88.35, 11.31] }
  };
  /* Cu un mesaj scurt, felicitarea iese exact ca in Felicitare Design PRINT.ai (masurat din fisier):
     portret: poza 6 - 130.8 mm, text de 7.76 mm cu liniile de baza la 139.94 si 147.71, sigla la
     86.72 / 137.51, lata de 11.32; peisaj: poza 6 - 86.6 mm, text de 7.06 mm cu linia de baza la 96.59,
     sigla la 136.48 / 88.35. max = marimea textului din fisier. */
  /* win si msg de mai sus sunt pentru cel mai lung mesaj: poza cea mai scunda, zona de text cea mai
     inalta. min = inaltimea zonei de text la un mesaj scurt (ca in macheta de print). La un mesaj scurt
     zona de text se strange spre min si poza creste in jos cu tot atat (functia flow). */
  /* Simbolul CB, din CB LOGO.ai (3 forme: C, B, punct), cutie 81.227 x 81.194 unitati. x, y, s = colt stanga-sus si latime in mm. */
  var LOGO = { x: 86, y: 137, s: 10, w: 81.227, color: '#172B4D', d: "M81.172 39.832 C81.002 38.584 80.397 37.423 79.47 36.561 C79.213 36.322 78.938 36.109 78.654 35.93 C78.209 35.647 77.724 35.43 77.208 35.284 C77.005 35.229 76.795 35.185 76.593 35.152 C75.86 35.028 75.02 35.065 74.237 35.278 C74.0 35.345 73.771 35.424 73.534 35.526 C73.242 35.652 72.962 35.804 72.674 35.994 C72.537 36.085 72.405 36.18 72.29 36.275 C71.851 36.616 71.47 37.025 71.16 37.484 C70.965 37.766 70.798 38.068 70.666 38.374 C70.355 39.072 70.198 39.82 70.198 40.595 C70.198 40.78 70.206 40.961 70.224 41.132 C70.248 41.38 70.284 41.602 70.332 41.804 C70.789 43.856 72.409 45.491 74.454 45.967 C74.858 46.064 75.28 46.113 75.713 46.113 C76.142 46.113 76.565 46.064 76.963 45.968 C79.229 45.444 80.927 43.537 81.19 41.234 C81.215 41.037 81.227 40.821 81.227 40.595 C81.227 40.335 81.208 40.076 81.172 39.832 Z M49.034 35.952 C47.596 37.085 45.648 37.66 43.247 37.66 L31.799 37.66 L31.799 24.877 L43.247 24.877 C45.654 24.877 47.6 25.449 49.034 26.578 C50.488 27.726 51.226 29.303 51.226 31.266 C51.226 33.228 50.488 34.806 49.034 35.952 Z M52.638 49.076 C52.638 51.237 51.83 52.973 50.238 54.237 C48.668 55.483 46.552 56.117 43.953 56.117 L31.799 56.117 L31.799 42.037 L43.953 42.037 C46.555 42.037 48.67 42.681 50.24 43.952 C51.83 45.235 52.638 46.959 52.638 49.076 Z M55.245 35.928 C56.264 34.418 56.781 32.689 56.781 30.793 C56.781 28.64 56.25 26.818 55.156 25.222 C54.071 23.644 52.547 22.4 50.627 21.524 C48.69 20.647 46.346 20.201 43.658 20.201 L26.187 20.201 L26.187 60.793 L44.422 60.793 C47.227 60.793 49.712 60.315 51.804 59.375 C53.881 58.439 55.502 57.088 56.622 55.359 C57.742 53.631 58.311 51.595 58.311 49.313 C58.311 47.121 57.686 45.265 56.402 43.639 C55.121 42.018 53.351 40.77 51.143 39.934 L50.522 39.695 L51.124 39.415 C52.836 38.619 54.222 37.446 55.245 35.928 Z M69.249 60.975 L75.712 60.975 C68.686 73.066 55.594 81.194 40.597 81.194 C25.601 81.194 12.509 73.066 5.482 60.975 C1.994 54.986 0.0 48.023 0.0 40.597 C0.0 33.191 1.982 26.252 5.451 20.276 C12.465 8.154 25.582 0.0 40.597 0.0 C55.613 0.0 68.73 8.154 75.744 20.276 L69.388 20.276 C63.026 11.249 52.511 5.356 40.629 5.356 C28.74 5.356 18.232 11.249 11.87 20.276 C7.831 26.006 5.457 32.988 5.457 40.528 C5.457 48.156 7.888 55.214 12.009 60.975 C18.39 69.888 28.829 75.7 40.629 75.7 C52.423 75.7 62.868 69.888 69.249 60.975 Z" };
  var NAVY = '#022849';
  /* Cel mai lung mesaj de pe felicitare. Campul de mesaj al magazinului tine mai putin (255): in
     comanda apare inceputul mesajului, cu puncte de suspensie; mesajul intreg e in fisierul de print. */
  var CARD_MAX = 255;
  /* ===== SFARSIT DATE. ===== */

  if (!window.Path2D || !window.DataTransfer || !window.URL) { return; }
  var FILE_SELECTOR = 'input.product_option_image_upload[type="file"]';
  var COMMENT_SELECTOR = '.product_option_comments';
  var DPI = 300;
  var MIN_DPI = 200;
  var ZOOM_MIN = 0.2;
  var ZOOM_MAX = 8;
  var SLIDER_STEPS = 1000;
  var NL = String.fromCharCode(10);
  var FONT = "'Playfair Display',Georgia,serif";
  var TEXTS = {
    ro: {
      title: 'Creează felicitarea',
      close: 'Închide',
      stage: 'Felicitarea ta. Trage pentru a muta poza.',
      msg: 'Mesajul tău',
      msgPh: 'Scrie mesajul aici. Enter = rând nou.',
      msgEmpty: 'Mesajul tău apare aici',
      left: ' caractere rămase',
      cut: 'Mesajul a fost scurtat: încap cel mult {n} caractere.',
      dockBack: 'Înapoi la editare',
      steps: ['1 Poza', '2 Mesajul'],
      next1: 'Continuă: mesajul',
      next2: 'Gata',
      prev: 'Înapoi',
      change: 'Modifică',
      editText: 'Editează textul',
      hideText: 'Ascunde textul',
      tapHere: 'Apasă aici ca să scrii',
      gest: 'Mută poza cu un deget. Mărește și rotește cu două degete. Atinge de două ori ca să o reașezi.',
      see: 'Vezi pe felicitare',
      format: 'Format',
      formatNames: ['Portret', 'Peisaj'],
      align: 'Aliniere',
      alignNames: ['Stânga', 'Centru', 'Dreapta'],
      bold: 'Îngroșat',
      boldLabel: 'Text',
      boldHint: 'Mesajul este îngroșat. Ca să rămână îngroșată doar o parte, selecteaz-o în mesaj și apasă „Îngroșat”. Fără selecție, butonul pornește sau oprește îngroșarea pentru tot mesajul.',
      warn: 'Poza are o rezoluție mică pentru acest zoom și poate ieși neclară. Micșorează zoom-ul sau alege o poză mai clară.',
      zoom: 'Zoom',
      center: 'Centrează',
      hint: 'Poza nu acoperă tot chenarul: spațiul rămas va fi alb.',
      lead: 'Trage poza până arată bine în chenar',
      lead2: 'Așa se va tipări felicitarea.',
      drag: 'Trage ca să muți',
      cancel: 'Renunță',
      ok: 'Folosește felicitarea',
      busy: 'Se pregătește…',
      again: 'Modifică felicitarea',
      rotate: 'Rotire',
      turn: 'Rotește 90°',
      turnLabel: 'Rotește poza cu 90 de grade',
      alt: 'Nu reușești? Comandă fără poză și trimite-ne-o pe e-mail la comenzi@chicbijoux.ro. O încadrăm noi.',
      altLink: 'Continuă fără poză'
    },
    hu: {
      title: 'Készítsd el a képeslapot',
      close: 'Bezárás',
      stage: 'A képeslapod. Húzd a fotót az áthelyezéshez.',
      msg: 'Üzeneted',
      msgPh: 'Írd ide az üzenetet. Enter = új sor.',
      msgEmpty: 'Itt jelenik meg az üzeneted',
      left: ' karakter maradt',
      cut: 'Az üzenet le lett vágva: legfeljebb {n} karakter fér el.',
      dockBack: 'Vissza a szerkesztéshez',
      steps: ['1 Fotó', '2 Üzenet'],
      next1: 'Tovább: üzenet',
      next2: 'Kész',
      prev: 'Vissza',
      change: 'Módosítás',
      editText: 'Szöveg szerkesztése',
      hideText: 'Szöveg elrejtése',
      tapHere: 'Ide írhatod az üzenetet',
      gest: 'Egy ujjal mozgasd a fotót. Két ujjal nagyíthatsz és forgathatsz. Dupla érintéssel visszaállítod.',
      see: 'Megnézem a képeslapon',
      format: 'Formátum',
      formatNames: ['Álló', 'Fekvő'],
      align: 'Igazítás',
      alignNames: ['Balra', 'Középre', 'Jobbra'],
      bold: 'Félkövér',
      boldLabel: 'Szöveg',
      boldHint: 'Az üzenet félkövér. Ha csak egy részét szeretnéd kiemelni, jelöld ki az üzenetben, és nyomd meg a „Félkövér” gombot. Kijelölés nélkül a gomb az egész üzenet kiemelését kapcsolja be vagy ki.',
      warn: 'A fotó felbontása ehhez a nagyításhoz alacsony, ezért homályos lehet. Csökkentsd a nagyítást, vagy válassz élesebb fotót.',
      zoom: 'Nagyítás',
      center: 'Középre',
      hint: 'A fotó nem fedi le az egész keretet: a maradék hely fehér lesz.',
      lead: 'Húzd a fotót, amíg jól mutat a keretben',
      lead2: 'Így lesz kinyomtatva a képeslap.',
      drag: 'Húzd az áthelyezéshez',
      cancel: 'Mégse',
      ok: 'Képeslap használata',
      busy: 'Előkészítés…',
      again: 'Képeslap módosítása',
      rotate: 'Forgatás',
      turn: 'Forgatás 90°',
      turnLabel: 'Fotó elforgatása 90 fokkal',
      alt: 'Nem sikerül? Rendelj fotó nélkül, és küldd el e-mailben: rendelesek@chicbijoux.hu. Mi beigazítjuk.',
      altLink: 'Folytatás fotó nélkül'
    }
  };
  var IS_HU = (document.documentElement.lang || '').toLowerCase().indexOf('hu') === 0 || location.hostname.slice(-3) === '.hu';
  var T = IS_HU ? TEXTS.hu : TEXTS.ro;
  var CFG, ui;
  var session = null;
  var pointers = {};
  var pinch = null;
  var resyncTimer = null;
  var fontsReady = null;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  function start() {
    if (window.cbfcLoaded) { return; }
    var firstInput = document.querySelector(FILE_SELECTOR);
    if (!firstInput) { return; }
    var productId = '';
    try {
      productId = new URL(firstInput.getAttribute('data-upload-url') || '', location.href).searchParams.get('product_id') || '';
    } catch (err) {
      productId = '';
    }
    var card = CARDS[productId];
    if (!card) { return; }
    window.cbfcLoaded = true;
    CFG = { productId: productId, sku: card[0], radio: card[1], own: card[2], none: card[3] };

    loadFonts();
    addCss();
    ui = buildModal();

    /* Catch the customer's photo before the shop's uploader sees it (capture phase runs first). */
    document.addEventListener('change', function (e) {
      var input = e.target;
      if (!input || !input.matches || !input.matches(FILE_SELECTOR)) { return; }
      if (input.cbfcPass) { input.cbfcPass = false; return; }
      if (!input.files || !input.files.length) { return; }
      var file = input.files[0];
      if (!file.type || file.type.indexOf('image/') !== 0) { return; }
      e.stopImmediatePropagation();
      e.stopPropagation();
      loadImage(file, function (img) {
        open(input, file, img, null);
      }, function () {
        /* Photo the browser cannot read (for example HEIC): send it unchanged. */
        passToShop(input, file);
      });
    }, true);

    /* The message changed in the shop's own fields after the card was made: rebuild the card. */
    document.addEventListener('change', onShopMessageEdit);
    document.addEventListener('input', onShopMessageEdit);
    /* The shop's message dropdown sends optionSelectionUpdate, not a change on the radio. */
    document.addEventListener('optionSelectionUpdate', function () {
      refreshAfterRows();
      scheduleResync();
    });
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.uploaded-image-remove')) { setTimeout(refreshAfterRows, 50); }
    });
  }

  function loadFonts() {
    if (!document.getElementById('cbfc-font')) {
      var l = document.createElement('link');
      l.id = 'cbfc-font';
      l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,400;1,700&display=swap';
      (document.head || document.documentElement).appendChild(l);
    }
    fontsReady = (document.fonts && document.fonts.load) ?
      Promise.all([document.fonts.load('italic 400 20px ' + FONT), document.fonts.load('italic 700 20px ' + FONT)]).catch(function () { return null; }) :
      Promise.resolve();
    /* A slow font may arrive after the first drawing: draw again. */
    fontsReady.then(function () {
      /* Text measured before the font arrived has the wrong widths. */
      flowCache = { key: null, h: 0, lay: null };
      setTimeout(draw, 300);
    });
  }

  /* ===== The shop's message option ===== */
  function msgRadios() {
    return document.querySelectorAll('input[type="radio"][name="' + CFG.radio + '"]');
  }

  function commentField() {
    return document.querySelector(COMMENT_SELECTOR);
  }

  function readShopMessage() {
    var radios = msgRadios();
    for (var i = 0; i < radios.length; i++) {
      if (!radios[i].checked) { continue; }
      if (radios[i].value === CFG.none) { return ''; }
      if (radios[i].value === CFG.own) {
        var c = commentField();
        return c ? c.value.trim() : '';
      }
      return (radios[i].getAttribute('data-product_option_value_name') || '').trim();
    }
    return '';
  }

  /* Same text, ignoring line breaks and repeated spaces: the shop's comment field is one line. */
  function sameText(a, b) {
    var norm = function (t) { return (t || '').split(NL).join(' ').split(' ').filter(function (w) { return w; }).join(' '); };
    return norm(a) === norm(b);
  }

  /* Pick a value the way a customer does: a click on its dropdown label, so the shop also shows it
     as chosen; the radio itself is the fallback. */
  function pickRadio(value) {
    var radios = msgRadios();
    for (var i = 0; i < radios.length; i++) {
      if (radios[i].value === value) {
        var label = radios[i].id ? document.querySelector('label[for="' + radios[i].id + '"]') : null;
        if (!radios[i].checked && label) { label.click(); }
        if (!radios[i].checked) { radios[i].click(); }
        if (!radios[i].checked) {
          radios[i].checked = true;
          radios[i].dispatchEvent(new Event('change', { bubbles: true }));
        }
        return true;
      }
    }
    return false;
  }

  /* The message as the shop's own field can hold it: one line unless the field is a textarea, and
     cut to the field's limit, ending in an ellipsis, when the card's message is longer. */
  function shopText(text) {
    var c = commentField();
    var max = c ? parseInt(c.getAttribute('maxlength'), 10) : 0;
    if (!(max > 0)) { max = 255; }
    var t = (c && c.tagName === 'TEXTAREA') ? text : text.split(NL).join(' ');
    if (t.length > max) { t = t.slice(0, max - 1).trim() + '…'; }
    return t;
  }

  /* Put the card's message into the shop's own option, so the order shows it as text too. */
  function writeShopMessage(text) {
    if (sameText(readShopMessage(), shopText(text))) { return; }
    if (!text) { pickRadio(CFG.none); return; }
    var radios = msgRadios();
    for (var i = 0; i < radios.length; i++) {
      var name = (radios[i].getAttribute('data-product_option_value_name') || '').trim();
      if (radios[i].value !== CFG.own && radios[i].value !== CFG.none && sameText(name, text)) {
        pickRadio(radios[i].value);
        return;
      }
    }
    pickRadio(CFG.own);
    /* The comment box may only appear after the radio is picked. */
    setTimeout(function () {
      var c = commentField();
      if (!c) { return; }
      c.value = shopText(text);
      c.dispatchEvent(new Event('input', { bubbles: true }));
      c.dispatchEvent(new Event('change', { bubbles: true }));
    }, 150);
  }

  function onShopMessageEdit(e) {
    var t = e.target;
    if (!t || !t.matches) { return; }
    if (!t.matches(COMMENT_SELECTOR) && !(t.name === CFG.radio)) { return; }
    scheduleResync();
  }

  function scheduleResync() {
    if (session) { return; }
    clearTimeout(resyncTimer);
    resyncTimer = setTimeout(resync, 900);
  }

  function resync() {
    if (session) { return; }
    var inputs = document.querySelectorAll(FILE_SELECTOR);
    var text = readShopMessage();
    for (var i = 0; i < inputs.length; i++) {
      var done = inputs[i].cbfcDone;
      if (!done || sameText(shopText(done.msg), text) || !hasShopImage(inputs[i])) { continue; }
      rebuild(inputs[i], done, text);
    }
  }

  /* Export again with the stored framing and the new message, without opening the window. */
  function rebuild(input, done, text) {
    session = { input: input, file: done.original, img: done.img, st: copySt(done.st), msg: text, bm: zeros(text.length), align: done.align, boldAll: done.boldAll, land: done.land, touched: true, hidden: true };
    setLayout(done.land);
    var s = session;
    exportJpg(s, function (file) {
      session = null;
      done.msg = text;
      done.bm = zeros(text.length);
      done.file = file;
      passToShop(input, file);
    });
  }

  function copySt(st) {
    return { z: st.z, ox: st.ox, oy: st.oy, q: st.q || 0, a: st.a || 0 };
  }

  /* ===== Window ===== */
  function addCss() {
    if (document.getElementById('cbfc-css')) { return; }
    var css = [
      "#cbfc-modal{position:fixed;inset:0;z-index:2147483647;display:none;align-items:center;justify-content:center;background:rgba(2,40,73,.6);padding:16px;font-family:'Work Sans',Arial,sans-serif;color:#333333}",
      "#cbfc-modal.cbfc-open{display:flex}",
      "#cbfc-modal .cbfc-box{background:#ffffff;border-radius:12px;max-width:760px;width:100%;max-height:100%;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.25)}",
      "#cbfc-modal .cbfc-head{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid #E9E8E7}",
      "#cbfc-modal .cbfc-title{margin:0;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:700;font-size:22px;color:#022849}",
      "#cbfc-modal .cbfc-x{border:0;background:none;font-size:28px;line-height:1;color:#022849;cursor:pointer;padding:4px 8px}",
      "#cbfc-modal .cbfc-body{display:flex;gap:20px;padding:12px 20px 20px;align-items:flex-start}",
      "#cbfc-modal .cbfc-stage{display:block;width:320px;height:460px;max-width:100%;border-radius:8px;background:#F3EEE3;touch-action:none;cursor:grab;flex:none}",
      "#cbfc-modal .cbfc-stage:active{cursor:grabbing}",
      "#cbfc-modal.cbfc-land .cbfc-stage{width:380px;height:280px}",
      "#cbfc-modal .cbfc-fmt{margin:0 0 12px}",
      "#cbfc-modal .cbfc-side{flex:1;min-width:0}",
      "#cbfc-modal .cbfc-label{display:block;margin:0 0 6px;font-weight:600;color:#022849;font-size:15px}",
      "#cbfc-modal .cbfc-msg{display:block;box-sizing:border-box;position:relative;width:100%;min-height:96px;max-height:40vh;overflow-y:auto!important;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;cursor:text;background:#ffffff;font-weight:400;text-align:left;border:1px solid #C9CDD3;border-radius:6px;padding:10px;font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:16px;line-height:1.4;color:#022849}",
      "#cbfc-modal .cbfc-msg:focus{outline:2px solid #022849;outline-offset:1px}",
      "#cbfc-modal .cbfc-msg b,#cbfc-modal .cbfc-msg strong{font-weight:700!important}",
      "#cbfc-modal .cbfc-msg.cbfc-allbold{font-weight:700}",
      "#cbfc-modal .cbfc-msg div,#cbfc-modal .cbfc-msg p{margin:0!important;padding:0!important}",
      "#cbfc-modal .cbfc-msg.cbfc-empty::before{content:attr(data-ph);position:absolute;left:10px;right:10px;top:10px;color:#6B7280;pointer-events:none}",
      "#cbfc-modal .cbfc-count.cbfc-cut{color:#7A4B00;font-weight:600;text-align:left;background:#FFF4DB;border-radius:6px;padding:6px 10px;font-size:13px}",
      "#cbfc-modal .cbfc-dock{display:none}",
      "#cbfc-modal .cbfc-mini{display:block;box-sizing:border-box;height:220px;aspect-ratio:104/154;margin:0 auto;border:1px solid #E9E8E7;background:#ffffff;box-shadow:0 2px 8px rgba(0,0,0,.18)}",
      "#cbfc-modal .cbfc-gest,#cbfc-modal .cbfc-ok2{display:none}",
      "@media (max-width:640px){#cbfc-modal .cbfc-box .cbfc-tools{display:none}#cbfc-modal .cbfc-box .cbfc-gest{display:block;margin:0;font-size:12px;line-height:1.4;color:#333333;text-align:center}#cbfc-modal.cbfc-view .cbfc-dock .cbfc-ok2{display:block;width:100%;margin-top:8px}#cbfc-modal.cbfc-typing .cbfc-dock,#cbfc-modal.cbfc-view .cbfc-dock{display:flex;flex-direction:column;align-items:center;position:absolute;left:0;top:0;right:0;bottom:0;z-index:3;box-sizing:border-box;background:#F3EEE3;padding:8px 16px}#cbfc-modal.cbfc-typing .cbfc-msg{position:absolute;left:0;top:0;width:1px;height:1px;min-height:0;padding:0;border:0;opacity:0;overflow:hidden!important;pointer-events:none}#cbfc-modal .cbfc-side .cbfc-see{display:block;flex:none;margin:8px 0 0;padding:5px 11px;font-size:12px;min-height:34px}}",
      "#cbfc-modal .cbfc-see{display:none}",
      "#cbfc-modal .cbfc-steps{display:none}",
      "#cbfc-modal .cbfc-dock .cbfc-opts{margin-top:8px;flex-wrap:nowrap;gap:6px;justify-content:center}#cbfc-modal .cbfc-dock .cbfc-opt{flex:none;padding:5px 11px;font-size:12px;min-width:0;min-height:34px}#cbfc-modal .cbfc-dock .cbfc-back{margin-top:6px;border-color:transparent;background:none;text-decoration:underline}",
      "@media all{#cbfc-modal.cbfc-wiz .cbfc-box{overflow:hidden}#cbfc-modal.cbfc-wiz .cbfc-head{order:0;padding:6px 16px}#cbfc-modal.cbfc-wiz .cbfc-title{font-size:16px}#cbfc-modal.cbfc-wiz .cbfc-lead,#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-head{display:none}#cbfc-modal.cbfc-wiz .cbfc-steps{display:flex;order:1;flex:none;justify-content:center;gap:4px;padding:4px 16px 0}#cbfc-modal .cbfc-step{border:0;border-bottom:3px solid transparent;border-radius:0;background:none;font-family:inherit;font-size:13px;font-weight:600;color:#6B7280;padding:6px 10px;cursor:pointer}#cbfc-modal .cbfc-step[aria-current='step']{color:#022849;border-bottom-color:#FFBF3E}#cbfc-modal.cbfc-wiz .cbfc-body{order:2;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:6px 16px}#cbfc-modal.cbfc-wiz .cbfc-stage{flex:1 1 auto;min-height:110px;width:100%;height:auto;max-height:none;aspect-ratio:auto}#cbfc-modal.cbfc-wiz .cbfc-side{flex:none;width:100%}#cbfc-modal.cbfc-wiz .cbfc-label,#cbfc-modal.cbfc-wiz .cbfc-side .cbfc-see,#cbfc-modal.cbfc-wiz .cbfc-side .cbfc-opts,#cbfc-modal.cbfc-wiz .cbfc-boldhint,#cbfc-modal.cbfc-wiz .cbfc-gest,#cbfc-modal.cbfc-wiz .cbfc-count,#cbfc-modal.cbfc-wiz .cbfc-alt,#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-warn,#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-hint{display:none}#cbfc-modal.cbfc-wiz.cbfc-s1 .cbfc-gest{display:block}#cbfc-modal.cbfc-wiz.cbfc-s1 .cbfc-alt{display:block;margin:4px 0 0;font-size:12px}#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-count{display:block;margin:0}#cbfc-modal.cbfc-wiz .cbfc-warn,#cbfc-modal.cbfc-wiz .cbfc-hint{margin:4px 0 0;padding:6px 8px;font-size:12px}#cbfc-modal.cbfc-wiz .cbfc-msg{position:absolute;left:0;top:0;width:1px;height:1px;min-height:0;padding:0;border:0;opacity:0;overflow:hidden!important;pointer-events:none}#cbfc-modal.cbfc-wiz.cbfc-s2.cbfc-boxon .cbfc-msg{position:relative;width:100%;height:auto;min-height:56px;max-height:22vh;padding:8px 10px;border:1px solid #C9CDD3;opacity:1;overflow-y:auto!important;pointer-events:auto}#cbfc-modal.cbfc-wiz .cbfc-dock{display:none}#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-dock{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;position:static;order:3;flex:none;background:none;padding:0 16px 6px}#cbfc-modal.cbfc-wiz .cbfc-mini,#cbfc-modal.cbfc-wiz .cbfc-dock .cbfc-ok2{display:none}#cbfc-modal.cbfc-wiz .cbfc-dock .cbfc-opts{margin:0;width:auto}#cbfc-modal.cbfc-wiz .cbfc-dock .cbfc-back{margin:0}#cbfc-modal.cbfc-wiz .cbfc-foot{order:4;flex:none;position:static}#cbfc-modal.cbfc-wiz .cbfc-body{overflow-y:auto}#cbfc-modal.cbfc-wiz.cbfc-s1 .cbfc-side .cbfc-fmt{display:flex;flex-wrap:nowrap;justify-content:center;margin:2px 0 0}#cbfc-modal.cbfc-wiz .cbfc-fmt .cbfc-optl{flex-basis:auto;min-width:0}#cbfc-modal.cbfc-wiz .cbfc-fmt .cbfc-opt{flex:none;padding:5px 14px;min-height:34px}#cbfc-modal.cbfc-wiz.cbfc-boxon .cbfc-steps,#cbfc-modal.cbfc-wiz.cbfc-boxon .cbfc-count{display:none}#cbfc-modal.cbfc-wiz.cbfc-boxon .cbfc-stage{min-height:80px}#cbfc-modal.cbfc-wiz.cbfc-s2.cbfc-boxon .cbfc-msg{max-height:84px}#cbfc-modal.cbfc-wiz.cbfc-short.cbfc-s2 .cbfc-steps,#cbfc-modal.cbfc-wiz.cbfc-short.cbfc-s2 .cbfc-count{display:none}#cbfc-modal.cbfc-wiz.cbfc-short .cbfc-stage{min-height:64px}#cbfc-modal.cbfc-wiz.cbfc-short.cbfc-s2.cbfc-boxon .cbfc-msg{min-height:40px;max-height:58px}#cbfc-modal.cbfc-wiz.cbfc-short .cbfc-foot{padding-top:6px;padding-bottom:6px}}",
      /* The three steps on a computer: a column in the middle of the screen; the photo is handled
         with the zoom and rotation bars (no fingers), and in step 2 the message box is always shown. */
      "@media (min-width:641px){#cbfc-modal.cbfc-wiz .cbfc-box{display:flex;flex-direction:column;max-width:560px;height:min(94vh,900px)}#cbfc-modal.cbfc-wiz .cbfc-head,#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-head{display:flex;padding:10px 20px}#cbfc-modal.cbfc-wiz .cbfc-title{font-size:20px}#cbfc-modal.cbfc-wiz .cbfc-step{font-size:14px;padding:8px 14px}#cbfc-modal.cbfc-wiz .cbfc-body{padding:8px 20px}#cbfc-modal.cbfc-wiz.cbfc-s1 .cbfc-gest{display:none}#cbfc-modal.cbfc-wiz .cbfc-tools{margin-top:8px}#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-tools,#cbfc-modal.cbfc-wiz.cbfc-s3 .cbfc-tools{display:none}#cbfc-modal.cbfc-wiz.cbfc-boxon .cbfc-steps{display:flex}#cbfc-modal.cbfc-wiz.cbfc-boxon .cbfc-count{display:block}#cbfc-modal.cbfc-wiz.cbfc-s2.cbfc-boxon .cbfc-msg{min-height:72px;max-height:120px;margin-top:4px}#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-boldhint{display:block;margin:2px 0 0;text-align:center}#cbfc-modal.cbfc-wiz .cbfc-dock .cbfc-back{display:none}#cbfc-modal.cbfc-wiz.cbfc-s2 .cbfc-dock{padding:4px 20px 10px}#cbfc-modal.cbfc-wiz .cbfc-dock .cbfc-opt{padding:6px 16px;font-size:13px;min-height:38px}#cbfc-modal.cbfc-wiz .cbfc-foot{padding:12px 20px 16px}}",
      "#cbfc-modal .cbfc-boldhint{margin:6px 0 0;font-size:12px;line-height:1.4;color:#666666}",
      "#cbfc-modal .cbfc-count{margin:4px 0 0;font-size:12px;color:#666666;text-align:right}",
      "#cbfc-modal .cbfc-opts{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:10px}",
      "#cbfc-modal .cbfc-optl{font-size:14px;color:#022849;font-weight:600;min-width:72px}",
      "#cbfc-modal .cbfc-opt{flex:1;border:1px solid #022849;border-radius:6px;background:#ffffff;color:#022849;font-family:inherit;font-size:13px;font-weight:600;padding:8px 8px;min-height:40px;white-space:nowrap;cursor:pointer}",
      "#cbfc-modal .cbfc-opt[aria-pressed='true']{background:#022849;color:#ffffff}",
      "#cbfc-modal .cbfc-opt:focus-visible{outline:2px solid #FFBF3E;outline-offset:1px}",
      "#cbfc-modal .cbfc-warn{margin:12px 0 0;padding:8px 10px;border-radius:6px;background:#FFF4DB;color:#7A4B00;font-size:13px}",
      "#cbfc-modal .cbfc-hint{margin:12px 0 0;padding:8px 10px;border-radius:6px;background:#F3EEE3;font-size:13px;line-height:1.45}",
      "#cbfc-modal .cbfc-tools{display:flex;align-items:center;gap:12px;margin-top:14px}",
      "#cbfc-modal .cbfc-tools label{font-size:14px;color:#022849;font-weight:600;min-width:56px}",
      "#cbfc-modal .cbfc-tools .cbfc-btn-ghost{min-width:110px;white-space:nowrap;padding:10px 8px}",
      "#cbfc-modal .cbfc-zoom{flex:1;min-width:0;accent-color:#022849}",
      "#cbfc-modal .cbfc-alt{margin:18px 0 0;font-size:13px;line-height:1.45;color:#333333}",
      "#cbfc-modal .cbfc-alt a{color:#022849;font-weight:600;text-decoration:underline;white-space:nowrap;cursor:pointer}",
      "#cbfc-modal,#cbfc-modal *,.cbfc-after,.cbfc-after *{font-variation-settings:normal!important}",
      "#cbfc-modal .cbfc-lead{margin:14px 20px 0;text-align:center;line-height:1.35}",
      "#cbfc-modal .cbfc-lead1{display:block;font-size:17px;font-weight:700;color:#022849}",
      "#cbfc-modal .cbfc-lead2{display:block;margin-top:2px;font-size:13px;font-weight:400;color:#333333}",
      "#cbfc-modal .cbfc-foot{display:flex;justify-content:flex-end;gap:12px;padding:16px 20px 20px;border-top:1px solid #E9E8E7}",
      "#cbfc-modal .cbfc-btn{border:0;border-radius:6px;background:#FFBF3E;color:#022849;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:12px 20px;font-size:14px;cursor:pointer;min-height:44px}",
      "#cbfc-modal .cbfc-btn-ghost{border:1px solid #022849;border-radius:6px;background:#ffffff;color:#022849;font-weight:600;padding:12px 18px;font-size:14px;cursor:pointer;min-height:44px}",
      "#cbfc-modal .cbfc-btn:disabled{opacity:.6;cursor:wait}",
      ".cbfc-after{display:flex;flex-wrap:wrap;gap:6px 16px;margin:8px 0 0;font-family:'Work Sans',Arial,sans-serif;font-size:13px}",
      ".cbfc-after a{color:#022849;text-decoration:underline;cursor:pointer}",
      "@media (max-width:640px){#cbfc-modal{padding:0;align-items:stretch}#cbfc-modal .cbfc-box{border-radius:0;height:100%;max-height:100dvh;display:flex;flex-direction:column}#cbfc-modal .cbfc-head{padding:10px 16px}#cbfc-modal .cbfc-title{font-size:18px}#cbfc-modal .cbfc-lead{margin:10px 16px 0}#cbfc-modal .cbfc-lead1{font-size:16px}#cbfc-modal .cbfc-body{flex-direction:column;align-items:center;padding:10px 16px 12px;gap:12px}#cbfc-modal .cbfc-stage{width:auto;height:52vh;max-height:460px;aspect-ratio:104/154}#cbfc-modal .cbfc-side{width:100%}#cbfc-modal .cbfc-msg{max-height:30vh}#cbfc-modal .cbfc-optl{flex-basis:100%}#cbfc-modal .cbfc-foot{position:sticky;bottom:0;background:#ffffff;padding:10px 16px calc(10px + env(safe-area-inset-bottom))}#cbfc-modal .cbfc-foot button{flex:1;white-space:nowrap;padding:12px 8px;font-size:13px}}"
    ].join('');
    var s = document.createElement('style');
    s.id = 'cbfc-css';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text) { n.textContent = text; }
    return n;
  }

  function buildModal() {
    var m = el('div', '');
    m.id = 'cbfc-modal';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'cbfc-title');
    var box = el('div', 'cbfc-box');
    var head = el('div', 'cbfc-head');
    var title = el('h3', 'cbfc-title', T.title);
    title.id = 'cbfc-title';
    var x = el('button', 'cbfc-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', T.close);
    head.appendChild(title);
    head.appendChild(x);

    var lead = el('p', 'cbfc-lead');
    lead.appendChild(el('strong', 'cbfc-lead1', T.lead));
    lead.appendChild(el('span', 'cbfc-lead2', T.lead2));

    var body = el('div', 'cbfc-body');
    var stage = el('canvas', 'cbfc-stage');
    stage.setAttribute('aria-label', T.stage);
    var side = el('div', 'cbfc-side');

    /* An editable box, not a textarea, so the words the customer makes bold look bold in it too. */
    var ml = el('label', 'cbfc-label', T.msg);
    ml.id = 'cbfc-msg-l';
    var msg = el('div', 'cbfc-msg cbfc-empty');
    msg.id = 'cbfc-msg';
    msg.setAttribute('contenteditable', 'true');
    msg.setAttribute('role', 'textbox');
    msg.setAttribute('aria-multiline', 'true');
    msg.setAttribute('aria-labelledby', 'cbfc-msg-l');
    msg.setAttribute('data-ph', T.msgPh);
    ml.addEventListener('click', function () { msg.focus(); });
    var count = el('p', 'cbfc-count', '');
    side.appendChild(ml);
    side.appendChild(msg);
    side.appendChild(count);
    var opts = optRow(side, T.align, 'align', ['left', 'center', 'right'], T.alignNames);
    /* Card format: set from the photo when it is chosen; the customer can switch it here. */
    var fmtBtns = optRow(side, T.format, 'land', [false, true], T.formatNames);
    fmtBtns[0].parentNode.classList.add('cbfc-fmt');
    side.insertBefore(fmtBtns[0].parentNode, side.firstChild);
    opts = opts.concat(fmtBtns);
    var brow = el('div', 'cbfc-opts');
    brow.appendChild(el('span', 'cbfc-optl', T.boldLabel));
    var boldBtn = el('button', 'cbfc-opt', T.bold);
    boldBtn.type = 'button';
    /* Shown pressed while the whole message is bold. */
    boldBtn.cbfcKey = 'boldAll';
    boldBtn.cbfcVal = true;
    opts.push(boldBtn);
    brow.appendChild(boldBtn);
    side.appendChild(brow);
    side.appendChild(el('p', 'cbfc-boldhint', T.boldHint));
    /* Keep the customer's selection in the message when the button is pressed. */
    boldBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); });
    boldBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
    boldBtn.addEventListener('click', toggleBold);
    msg.addEventListener('paste', function (e) {
      e.preventDefault();
      var data = e.clipboardData || window.clipboardData;
      /* Windows puts CR + LF at line ends, which would paste as double rows; empty rows at the two
         ends of the copied text are dropped. */
      var text = (data ? data.getData('text') : '').split(String.fromCharCode(13)).join('').trim();
      if (text) { document.execCommand('insertText', false, text); }
    });
    msg.addEventListener('drop', function (e) { e.preventDefault(); });

    /* Phones: while the customer types, the keyboard hides the card. From the first character on,
       a screen with only the card (live), the alignment and bold buttons under it, covers the
       window; the message box is out of sight but keeps the cursor, so the keyboard stays open.
       Only on narrow screens (CSS). It closes when the keyboard closes or the card is touched. */
    var dock = el('div', 'cbfc-dock');
    var mini = el('canvas', 'cbfc-mini');
    mini.setAttribute('aria-hidden', 'true');
    dock.appendChild(mini);
    var dockBtns = optRow(dock, T.align, 'align', ['left', 'center', 'right'], T.alignNames, true);
    var dockBold = el('button', 'cbfc-opt', T.bold);
    dockBold.type = 'button';
    dockBold.cbfcKey = 'boldAll';
    dockBold.cbfcVal = true;
    opts.push(dockBold);
    dockBold.addEventListener('click', toggleBold);
    dockBtns[0].parentNode.appendChild(dockBold);
    opts = opts.concat(dockBtns);
    /* Back to the message box (to move the cursor, select words, correct a letter). The card
       screen then stays away until the customer leaves the box or asks for it with "see" below. */
    var dismissed = false;
    var backBtn = el('button', 'cbfc-opt cbfc-back', T.dockBack);
    backBtn.type = 'button';
    dock.appendChild(backBtn);
    var goBack = function () {
      if (m.classList.contains('cbfc-wiz')) {
        /* Step 2: show or hide the message box under the card (to move the cursor, select words). */
        var on = !m.classList.contains('cbfc-boxon');
        m.classList.toggle('cbfc-boxon', on);
        backBtn.textContent = on ? T.hideText : T.editText;
        msg.focus();
        setTimeout(draw, 60);
        return;
      }
      if (m.classList.contains('cbfc-view')) {
        m.classList.remove('cbfc-view');
        draw();
        return;
      }
      dismissed = true;
      setTyping();
      msg.focus();
      setTimeout(function () { ml.scrollIntoView({ block: 'start' }); }, 80);
    };
    backBtn.addEventListener('click', goBack);
    mini.addEventListener('click', function () {
      if (!m.classList.contains('cbfc-view')) { goBack(); }
    });
    /* "See on the card": the same screen with the keyboard closed, so the card fills the phone,
       and with the button that accepts the card. */
    var ok2 = el('button', 'cbfc-btn cbfc-ok2', T.ok);
    ok2.type = 'button';
    dock.appendChild(ok2);
    ok2.addEventListener('click', confirmEdit);
    var seeBtn = el('button', 'cbfc-opt cbfc-see', T.see);
    seeBtn.type = 'button';
    side.insertBefore(seeBtn, count.nextSibling);
    seeBtn.addEventListener('click', function () {
      msg.blur();
      m.classList.remove('cbfc-typing');
      m.classList.add('cbfc-view');
      fitViewport();
      draw();
      setTimeout(function () { fitViewport(); draw(); }, 450);
    });
    [backBtn, seeBtn].forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    });
    /* These buttons must not take the cursor out of the message: the keyboard would close. */
    dockBtns.concat([dockBold]).forEach(function (b) {
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    });
    /* Draw again once the screen and the keyboard have settled. */
    var dockScroll = function () {
      if (session) { draw(); }
    };
    /* The window follows the part of the screen the keyboard leaves free (every phone browser
       reports it as visualViewport), so the strip stays in sight above the keyboard. */
    var vv = window.visualViewport;
    var fitViewport = function () {
      /* The card takes the free height above the keyboard, less the buttons and the hint under it,
         and never more than the screen is wide. */
      var free = (vv ? vv.height : window.innerHeight) - (m.classList.contains('cbfc-view') ? 166 : 106);
      /* Very little height (small phone with the keyboard open): the CSS drops what can be spared. */
      m.classList.toggle('cbfc-short', (vv ? vv.height : window.innerHeight) < 340);
      var wide = (window.innerWidth - 32) * CARD.h / CARD.w;
      mini.style.height = Math.round(Math.max(120, Math.min(free, wide))) + 'px';
      if (!vv) { return; }
      var on = !!session && window.innerWidth <= 640;
      m.style.top = on ? vv.offsetTop + 'px' : '';
      m.style.height = on ? vv.height + 'px' : '';
      m.style.bottom = on ? 'auto' : '';
    };
    if (vv) {
      var lastH = vv.height;
      vv.addEventListener('resize', function () {
        /* The free height grew a lot: the keyboard was closed (on Android the box keeps the
           cursor then). Leave the card screen. */
        if (m.classList.contains('cbfc-typing') && vv.height - lastH > 120) {
          dismissed = true;
          setTyping();
        }
        lastH = vv.height;
        fitViewport();
        if (session) { draw(); }
        if (m.classList.contains('cbfc-typing')) { setTimeout(dockScroll, 60); }
      });
      vv.addEventListener('scroll', fitViewport);
    }
    /* The strip appears once the message has its first character and the cursor is in the box. */
    var setTyping = function () {
      if (m.classList.contains('cbfc-wiz')) { return; }
      var on = !!session && !dismissed && document.activeElement === msg && session.msg.length > 0;
      if (on === m.classList.contains('cbfc-typing')) { return; }
      m.classList.toggle('cbfc-typing', on);
      if (on) {
        fitViewport();
        setTimeout(dockScroll, 60);
        setTimeout(dockScroll, 450);
      }
    };
    msg.addEventListener('focus', setTyping);
    msg.addEventListener('blur', function () {
      setTimeout(function () {
        if (document.activeElement !== msg) { dismissed = false; }
        setTyping();
      }, 200);
    });

    /* ===== Phones: three steps (photo, message, check) on one screen that does not scroll. The
       card takes all the room the step leaves free, and is the menu too: a touch on the photo
       goes to step 1, a touch on the text goes to step 2. Class cbfc-wiz + cbfc-s1 / s2 / s3 on
       the window; the layout of each step is in the CSS. ===== */
    var step = 1;
    var steps = el('div', 'cbfc-steps');
    var stepBtns = T.steps.map(function (name, idx) {
      var b = el('button', 'cbfc-step', name);
      b.type = 'button';
      b.addEventListener('click', function () { goStep(idx + 1); });
      steps.appendChild(b);
      return b;
    });
    box.appendChild(steps);
    var goStep = function (n) {
      if (!session || !session.wiz) { return; }
      step = n;
      session.step = n;
      for (var i = 1; i <= stepBtns.length; i++) {
        m.classList.toggle('cbfc-s' + i, i === n);
        if (i === n) { stepBtns[i - 1].setAttribute('aria-current', 'step'); } else { stepBtns[i - 1].removeAttribute('aria-current'); }
      }
      cancel.textContent = n === 1 ? T.cancel : T.prev;
      ok.textContent = n === 1 ? T.next1 : T.next2;
      /* A computer has room for the message box under the card; a phone shows it on request. */
      m.classList.toggle('cbfc-boxon', n === 2 && window.innerWidth > 640);
      backBtn.textContent = T.editText;
      if (n === 2) {
        /* The keyboard opens; the text is written at the end of the message. */
        msg.focus();
        var r = document.createRange();
        r.selectNodeContents(msg);
        r.collapse(false);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(r);
      } else {
        msg.blur();
      }
      fitViewport();
      draw();
      setTimeout(function () { fitViewport(); draw(); }, 350);
    };
    /* A touch on the card, without dragging: to the step of the part touched. */
    stage.addEventListener('click', function (e) {
      if (!session || !session.wiz || !wasTap) { return; }
      var sg = stageGeometry();
      var y = (e.clientY - stage.getBoundingClientRect().top - sg.top) / sg.k;
      if (y > WIN.y + WIN.h) { goStep(2); } else if (step !== 1) { goStep(1); }
    });
    msg.addEventListener('keydown', function (e) {
      var key = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (key === 'i' || key === 'u')) { e.preventDefault(); }
    });

    var tools = el('div', 'cbfc-tools');
    var zl = el('label', '', T.zoom);
    zl.setAttribute('for', 'cbfc-zoom');
    var zoom = el('input', 'cbfc-zoom');
    zoom.id = 'cbfc-zoom';
    zoom.type = 'range';
    zoom.min = '0';
    zoom.max = String(SLIDER_STEPS);
    zoom.step = '1';
    zoom.value = String(zoomToSlider(1));
    var center = el('button', 'cbfc-btn-ghost', T.center);
    center.type = 'button';
    tools.appendChild(zl);
    tools.appendChild(zoom);
    tools.appendChild(center);

    var tools2 = el('div', 'cbfc-tools');
    var rl = el('label', '', T.rotate);
    rl.setAttribute('for', 'cbfc-rot');
    var rot = el('input', 'cbfc-zoom');
    rot.id = 'cbfc-rot';
    rot.type = 'range';
    rot.min = '-45';
    rot.max = '45';
    rot.step = '1';
    rot.value = '0';
    var turn = el('button', 'cbfc-btn-ghost', T.turn);
    turn.type = 'button';
    turn.setAttribute('aria-label', T.turnLabel);
    tools2.appendChild(rl);
    tools2.appendChild(rot);
    tools2.appendChild(turn);
    side.appendChild(tools);
    side.appendChild(tools2);

    var warn = el('p', 'cbfc-warn', T.warn);
    warn.hidden = true;
    var hint = el('p', 'cbfc-hint', T.hint);
    hint.hidden = true;
    side.appendChild(warn);
    side.appendChild(hint);

    var alt = el('p', 'cbfc-alt', T.alt + ' ');
    var altLink = el('a', 'cbfc-alt-link', T.altLink);
    altLink.href = '#';
    alt.appendChild(altLink);
    side.appendChild(alt);

    body.appendChild(stage);
    /* Phones have no zoom and rotation bars: the photo is handled with the fingers. */
    body.appendChild(el('p', 'cbfc-gest', T.gest));
    body.appendChild(side);

    var foot = el('div', 'cbfc-foot');
    var cancel = el('button', 'cbfc-btn-ghost', T.cancel);
    cancel.type = 'button';
    var ok = el('button', 'cbfc-btn', T.ok);
    ok.type = 'button';
    foot.appendChild(cancel);
    foot.appendChild(ok);

    box.appendChild(dock);
    box.appendChild(head);
    box.appendChild(lead);
    box.appendChild(body);
    box.appendChild(foot);
    m.appendChild(box);
    document.body.appendChild(m);

    x.addEventListener('click', cancelEdit);
    /* On phones the two buttons at the bottom walk through the steps. */
    cancel.addEventListener('click', function () {
      if (session && session.wiz && step > 1) { goStep(step - 1); } else { cancelEdit(); }
    });
    ok.addEventListener('click', function () {
      /* "Gata", in the last step, finishes the card: it is built and handed to the shop. */
      if (session && session.wiz && step < stepBtns.length) { goStep(step + 1); } else { confirmEdit(); }
    });
    msg.addEventListener('input', onMsgInput);
    center.addEventListener('click', function () {
      if (!session) { return; }
      session.st = { z: 1, ox: 0, oy: 0, q: 0, a: 0 };
      zoom.value = String(zoomToSlider(1));
      rot.value = '0';
      draw();
    });
    rot.addEventListener('input', function () {
      if (!session) { return; }
      session.touched = true;
      session.st.a = parseFloat(rot.value) || 0;
      clamp();
      draw();
    });
    altLink.addEventListener('click', function (e) {
      e.preventDefault();
      continueWithoutPhoto();
    });
    turn.addEventListener('click', function () {
      if (!session) { return; }
      session.touched = true;
      session.st.q = (session.st.q + 1) % 4;
      clamp();
      draw();
    });
    zoom.addEventListener('input', function () {
      if (!session) { return; }
      session.touched = true;
      session.st.z = sliderToZoom(parseFloat(zoom.value));
      clamp();
      draw();
    });
    m.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { cancelEdit(); }
    });
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerup', onUp);
    stage.addEventListener('pointercancel', onUp);
    stage.addEventListener('wheel', function (e) {
      if (!session) { return; }
      e.preventDefault();
      session.touched = true;
      setZoom(session.st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08));
    }, { passive: false });
    window.addEventListener('resize', function () { if (session) { draw(); } });

    return { modal: m, stage: stage, mini: mini, ok2: ok2, go: goStep, fit: fitViewport, typing: setTyping, msg: msg, count: count, opts: opts, warn: warn, hint: hint, zoom: zoom, rot: rot, ok: ok };
  }

  /* A row of choices for the message (alignment, bold): one is always pressed. */
  function optRow(side, label, key, values, names, bare) {
    var row = el('div', 'cbfc-opts');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', label);
    if (!bare) { row.appendChild(el('span', 'cbfc-optl', label)); }
    var btns = [];
    values.forEach(function (v, idx) {
      var b = el('button', 'cbfc-opt', names[idx]);
      b.type = 'button';
      b.cbfcKey = key;
      b.cbfcVal = v;
      b.addEventListener('click', function () {
        if (!session) { return; }
        var changed = session[key] !== v;
        session[key] = v;
        syncOpts();
        /* Another card format: other layout, and the photo framed from the start in its new frame. */
        if (key === 'land' && changed) {
          setLayout(v);
          ui.modal.classList.toggle('cbfc-land', v);
          session.st = { z: 1, ox: 0, oy: 0, q: 0, a: 0 };
          ui.zoom.value = String(zoomToSlider(1));
          ui.rot.value = '0';
        }
        draw();
      });
      btns.push(b);
      row.appendChild(b);
    });
    side.appendChild(row);
    return btns;
  }

  function syncOpts() {
    ui.msg.classList.toggle('cbfc-allbold', !!session.boldAll);
    for (var i = 0; i < ui.opts.length; i++) {
      ui.opts[i].setAttribute('aria-pressed', String(session[ui.opts[i].cbfcKey] === ui.opts[i].cbfcVal));
    }
  }

  /* ===== The message box: text with bold words. Model: session.msg (plain text, line breaks as NL)
     and session.bm (one 0 or 1 per character, 1 = bold). ===== */
  function zeros(n) {
    var a = [];
    for (var i = 0; i < n; i++) { a.push(0); }
    return a;
  }

  /* Read the box, whatever markup the browser made in it (b, strong, styled spans, div, p, br). */
  function readEditor() {
    var t = '';
    var b = [];
    var afterBlock = false;
    var add = function (c, bold) {
      if (afterBlock) { afterBlock = false; t = t + NL; b.push(0); }
      t = t + c;
      b.push(bold ? 1 : 0);
    };
    var walk = function (node, bold) {
      for (var n = node.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) {
          for (var i = 0; i < n.nodeValue.length; i++) {
            var c = n.nodeValue.charAt(i);
            add(c.charCodeAt(0) === 160 ? ' ' : c, c !== NL && bold);
          }
        } else if (n.nodeType === 1) {
          var tag = n.tagName;
          /* A br at the end of its parent only holds the last line open: not a line break. */
          if (tag === 'BR') { if (n.nextSibling) { add(NL, false); } continue; }
          var block = tag === 'DIV' || tag === 'P' || tag === 'LI';
          if (block) { afterBlock = false; if (t) { t = t + NL; b.push(0); } }
          var nb = bold || tag === 'B' || tag === 'STRONG';
          var fw = n.style ? n.style.fontWeight : '';
          if (fw) { nb = fw === 'bold' || fw === 'bolder' || parseInt(fw, 10) >= 600; }
          walk(n, nb);
          if (block) { afterBlock = true; }
        }
      }
    };
    walk(ui.msg, false);
    return { t: t, b: b };
  }

  function writeEditor(t, bm) {
    var box = ui.msg;
    while (box.firstChild) { box.removeChild(box.firstChild); }
    var run = '';
    var runBold = false;
    var flush = function () {
      if (!run) { return; }
      var node = document.createTextNode(run);
      if (runBold) {
        var strong = document.createElement('b');
        strong.appendChild(node);
        node = strong;
      }
      box.appendChild(node);
      run = '';
    };
    for (var i = 0; i < t.length; i++) {
      var c = t.charAt(i);
      if (c === NL) { flush(); box.appendChild(document.createElement('br')); continue; }
      if (!!bm[i] !== runBold) { flush(); runBold = !!bm[i]; }
      run = run + c;
    }
    flush();
    if (t.charAt(t.length - 1) === NL) { box.appendChild(document.createElement('br')); }
    box.classList.toggle('cbfc-empty', !t);
  }

  function onMsgInput() {
    if (!session) { return; }
    var m = readEditor();
    var max = maxLen();
    if (m.t.length < max) { session.cut = false; }
    if (m.t.length > max) {
      /* Over the limit of the shop's message field: cut, say so, and put the cursor at the end. */
      session.cut = true;
      m.t = m.t.slice(0, max);
      m.b = m.b.slice(0, max);
      writeEditor(m.t, m.b);
      var r = document.createRange();
      r.selectNodeContents(ui.msg);
      r.collapse(false);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
    session.msg = m.t;
    session.bm = m.b;
    ui.msg.classList.toggle('cbfc-empty', !m.t);
    updateCount();
    ui.typing();
    draw();
  }

  /* Bold on or off for the selected words; with nothing selected, for the whole message. */
  function toggleBold() {
    if (!session) { return; }
    var sel = window.getSelection();
    var inside = sel.rangeCount && ui.msg.contains(sel.anchorNode) && ui.msg.contains(sel.focusNode);
    if (inside && !sel.isCollapsed) {
      /* Words are selected. While the whole message is bold, only they stay bold; after that the
         button turns bold on or off for the selected words. */
      if (session.boldAll) {
        session.boldAll = false;
        ui.msg.classList.remove('cbfc-allbold');
      }
      try { document.execCommand('styleWithCSS', false, false); } catch (err) { inside = true; }
      document.execCommand('bold', false, null);
    } else {
      /* Nothing selected: the whole message bold, or none of it. */
      session.boldAll = !session.boldAll;
      session.bm = zeros(session.msg.length);
      var focused = document.activeElement === ui.msg;
      writeEditor(session.msg, session.bm);
      if (focused) {
        var r = document.createRange();
        r.selectNodeContents(ui.msg);
        r.collapse(false);
        sel.removeAllRanges();
        sel.addRange(r);
      }
    }
    syncOpts();
    onMsgInput();
  }

  function maxLen() {
    return CARD_MAX;
  }

  function updateCount() {
    var max = maxLen();
    var cut = !!(session && session.cut);
    ui.count.textContent = cut ? T.cut.split('{n}').join(String(max)) : String(max - (session ? session.msg.length : 0)) + T.left;
    ui.count.classList.toggle('cbfc-cut', cut);
  }

  function loadImage(file, done, fail) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      done({ el: img, w: img.naturalWidth, h: img.naturalHeight, url: url });
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      fail();
    };
    img.src = url;
  }

  function open(input, file, img, st, look) {
    session = {
      input: input,
      file: file,
      img: img,
      touched: !!st,
      align: look ? look.align : 'left',
      /* The whole message is bold unless the customer changes it, as on the printed samples. */
      boldAll: look ? !!look.boldAll : true,
      /* A photo wider than tall gets the landscape card. */
      land: look ? !!look.land : img.w > img.h,
      /* The shop's field is one line: when it still holds the same words, keep the card's own text
         with its line breaks. */
      msg: (look && sameText(shopText(look.msg), readShopMessage())) ? look.msg : readShopMessage(),
      st: st ? copySt(st) : { z: 1, ox: 0, oy: 0, q: 0, a: 0 }
    };
    setLayout(session.land);
    ui.modal.classList.toggle('cbfc-land', session.land);
    /* Bold words are kept only while the words themselves are the ones the card was made with. */
    session.bm = (look && look.bm && session.msg === look.msg) ? look.bm.slice() : zeros(session.msg.length);
    writeEditor(session.msg, session.bm);
    updateCount();
    ui.zoom.value = String(zoomToSlider(session.st.z));
    ui.rot.value = String(session.st.a);
    ui.ok.disabled = false;
    ui.ok.textContent = T.ok;
    ui.ok2.disabled = false;
    ui.ok2.textContent = T.ok;
    document.body.appendChild(ui.modal);
    ui.modal.classList.add('cbfc-open');
    session.prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    syncOpts();
    /* The three-step screen, on phones and computers alike. */
    session.wiz = true;
    ui.modal.classList.toggle('cbfc-wiz', session.wiz);
    ui.go(1);
    ui.fit();
    draw();
    ui.ok.focus({ preventScroll: true });
  }

  function close() {
    ui.modal.classList.remove('cbfc-open');
    ui.modal.classList.remove('cbfc-typing');
    ui.modal.classList.remove('cbfc-view');
    ui.modal.classList.remove('cbfc-boxon');
    ui.modal.style.top = '';
    ui.modal.style.height = '';
    ui.modal.style.bottom = '';
    if (session) { document.documentElement.style.overflow = session.prevOverflow || ''; }
    session = null;
    pointers = {};
    pinch = null;
  }

  function cancelEdit() {
    if (!session) { return; }
    var input = session.input;
    var hadUpload = !!input.cbfcDone;
    close();
    if (!hadUpload) { input.value = ''; }
  }

  function continueWithoutPhoto() {
    if (!session) { return; }
    var input = session.input;
    close();
    input.value = '';
    input.cbfcDone = null;
    var wrapper = input.closest('.product_option_wrapper');
    if (!wrapper) { return; }
    var remove = wrapper.querySelector('.uploaded-image-remove');
    if (remove) { remove.click(); }
    setTimeout(function () {
      var none = wrapper.querySelector('label.product_option_no_image input');
      if (!none) { return; }
      if (!none.checked) { none.click(); }
      setTimeout(function () {
        if (!none.checked) {
          none.checked = true;
          none.dispatchEvent(new Event('change', { bubbles: true }));
        }
        refreshAfterRows();
      }, 150);
    }, remove ? 350 : 0);
  }

  function confirmEdit() {
    if (!session) { return; }
    var s = session;
    /* Cut the empty ends of the message, and the same characters from the bold marks. */
    var trimmed = s.msg.trim();
    var lead = s.msg.indexOf(trimmed);
    s.bm = (s.bm || []).slice(lead, lead + trimmed.length);
    s.msg = trimmed;
    ui.ok.disabled = true;
    ui.ok.textContent = T.busy;
    ui.ok2.disabled = true;
    ui.ok2.textContent = T.busy;
    exportJpg(s, function (file) {
      s.input.cbfcDone = { original: s.file, img: s.img, st: copySt(s.st), msg: s.msg, bm: s.bm, align: s.align, boldAll: s.boldAll, land: s.land, file: file };
      close();
      writeShopMessage(s.msg);
      passToShop(s.input, file);
      showAfterRow(s.input);
    });
  }

  function passToShop(input, file) {
    var dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    whenUploaderReady(function () {
      input.cbfcPass = true;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  function whenUploaderReady(cb) {
    var tries = 0;
    (function wait() {
      if (typeof window.ajaxFileUpload === 'function' || tries > 80) {
        setTimeout(cb, 60);
        return;
      }
      tries = tries + 1;
      setTimeout(wait, 100);
    })();
  }

  /* ===== Photo geometry: the photo window lives in millimetres, [0, WIN.w] x [0, WIN.h]; the photo is
     placed by zoom and by the offset of its centre from the window centre, also in millimetres. ===== */
  function angle() {
    return (session.st.q * 90 + session.st.a) * Math.PI / 180;
  }

  function boxAlongPhoto() {
    var c = Math.abs(Math.cos(angle()));
    var s = Math.abs(Math.sin(angle()));
    return { w: WIN.w * c + WIN.h * s, h: WIN.w * s + WIN.h * c };
  }

  /* Millimetres per photo pixel at zoom 1: the rotated photo just covers the window. */
  function coverScale() {
    var b = boxAlongPhoto();
    return Math.max(b.w / session.img.w, b.h / session.img.h);
  }

  /* True when all 4 corners of the window lie on the photo. */
  function windowCovered() {
    var st = session.st;
    var s = coverScale() * st.z;
    var hw = session.img.w * s / 2 + 0.02;
    var hh = session.img.h * s / 2 + 0.02;
    var co = Math.cos(angle());
    var si = Math.sin(angle());
    var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (var i = 0; i < 4; i++) {
      var x = corners[i][0] * WIN.w / 2 - st.ox;
      var y = corners[i][1] * WIN.h / 2 - st.oy;
      if (Math.abs(x * co + y * si) > hw || Math.abs(y * co - x * si) > hh) { return false; }
    }
    return true;
  }

  function clamp() {
    var st = session.st;
    var img = session.img;
    st.z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, st.z));
    var s = coverScale() * st.z;
    var b = boxAlongPhoto();
    var mu = Math.abs(img.w * s - b.w) / 2;
    var mv = Math.abs(img.h * s - b.h) / 2;
    var co = Math.cos(angle());
    var si = Math.sin(angle());
    var u = st.ox * co + st.oy * si;
    var v = st.oy * co - st.ox * si;
    u = Math.min(mu, Math.max(-mu, u));
    v = Math.min(mv, Math.max(-mv, v));
    st.ox = u * co - v * si;
    st.oy = u * si + v * co;
  }

  function setZoom(z) {
    session.st.z = z;
    clamp();
    ui.zoom.value = String(zoomToSlider(session.st.z));
    draw();
  }

  function zoomToSlider(z) {
    return Math.round(Math.log(z / ZOOM_MIN) / Math.log(ZOOM_MAX / ZOOM_MIN) * SLIDER_STEPS);
  }

  function sliderToZoom(v) {
    return ZOOM_MIN * Math.pow(ZOOM_MAX / ZOOM_MIN, v / SLIDER_STEPS);
  }

  /* Draws the photo; left/top = card origin in canvas pixels, k = pixels per mm. */
  function drawPhoto(ctx, left, top, k, src) {
    var st = session.st;
    var img = session.img;
    var s = coverScale() * st.z;
    var w = img.w * s;
    var h = img.h * s;
    ctx.save();
    ctx.translate(left + (WIN.x + WIN.w / 2 + st.ox) * k, top + (WIN.y + WIN.h / 2 + st.oy) * k);
    ctx.scale(k, k);
    ctx.rotate(angle());
    ctx.drawImage(src || img.el, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  /* Step-by-step shrinking for the print file (same as the medalion script): smooth in every browser
     and never above 16 million pixels per step, the largest canvas an iPhone allows. */
  function shrinkFor(scale) {
    var img = session.img;
    var src = img.el;
    var w = img.w;
    var h = img.h;
    var tw = Math.max(1, Math.round(img.w * scale));
    var th = Math.max(1, Math.round(img.h * scale));
    while (w > tw * 2) {
      var nw = Math.max(tw, Math.round(w / 2));
      var nh = Math.max(th, Math.round(h / 2));
      var fit = Math.sqrt(16000000 / (nw * nh));
      if (fit < 1) {
        nw = Math.max(tw, Math.floor(nw * fit));
        nh = Math.max(th, Math.floor(nh * fit));
      }
      var c = document.createElement('canvas');
      c.width = nw;
      c.height = nh;
      var cc = c.getContext('2d');
      cc.imageSmoothingEnabled = true;
      cc.imageSmoothingQuality = 'high';
      cc.drawImage(src, 0, 0, nw, nh);
      if (src !== img.el) { src.width = 0; }
      src = c;
      w = nw;
      h = nh;
    }
    return src;
  }

  /* ===== Message and logo, drawn in card millimetres (the context is already scaled) ===== */
  function fontFor(size, bold) {
    return 'italic ' + (bold ? '700 ' : '400 ') + size.toFixed(2) + 'px ' + FONT;
  }

  /* Biggest size at which the message fits the message box. Paragraphs follow the customer's line
     breaks; with more than one paragraph the last one (the signature) is bold, like the samples. */
  /* Widths are measured once at REF size and scaled: text width grows in step with the font size. */
  var REF = 10;
  function refWidth(ctx, s, bold) {
    ctx.font = fontFor(REF, bold);
    return ctx.measureText(s).width;
  }

  /* Characters {c, b} joined into runs of the same weight: {segs: [{t, b, w}], w}. */
  function toPiece(ctx, chars) {
    var segs = [];
    var w = 0;
    for (var i = 0; i < chars.length; i++) {
      var last = segs[segs.length - 1];
      if (last && last.b === chars[i].b) { last.t = last.t + chars[i].c; } else { segs.push({ t: chars[i].c, b: chars[i].b, w: 0 }); }
    }
    for (var j = 0; j < segs.length; j++) {
      segs[j].w = refWidth(ctx, segs[j].t, segs[j].b);
      w = w + segs[j].w;
    }
    return { segs: segs, w: w, chars: chars };
  }

  /* The message as paragraphs of words; bm marks the bold characters (same length as text). */
  function messageWords(ctx, text, bm) {
    var paras = [[]];
    var chars = null;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (c === NL) { chars = null; paras.push([]); continue; }
      if (c === ' ') { chars = null; continue; }
      if (!chars) { chars = []; paras[paras.length - 1].push(chars); }
      chars.push({ c: c, b: !!bm[i] });
    }
    while (paras.length > 1 && !paras[paras.length - 1].length) { paras.pop(); }
    while (paras.length > 1 && !paras[0].length) { paras.shift(); }
    for (var p = 0; p < paras.length; p++) {
      for (var w = 0; w < paras[p].length; w++) { paras[p][w] = toPiece(ctx, paras[p][w]); }
    }
    return paras;
  }

  /* A word wider than a line (no spaces) is cut into pieces that fit, so it never runs off the card. */
  function splitWord(ctx, word, max) {
    if (word.w <= max) { return [word]; }
    var out = [];
    var cur = [];
    for (var i = 0; i < word.chars.length; i++) {
      if (cur.length && toPiece(ctx, cur.concat([word.chars[i]])).w > max) {
        out.push(toPiece(ctx, cur));
        cur = [];
      }
      cur.push(word.chars[i]);
    }
    if (cur.length) { out.push(toPiece(ctx, cur)); }
    return out;
  }

  /* Where line number index may sit, in mm. Lines above the logo use the whole width under the
     photo; lines level with the logo stop before it. Centred text is centred on the card. */
  function lineBox(rows, size) {
    /* Every row stops before the logo: the logo is centred on the height of the text block
       (flow), so it can be level with any row. Centred text is centred on the card. */
    if (session.align === 'center') {
      var mid = MSG.x + MSG.full / 2;
      var half = MSG.x + MSG.w - mid;
      return { x: mid - half, w: half * 2 };
    }
    return { x: MSG.x, w: MSG.w };
  }

  /* The bold marks that count: the whole message while "all bold" is on, else the marked words. */
  function boldMarks() {
    var n = (session.msg || '').length;
    if (!session.boldAll) { return session.bm || zeros(n); }
    var a = [];
    for (var i = 0; i < n; i++) { a.push(1); }
    return a;
  }

  /* Fits the text area to the message and gives the rest to the photo. The text gets the size it
     would have in the tallest text area; then the area is made as low as that size allows (not
     lower than the layout's min), and the photo is extended down to it. Returns {lay}: the lines to
     draw, or null for an empty message. Cached: it runs on every redraw. */
  var flowCache = { key: null, h: 0, lay: null };
  var flowCtx = null;
  function flow() {
    var L = session.land ? LAYOUTS.l : LAYOUTS.p;
    var text = session.msg || '';
    var bm = boldMarks();
    var key = [session.land, session.align, text, bm.join('')].join('|');
    var bottom = L.msg[1] + L.msg[3];
    var setH = function (v) { MSG.h = v; MSG.y = bottom - v; };
    if (flowCache.key !== key) {
      var h = L.min;
      var lay = null;
      if (text.trim()) {
        if (!flowCtx) { flowCtx = document.createElement('canvas').getContext('2d'); }
        setH(L.msg[3]);
        var best = layoutText(flowCtx, text, bm).size;
        for (; h < L.msg[3]; h = h + 0.5) {
          setH(h);
          lay = layoutText(flowCtx, text, bm);
          if (lay.size > best - 0.05) { break; }
        }
        if (h >= L.msg[3]) {
          h = L.msg[3];
          setH(h);
          lay = layoutText(flowCtx, text, bm);
        }
      }
      flowCache = { key: key, h: h, lay: lay };
    }
    setH(flowCache.h);
    /* The photo ends the same distance above the text as in the layout. */
    var winH = MSG.y - (L.msg[1] - L.win[1] - L.win[3]) - L.win[1];
    var moved = Math.abs(WIN.h - winH) > 0.01;
    WIN.h = winH;
    if (moved && session.img && session.st) { clamp(); }
    /* The logo's middle is level with the middle of the text block: from the top of the capitals
       of the first row (0.73 of the size above its baseline) to the baseline of the last row. It
       stays clear of the photo and of the card's bottom edge. With no message it keeps its place
       from the layout. */
    LOGO.y = L.logo[1];
    var lay2 = flowCache.lay;
    if (lay2 && lay2.lines.length) {
      var step2 = lay2.size * lineHeight(lay2.size);
      var first = MSG.y + lay2.size + lay2.lines[0].u * step2;
      var last = MSG.y + lay2.size + lay2.lines[lay2.lines.length - 1].u * step2;
      var mid = (first - 0.73 * lay2.size + last) / 2;
      var want = mid - LOGO.s / 2;
      var minY = WIN.y + WIN.h + 1;
      /* One large row: the logo would touch the photo. It stops 1 mm under the photo and the text
         moves down by what is missing, so the two middles still meet. */
      if (want < minY) {
        MSG.y = MSG.y + (minY - want);
        want = minY;
      }
      LOGO.y = Math.min(CARD.h - 4.3 - LOGO.s, want);
    }
    return flowCache;
  }

  /* Card layout for the photo's orientation: true = landscape. Changes the layout values in place,
     so everything that draws or exports follows. */
  function setLayout(land) {
    var L = land ? LAYOUTS.l : LAYOUTS.p;
    CARD.w = L.card[0]; CARD.h = L.card[1];
    WIN.x = L.win[0]; WIN.y = L.win[1]; WIN.w = L.win[2]; WIN.h = L.win[3];
    MSG.x = L.msg[0]; MSG.y = L.msg[1]; MSG.w = L.msg[2]; MSG.h = L.msg[3]; MSG.full = L.msg[4];
    LOGO.x = L.logo[0]; LOGO.y = L.logo[1]; LOGO.s = L.logo[2];
  }

  /* Row spacing as a multiple of the text size. Large text is set tight, 1.0, as in the print
     layout (7.76 mm text on 7.77 mm rows); small text needs air to stay readable, up to 1.3. */
  function lineHeight(size) {
    return 1.3 - 0.3 * Math.min(1, Math.max(0, (size - 4.5) / 2.5));
  }

  /* Biggest size, from the layout's max down, at which the whole message fits the message area: the text
     shrinks as the customer writes more. Paragraphs follow the customer's line breaks. */
  function layoutText(ctx, text, bm) {
    var paras = messageWords(ctx, text, bm);
    var space = refWidth(ctx, ' ', false);
    var size = (session.land ? LAYOUTS.l : LAYOUTS.p).max;
    var lines = [];
    /* rows = height used so far, in text rows; an empty row (space between paragraphs) is half a row. */
    var rows = 0;
    var push = function (line) {
      line.u = rows;
      rows = rows + (line.segs.length ? 1 : 0.5);
      lines.push(line);
    };
    for (; size > 0.95; size = size - 0.1) {
      var k = size / REF;
      var narrow = lineBox(1000, size).w / k;
      lines = [];
      rows = 0;
      for (var p = 0; p < paras.length; p++) {
        var line = { segs: [], w: 0 };
        for (var w = 0; w < paras[p].length; w++) {
          var pieces = splitWord(ctx, paras[p][w], narrow);
          for (var q = 0; q < pieces.length; q++) {
            var gap = line.segs.length ? space : 0;
            if (line.segs.length && (line.w + gap + pieces[q].w) * k > lineBox(rows, size).w) {
              push(line);
              line = { segs: [], w: 0 };
              gap = 0;
            }
            var x = line.w + gap;
            for (var s = 0; s < pieces[q].segs.length; s++) {
              line.segs.push({ t: pieces[q].segs[s].t, b: pieces[q].segs[s].b, x: x });
              x = x + pieces[q].segs[s].w;
            }
            line.w = x;
          }
        }
        push(line);
      }
      /* The last row's baseline must stay inside the text area. */
      if (size + (rows - 1) * size * lineHeight(size) <= MSG.h) { break; }
    }
    return { size: Math.max(size, 1), lines: lines };
  }

  function drawMessage(ctx, text, placeholder) {
    var align = session.align || 'left';
    ctx.textBaseline = 'alphabetic';
    if (!text.trim()) {
      if (!placeholder) { return; }
      /* The invitation to write: solid navy, bold, in the middle of the free part of the text
         area (left of the logo), so it reads as a button and not as faint printed text. */
      var ph = Math.min(5.2, MSG.h * 0.55);
      ctx.textAlign = 'center';
      ctx.fillStyle = NAVY;
      ctx.font = fontFor(ph, true);
      ctx.fillText(session.wiz ? T.tapHere : T.msgEmpty, MSG.x + MSG.w / 2, MSG.y + MSG.h / 2 + ph * 0.35);
      return;
    }
    var lay = flow().lay;
    var k = lay.size / REF;
    ctx.textAlign = 'left';
    ctx.fillStyle = NAVY;
    for (var i = 0; i < lay.lines.length; i++) {
      var box = lineBox(lay.lines[i].u, lay.size);
      var y = MSG.y + lay.size + lay.lines[i].u * lay.size * lineHeight(lay.size);
      var lw = lay.lines[i].w * k;
      var x0 = align === 'center' ? box.x + (box.w - lw) / 2 : (align === 'right' ? box.x + box.w - lw : box.x);
      for (var s = 0; s < lay.lines[i].segs.length; s++) {
        ctx.font = fontFor(lay.size, lay.lines[i].segs[s].b);
        ctx.fillText(lay.lines[i].segs[s].t, x0 + lay.lines[i].segs[s].x * k, y);
      }
    }
  }

  /* The Chic Bijoux symbol, the vector from CB LOGO.ai. */
  var LOGO_PATH = null;
  function drawLogo(ctx) {
    if (!LOGO_PATH) { LOGO_PATH = new Path2D(LOGO.d); }
    var k = LOGO.s / LOGO.w;
    ctx.save();
    ctx.translate(LOGO.x, LOGO.y);
    ctx.scale(k, k);
    ctx.fillStyle = LOGO.color;
    ctx.fill(LOGO_PATH);
    ctx.restore();
  }

  /* The whole card at k pixels per mm, from (left, top). fade = photo outside the window, shown only
     while framing. */
  function drawCard(ctx, left, top, k, opts) {
    flow();
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(left, top, CARD.w * k, CARD.h * k);
    if (opts.fade) {
      ctx.globalAlpha = 0.12;
      drawPhoto(ctx, left, top, k);
      ctx.globalAlpha = 1;
    }
    ctx.beginPath();
    ctx.rect(left + WIN.x * k, top + WIN.y * k, WIN.w * k, WIN.h * k);
    ctx.clip();
    ctx.fillRect(left + WIN.x * k, top + WIN.y * k, WIN.w * k, WIN.h * k);
    drawPhoto(ctx, left, top, k, opts.src);
    ctx.restore();
    ctx.save();
    ctx.translate(left, top);
    ctx.scale(k, k);
    /* On screen only: a dashed frame shows where the message goes. While the message is empty the
       frame is filled with the brand yellow and drawn heavier, so it cannot be missed; while the
       message is being written it stays as a thin outline. */
    var empty = !(session.msg || '').trim();
    if (opts.placeholder && session.wiz && (session.step === 2 || empty)) {
      if (empty) {
        ctx.fillStyle = 'rgba(255,191,62,.28)';
        ctx.fillRect(MSG.x - 1.5, MSG.y - 1.5, MSG.full + 3, MSG.h + 3);
      }
      ctx.setLineDash(empty ? [2.4, 1.4] : [1.6, 1.2]);
      ctx.lineWidth = empty ? 0.6 : 0.3;
      ctx.strokeStyle = empty ? NAVY : 'rgba(2,40,73,.5)';
      ctx.strokeRect(MSG.x - 1.5, MSG.y - 1.5, MSG.full + 3, MSG.h + 3);
      ctx.setLineDash([]);
    }
    drawMessage(ctx, session.msg || '', opts.placeholder);
    drawLogo(ctx);
    ctx.restore();
  }

  function sizeCanvas(c) {
    var r = c.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    var w = Math.max(1, Math.round(r.width * dpr));
    var h = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    return { w: r.width, h: r.height, dpr: dpr };
  }

  function stageGeometry() {
    var g = sizeCanvas(ui.stage);
    var k = 0.94 * Math.min(g.w / CARD.w, g.h / CARD.h);
    /* Phones, writing step: when the keyboard leaves too little height for the whole card, show
       its lower part (the message, the logo, the edge of the photo) across the full width, so the
       text is big enough to read. */
    if (session && session.wiz && session.step === 2 && window.innerWidth <= 640) {
      var wide = Math.min(0.96 * g.w / CARD.w, g.h / (CARD.h - MSG.y + 11));
      if (wide > k * 1.25) {
        return { g: g, k: wide, left: (g.w - CARD.w * wide) / 2, top: g.h - CARD.h * wide - 4 };
      }
    }
    return { g: g, k: k, left: (g.w - CARD.w * k) / 2, top: (g.h - CARD.h * k) / 2 };
  }

  function pill(ctx, x, y, w, h) {
    var r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw() {
    if (!session || session.hidden) { return; }
    flow();
    var sg = stageGeometry();
    var ctx = ui.stage.getContext('2d');
    ctx.setTransform(sg.g.dpr, 0, 0, sg.g.dpr, 0, 0);
    ctx.fillStyle = '#F3EEE3';
    ctx.fillRect(0, 0, sg.g.w, sg.g.h);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.18)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sg.left, sg.top, CARD.w * sg.k, CARD.h * sg.k);
    ctx.restore();
    /* The faint photo outside the frame helps while framing, but at rest it looks as if it will be
       printed: it shows only while the photo is being dragged. */
    drawCard(ctx, sg.left, sg.top, sg.k, { fade: Object.keys(pointers).length > 0, placeholder: true });

    if (!session.touched && (!session.wiz || session.step === 1)) {
      ctx.font = "600 13px 'Work Sans',Arial,sans-serif";
      var tagW = ctx.measureText(T.drag).width + 28;
      var tagY = sg.top + (WIN.y + WIN.h) * sg.k - 40;
      ctx.fillStyle = 'rgba(2,40,73,.9)';
      pill(ctx, (sg.g.w - tagW) / 2, tagY, tagW, 28);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(T.drag, sg.g.w / 2, tagY + 14.5);
    }

    var effectiveDpi = 25.4 / (coverScale() * session.st.z);
    ui.warn.hidden = effectiveDpi >= MIN_DPI;
    ui.hint.hidden = windowCovered();

    /* The strip for phones: the whole card, small. */
    if (ui.mini.offsetWidth) {
      var mg = sizeCanvas(ui.mini);
      var mk = mg.w / CARD.w;
      var mc = ui.mini.getContext('2d');
      mc.setTransform(mg.dpr, 0, 0, mg.dpr, 0, 0);
      mc.fillStyle = '#ffffff';
      mc.fillRect(0, 0, mg.w, mg.h);
      drawCard(mc, 0, 0, mk, { placeholder: true });
    }
  }

  function onDown(e) {
    if (!session) { return; }
    if (!session.touched) {
      session.touched = true;
      draw();
    }
    ui.stage.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pointers);
    tap = ids.length === 1 ? { x: e.clientX, y: e.clientY, t: Date.now() } : null;
    if (ids.length === 2) {
      var a = pointers[ids[0]];
      var b = pointers[ids[1]];
      pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), z: session.st.z, ang: Math.atan2(b.y - a.y, b.x - a.x), a: session.st.a, turning: false, off: 0 };
    }
  }

  function onMove(e) {
    if (!session || !pointers[e.pointerId]) { return; }
    var p = pointers[e.pointerId];
    var ids = Object.keys(pointers);
    if (ids.length === 1) {
      var k = stageGeometry().k;
      session.st.ox += (e.clientX - p.x) / k;
      session.st.oy += (e.clientY - p.y) / k;
      p.x = e.clientX;
      p.y = e.clientY;
      clamp();
      draw();
      return;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    if (ids.length === 2 && pinch) {
      var a = pointers[ids[0]];
      var b = pointers[ids[1]];
      var dist = Math.hypot(a.x - b.x, a.y - b.y);
      /* Two fingers also turn the photo. The turn starts only after 10 degrees, so a plain zoom
         does not tilt it, and it catches on the straight positions (every 90 degrees). */
      var d = (Math.atan2(b.y - a.y, b.x - a.x) - pinch.ang) * 180 / Math.PI;
      d = d - 360 * Math.round(d / 360);
      if (!pinch.turning && Math.abs(d) > 10) {
        pinch.turning = true;
        pinch.off = d > 0 ? 10 : -10;
      }
      if (pinch.turning) {
        var total = session.st.q * 90 + pinch.a + d - pinch.off;
        var straight = Math.round(total / 90) * 90;
        if (Math.abs(total - straight) < 4) { total = straight; }
        session.st.a = total - session.st.q * 90;
        ui.rot.value = String(session.st.a);
      }
      if (pinch.dist > 0) { setZoom(pinch.z * dist / pinch.dist); }
    }
  }

  var tap = null;
  var wasTap = false;
  var lastTap = 0;
  function onUp(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) { pinch = null; }
    if (session) { draw(); }
    /* Two quick touches without moving: put the photo back as it was at the start. */
    var isTap = !!tap && e.type === 'pointerup' && Date.now() - tap.t < 300 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8;
    tap = null;
    wasTap = isTap;
    if (!isTap || !session) { return; }
    if (Date.now() - lastTap < 400) {
      lastTap = 0;
      session.st = { z: 1, ox: 0, oy: 0, q: 0, a: 0 };
      ui.zoom.value = String(zoomToSlider(1));
      ui.rot.value = '0';
      draw();
      return;
    }
    lastTap = Date.now();
  }

  /* Print file: the whole card with bleed at DPI, JPG, with the DPI written in the file so it opens at
     real size (104 x 154 mm). */
  function exportJpg(s, done) {
    fontsReady.then(function () {
      flow();
      var k = DPI / 25.4;
      var W = Math.round(CARD.w * k);
      var H = Math.round(CARD.h * k);
      var c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      var ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      var small = shrinkFor(coverScale() * s.st.z * k);
      drawCard(ctx, 0, 0, k, { src: small });
      if (small !== s.img.el) { small.width = 0; }
      c.toBlob(function (blob) {
        blob.arrayBuffer().then(function (buf) {
          var bytes = jpegDpi(buf, DPI);
          c.width = 0;
          var name = 'felicitare-' + CFG.sku + '-' + CFG.productId + '-' + slotName(s.input) + '-' + CARD.w + 'x' + CARD.h + 'mm-' + DPI + 'dpi.jpg';
          done(new File([bytes], name, { type: 'image/jpeg' }));
        });
      }, 'image/jpeg', 0.92);
    });
  }

  function slotName(input) {
    var all = document.querySelectorAll(FILE_SELECTOR);
    for (var i = 0; i < all.length; i++) {
      if (all[i] === input) { return 'poza' + (i + 1); }
    }
    return 'poza';
  }

  /* The browser writes a JFIF header with density 1:1 and no unit; set it to dots per inch. */
  function jpegDpi(buf, dpi) {
    var b = new Uint8Array(buf);
    if (b[2] === 0xFF && b[3] === 0xE0 && b[6] === 74 && b[7] === 70 && b[8] === 73 && b[9] === 70) {
      b[13] = 1;
      b[14] = dpi >> 8;
      b[15] = dpi & 255;
      b[16] = dpi >> 8;
      b[17] = dpi & 255;
    }
    return b;
  }

  function showAfterRow(input) {
    var wrapper = input.closest('.product_option_wrapper');
    if (!wrapper) { return; }
    var row = wrapper.querySelector('.cbfc-after');
    if (!row) {
      row = el('div', 'cbfc-after');
      var again = el('a', 'cbfc-again', T.again);
      again.href = '#';
      again.addEventListener('click', function (e) {
        e.preventDefault();
        var done = input.cbfcDone;
        if (done) { open(input, done.original, done.img, done.st, done); }
      });
      row.appendChild(again);
      wrapper.appendChild(row);
    }
    row.hidden = false;
  }

  /* True while the shop holds an uploaded photo for this input. */
  function hasShopImage(input) {
    var wrapper = input.closest('.product_option_wrapper');
    var hidden = wrapper ? wrapper.querySelector('input.product_option_image[type="hidden"]') : null;
    return !!(hidden && hidden.value);
  }

  /* Only the link is hidden when the shop has no photo: the stored card is kept, because the shop
     also sends this event in the moment before a fresh upload lands. resync checks hasShopImage. */
  function refreshAfterRows() {
    var rows = document.querySelectorAll('.cbfc-after');
    for (var i = 0; i < rows.length; i++) {
      var wrapper = rows[i].closest('.product_option_wrapper');
      var input = wrapper ? wrapper.querySelector(FILE_SELECTOR) : null;
      rows[i].hidden = !(input && hasShopImage(input));
    }
  }
})();
