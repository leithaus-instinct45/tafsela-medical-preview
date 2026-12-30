/* Tafsela Medical — coded storefront
   Hash router, name preview, cart, checkout, InstaPay deposit upload, order lookup, team quote.
   No prices are charged here; orders are recorded in Tafsela's Google Sheet through the Apps Script web app. */
(function () {
  "use strict";
  var C = window.TM_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return Number(n).toLocaleString("en-US") + " ج.م"; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };

  /* ---------------- data ---------------- */
  var THREADS = [
    { label: "أخضر", hex: "#316D5C" }, { label: "كحلي", hex: "#26364F" }, { label: "وردي", hex: "#B4675A" },
    { label: "أسود", hex: "#191919" }, { label: "كريمي", hex: "#FFFAE3" }, { label: "نعناعي", hex: "#BFE0D6" }
  ];
  var MOTIFS = [
    { key: "daisy", label: "ياسمين", img: "img/m/daisy.png" }, { key: "tulip", label: "توليب", img: "img/m/tulip.png" },
    { key: "lavender", label: "لافندر", img: "img/m/lavender.png" }, { key: "tooth", label: "سنة", img: "img/m/tooth.png" },
    { key: "mortar", label: "هاون", img: "img/m/mortar.png" }, { key: "micro", label: "ميكروسكوب", img: "img/m/micro.png" },
    { key: "flask", label: "دورق", img: "img/m/flask.png" }, { key: "coffee", label: "قهوة", img: "img/m/coffee.png" },
    { key: "moon", label: "هلال", img: "img/m/moon.png" }, { key: "cat", label: "قطة", img: "img/m/cat.png" },
    { key: "books", label: "كتب", img: "img/m/books.png" }
  ];
  var SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];

  var COLORS = { white: ["أبيض", "#ffffff"], sage: ["أخضر تفصيلة", "#316D5C"], navy: ["كحلي", "#26364F"],
    black: ["أسود", "#2A2B2C"], sky: ["سماوي", "#9DB4C0"] };
  var PRODUCTS = [
    { id: "coat-f", file: "coat_f", slug: "coat-f", cat: "balto", name: "بالطو طويل، قَصّة بناتي", price: 520,
      desc: "بالطو بقفل، قماش مريح للشيفت الطويل، والاسم مطرّز على الصدر.",
      keys: ["white"], x: 61.2, ny: 27.4, my: 33.5, mw: 6.8, worn: "img/lab.jpg", wornAlt: "بالطو ملبوس" },
    { id: "coat-m", file: "coat_m", slug: "coat-m", cat: "balto", name: "بالطو طويل، قَصّة رجالي", price: 520,
      desc: "بالطو بقفل وجيوب، قصّة واسعة ومريحة، والاسم مطرّز على الصدر.",
      keys: ["white"], x: 62.2, ny: 27.4, my: 34.5, mw: 7.5, worn: "img/omar_h.jpg", wornAlt: "بالطو ملبوس" },
    { id: "scrub-f", file: "scrub_f", slug: "scrub-f", cat: "scrub", name: "سكراب تونيك، كم طويل", price: 600,
      desc: "سكراب كم طويل بقماش خفيف، بيستحمل الغسيل، والاسم مطرّز على الصدر.",
      keys: ["sage", "navy", "black", "sky"], x: 64, ny: 29.8, my: 37.5, mw: 7.8, worn: "img/scrubw.jpg", wornAlt: "سكراب ملبوس" },
    { id: "scrub-m", file: "scrub_m", slug: "scrub-m", cat: "scrub", name: "سكراب كلاسيك، نص كم", price: 600,
      desc: "سكراب نص كم لنص السنة، نفس الخامة ونفس الاسم المطرّز.",
      keys: ["sage", "navy", "black", "sky"], x: 65.8, ny: 32.5, my: 41.5, mw: 9.5, worn: "img/omar.jpg", wornAlt: "سكراب ملبوس" }
  ];
  PRODUCTS.forEach(function (p) {
    p.colors = p.keys.map(function (k) {
      return { key: k, label: COLORS[k][0], hex: COLORS[k][1], img: "img/" + p.file + "_" + k + ".jpg" };
    });
  });
  var BOXES = [
    { id: "box-700", name: "البوكس الأساسي", price: 700, items: ["بالطو أو سكراب بالاسم", "كارت بكلامك إنت", "تغليف هدية"] },
    { id: "box-1100", name: "البوكس الكامل", price: 1100, items: ["بالطو أو سكراب بالاسم", "مج ووتر", "ستيكرز", "كارت بكلامك إنت"] },
    { id: "box-1800", name: "بوكس أول يوم", price: 1800, items: ["بالطو أو سكراب بالاسم", "مج ووتر + ستيكرز", "سماعة أذن للشيفت", "كارت بكلامك إنت", "تغليف فاخر"] }
  ];
  var GOVS = ["القاهرة","الجيزة","الإسكندرية","الدقهلية","الشرقية","المنوفية","القليوبية","البحيرة","الغربية","بورسعيد","دمياط","الإسماعيلية","السويس","كفر الشيخ","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح","شمال سيناء","جنوب سيناء"];

  var STEPS = [
    { img: "img/machine.jpg", pos: "50% 70%", t: "بنطرّز على ماكينة", d: "التطريز بيتعمل على ماكينة بخيط، مش طبعة. الغرزة بتدخل القماش وبتفضل معاه." },
    { img: "img/proof.jpg", pos: "50% 50%", t: "بنبعتلك الحروف الأول", d: "صورة الاسم حرف حرف على واتساب، ومش بنبدأ التطريز غير لما توافق." },
    { img: "img/macro.jpg", pos: "50% 50%", t: "التطريز عن قرب", d: "بتشوف الغرزة على الطبيعة قبل الشحن، ولو فيها أي حاجة بنعدّلها." }
  ];
  var POCKET = [
    { id: "coat-f", color: "white", thread: "#316D5C", motif: "daisy", name: "د. ياسمين عادل" },
    { id: "scrub-m", color: "navy", thread: "#FFFAE3", motif: "coffee", name: "د. عمر خالد" },
    { id: "coat-m", color: "white", thread: "#26364F", motif: "tooth", name: "د. أحمد سامي" }
  ];
  var FAQ = [
    { q: "الاسم بيطلع إزاي بالظبط؟", a: "بنطرّزه بالخيط على الماكينة. إنت بتختار لون الخيط، وبنبعتلك صورة الحروف قبل ما نبدأ التطريز." },
    { q: "بيوصل امتى؟", a: "٥ لـ ٧ أيام من موافقتك على صورة الاسم." },
    { q: "أقدر أعدّل الاسم بعد الطلب؟", a: "أيوه قبل ما توافق على صورة الاسم. بعد التطريز مفيش تعديل." },
    { q: "بتوصلوا لكل المحافظات؟", a: "أيوه لكل محافظات مصر. الشحن ٦٠ ج.م وبيتحسب مع الطلب." }
  ];

  /* ---------------- state ---------------- */
  var S = {
    name: "", prefix: true, thread: THREADS[0], motif: null,
    cart: load("tm_cart_v2", []),
    lastOrder: load("tm_last_order", null)
  };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function saveCart() { save("tm_cart_v2", S.cart); paintCount(); }

  function fullName(n) {
    n = (n == null ? S.name : n).trim();
    return n ? (S.prefix ? "د. " : "") + n : "";
  }
  function lineTotal(l) { return (l.price + (l.name ? C.embroidery : 0)) * l.qty; }
  function cartCount() { return S.cart.reduce(function (a, l) { return a + l.qty; }, 0); }
  function cartSubtotal() { return S.cart.reduce(function (a, l) { return a + lineTotal(l); }, 0); }
  function hasName() { return S.cart.some(function (l) { return !!l.name; }); }
  function paintCount() { var e = $("#cartCount"); if (!e) return; var n = cartCount(); e.textContent = n; e.hidden = n === 0; }

  /* ---------------- preview engine ---------------- */
  function paintPreview(root) {
    if (!root) return;
    var label = $("[data-pv-name]", root);
    if (!label) return;
    var txt = fullName(root.getAttribute("data-name-value") || S.name);
    label.textContent = txt;
    var base = parseFloat(root.getAttribute("data-name-size") || "4.2");
    var fs = base * Math.min(1, 16 / Math.max(txt.length, 16));
    label.style.setProperty("--fs", fs.toFixed(2));
    if (txt) root.classList.add("is-typing");
    var mi = $("[data-pv-motif]", root);
    if (mi) {
      if (S.motif) { mi.src = S.motif.img; mi.alt = S.motif.label; mi.hidden = false; }
      else { mi.removeAttribute("src"); mi.hidden = true; }
    }
    var tc = $("[data-pv-name]", root);
    if (tc && S.thread) tc.style.setProperty("--tc", S.thread.hex);
  }
  function previewHTML(opts) {
    opts = opts || {};
    return '<div class="tm-pv" data-pv data-name-size="' + (opts.size || 4.2) + '"' +
      (opts.nameValue != null ? ' data-name-value="' + esc(opts.nameValue) + '"' : "") + '>' +
      '<img class="tm-pv-img" data-pv-img src="' + (opts.img || "") + '" alt="' + esc(opts.alt || "") + '" />' +
      '<span class="tm-pv-name" data-pv-name aria-hidden="true"></span>' +
      '<img class="tm-pv-motif" data-pv-motif hidden alt="" style="--mx:' + (opts.mx || 61) + ';--my:' + (opts.my || 34) + ';--mw:' + (opts.mw || 7) + '" />' +
      (opts.hint ? '<span class="tm-pv-hint">' + opts.hint + '</span>' : "") +
      "</div>";
  }

  /* ---------------- backend ---------------- */
  function cid() {
    try {
      var v = localStorage.getItem("tm_cid");
      if (!v) { v = "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); localStorage.setItem("tm_cid", v); }
      return v;
    } catch (e) { return "c-anon"; }
  }
  function api(payload) {
    if (!C.api) return Promise.reject(new Error("no-backend"));
    payload.token = C.token;
    payload.origin = location.origin;
    payload.cid = cid();
    if (payload.hp == null) payload.hp = "";
    return fetch(C.api, { method: "POST", body: JSON.stringify(payload), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d || d.ok !== true) throw new Error((d && d.error) || "server"); return d; });
  }
  function waLink(text) { return "https://wa.me/" + C.wa + "?text=" + encodeURIComponent(text); }
  function orderNo() { return "TF-" + String(Date.now()).slice(-6); }

  /* ---------------- router ---------------- */
  function route() {
    var h = (location.hash || "#home").replace(/^#/, "");
    var parts = h.split("/");
    var view = parts[0] || "home";
    var arg = parts.slice(1).join("/");
    var el = $("#view");
    var html = "";
    if (view === "home") html = vHome();
    else if (view === "list") html = vList(arg);
    else if (view === "p") html = vProduct(arg);
    else if (view === "cart") html = vCart();
    else if (view === "checkout") html = vCheckout();
    else if (view === "pay") html = vPay();
    else if (view === "done") html = vDone();
    else if (view === "order") html = vLook(arg);
    else if (view === "box") html = vBox();
    else if (view === "teams") html = vTeams();
    else html = vHome();
    el.innerHTML = html;
    $$(".tm-tb a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-tab") === tabFor(view)); });
    window.scrollTo(0, 0);
    bind(view, arg);
    paintCount();
  }
  function tabFor(v) { return v === "home" ? "home" : v === "box" ? "box" : v === "order" ? "orders" : (v === "list" || v === "p" || v === "cart") ? "list" : ""; }

  /* ---------------- views: home ---------------- */
  function vHome() {
    return '' +
    '<section class="tm-hero">' +
      '<div class="tm-w tm-hero-grid">' +
        '<div class="tm-hero-media">' +
          '<div class="tm-pv tm-pv-hero" data-pv data-name-size="4.2">' +
            '<img class="tm-pv-img" id="heroImg" src="img/coat_f_white.jpg" alt="بالطو أبيض بالاسم" />' +
            '<span class="tm-pv-name" data-pv-name aria-hidden="true"></span>' +
            '<span class="tm-pv-hint">اسمك هنا</span>' +
          '</div>' +
          '<div class="tm-hero-toggle" role="group" aria-label="القَصّة">' +
            '<button type="button" class="on" data-cut="f" data-img="img/coat_f_white.jpg">بناتي</button>' +
            '<button type="button" data-cut="m" data-img="img/coat_m_white.jpg">رجالي</button>' +
          '</div>' +
        '</div>' +
        '<div class="tm-hero-form">' +
          '<h1>اكتب اسمك وشوفه على البالطو</h1>' +
          '<label class="tm-fl" for="heroName">اسمك</label>' +
          '<input id="heroName" class="tm-in" type="text" autocomplete="off" maxlength="' + C.nameMax + '" placeholder="مثلًا: مريم علي" value="' + esc(S.name) + '" />' +
          '<a class="tm-btn" href="#list">كمّل على البالطو</a>' +
          '<p class="tm-hp">بالطو بالاسم من ٦٠٠ ج.م — بنبعتلك صورة الاسم قبل ما نطرّزه</p>' +
          '<a class="tm-lk" href="#p/scrub-f">شوفه على سكراب</a>' +
        '</div>' +
      '</div>' +
    '</section>' +
    '<section class="tm-sec tm-w"><div class="tm-cat">' +
      '<a class="tm-cat-card" href="#list/scrub"><img src="img/omar.jpg" style="object-position:50% 12%" alt="دكتور لابس سكراب" /><span>سكراب</span></a>' +
      '<a class="tm-cat-card" href="#list/balto"><img src="img/yasmin.jpg" style="object-position:50% 18%" alt="دكتورة لابسة بالطو" /><span>بالطو</span></a>' +
    '</div></section>' +
    '<section class="tm-sec tm-w"><h2 class="tm-sec-h">إزاي اسمك يطلع صح</h2><div class="tm-st3">' +
      STEPS.map(function (s) {
        return '<div class="tm-st"><div class="tm-st-im"><img src="' + s.img + '" style="object-position:' + s.pos + '" alt="' + esc(s.t) + '" loading="lazy" /></div><b>' + esc(s.t) + '</b><p class="tm-mut tm-sm">' + esc(s.d) + "</p></div>";
      }).join("") +
    '</div></section>' +
    '<section class="tm-sec tm-w"><h2 class="tm-sec-h">وممكن رسمة على الجيب</h2>' +
      '<p class="tm-mut tm-pocket-sub">وردة، أو سنة، أو كوباية قهوة. إنت بتختار.</p>' +
      '<div class="tm-pocket-row">' +
        '<figure><img src="img/tulips.jpg" alt="توليب على جيب سكراب" loading="lazy" /></figure>' +
        POCKET.map(function (p) {
          var pr = product(p.id), c = pr.colors.filter(function (x) { return x.key === p.color; })[0] || pr.colors[0];
          var mo = MOTIFS.filter(function (m) { return m.key === p.motif; })[0];
          return '<figure class="tm-pocket-pv" data-pv data-name-value="' + esc(p.name) + '" data-name-size="5.4" ' +
            'style="--nx:' + pr.x + ';--ny:' + pr.ny + ';--mx:' + pr.x + ';--my:' + pr.my + ';--mw:' + pr.mw + '">' +
            '<img src="' + c.img + '" alt="' + esc(p.name) + '" loading="lazy" />' +
            '<span class="tm-pv-name" data-pv-name style="--tc:' + p.thread + '"></span>' +
            '<img class="tm-pv-motif" data-pv-motif src="' + mo.img + '" alt="' + esc(mo.label) + '" />' +
            "</figure>";
        }).join("") + "</div></section>" +
    '<section class="tm-gift"><div class="tm-w tm-gift-grid"><div class="tm-gift-txt">' +
      '<h2>هدية لحد داخل طب السنّة دي؟</h2>' +
      '<p>بوكس فيه البالطو باسمه، ومج ووتر، وستيكرز، وكارت بكلامك إنت.</p>' +
      '<a class="tm-btn tm-btn-cream" href="#box">شوف البوكس</a></div>' +
      '<div class="tm-gift-im"><img src="img/box.jpg" alt="بوكس هدية" loading="lazy" /></div></div></section>' +
    '<section class="tm-sec tm-w"><div class="tm-team-grid"><div class="tm-team-txt">' +
      '<h2>لفريق أو عيادة؟</h2><p class="tm-mut">اطلبوا الأسماء والمقاسات في كشف واحد، ونجهزلكم عرض سعر.</p>' +
      '<a class="tm-btn tm-o tm-btn-auto" href="#teams">اطلب عرض سعر</a></div>' +
      '<div class="tm-team-im"><img src="img/hall.jpg" alt="فريق" loading="lazy" /></div></div></section>' +
    '<section class="tm-sec tm-w"><h2 class="tm-sec-h">أسئلة قبل الطلب</h2><div class="tm-faq-list">' +
      FAQ.map(function (f) { return "<details><summary>" + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>"; }).join("") +
    "</div></section>";
  }

  /* ---------------- views: list ---------------- */
  function vList(cat) {
    cat = cat || "all";
    var items = PRODUCTS.filter(function (p) { return cat === "all" || p.cat === cat; });
    return '<section class="tm-sec tm-w">' +
      '<h1 class="tm-sec-h">كل القطع</h1>' +
      '<div class="tm-chiprow">' +
        ['all:الكل', 'balto:بالطو', 'scrub:سكراب'].map(function (c) {
          var k = c.split(":")[0], t = c.split(":")[1];
          return '<a class="tm-chip' + (cat === k ? " on" : "") + '" href="#list' + (k === "all" ? "" : "/" + k) + '">' + t + "</a>";
        }).join("") +
      "</div>" +
      '<div class="tm-gr">' + items.map(function (p) {
        var c0 = p.colors[0];
        return '<article class="tm-pc">' +
          '<a class="tm-pc-im" href="#p/' + p.slug + '"><img src="' + c0.img + '" alt="' + esc(p.name) + '" loading="lazy" /></a>' +
          "<h3><a href=\"#p/" + p.slug + '">' + esc(p.name) + "</a></h3>" +
          '<div class="tm-pc-ds">' + p.colors.map(function (c) { return '<i style="background:' + c.hex + '" title="' + esc(c.label) + '"></i>'; }).join("") + "</div>" +
          '<div class="tm-pc-pr"><b>' + money(p.price) + "</b></div>" +
          '<a class="tm-pc-add" href="#p/' + p.slug + '" style="display:flex;align-items:center;justify-content:center;text-decoration:none">اطلبه بالاسم</a>' +
        "</article>";
      }).join("") + "</div>" +
      '<p class="tm-note">الاسم المطرّز بيزيد ' + C.embroidery + " ج.م على أي قطعة.</p>" +
    "</section>";
  }

  /* ---------------- views: product ---------------- */
  function product(slug) { return PRODUCTS.filter(function (p) { return p.slug === slug; })[0] || null; }
  function vProduct(slug) {
    var p = product(slug);
    if (!p) return '<section class="tm-sec tm-w tm-empty"><b>القطعة مش موجودة</b><a class="tm-lk" href="#list">ارجع للقطع</a></section>';
    var col = p.colors[0];
    var base = p.price;
    var withName = base + C.embroidery;
    return '<section class="tm-gal"><div class="tm-pv" data-pv data-name-size="4.4" data-pv-main ' +
        'style="--nx:' + p.x + ';--ny:' + p.ny + ';--mx:' + p.x + ';--my:' + p.my + ';--mw:' + p.mw + '">' +
        '<img class="tm-pv-img" id="pImg" src="' + col.img + '" alt="' + esc(p.name) + '" />' +
        '<span class="tm-pv-name" data-pv-name aria-hidden="true"></span>' +
        '<img class="tm-pv-motif" data-pv-motif hidden alt="" />' +
        '<span class="tm-pv-hint">معاينة تقريبية للاسم</span>' +
      "</div>" +
      '<div class="tm-thumbs">' + p.colors.map(function (c, i) {
        return '<button type="button" class="' + (i === 0 ? "on" : "") + '" data-thumb data-img="' + c.img + '"><img src="' + c.img + '" alt="' + esc(c.label) + '" /></button>';
      }).join("") + "</div></section>" +
    '<section class="tm-pd" data-pd="' + p.id + '">' +
      '<h1 class="tm-pd-h">' + esc(p.name) + "</h1>" +
      '<div class="tm-pd-price"><b id="pdPrice">' + money(base) + '</b><span class="tm-pd-fee">+ ' + C.embroidery + " ج.م للاسم</span></div>" +
      '<p class="tm-pd-desc">' + esc(p.desc) + "</p>" +
      '<div class="tm-emb">' +
        '<div class="tm-emb-head"><label class="tm-fl" for="pName">الاسم اللي هيتطرّز</label>' +
        '<span class="tm-hp">عربي أو إنجليزي، لحد ' + C.nameMax + " حرف</span></div>" +
        '<input id="pName" class="tm-in" type="text" autocomplete="off" maxlength="' + C.nameMax + '" placeholder="مثلًا: مريم علي" value="' + esc(S.name) + '" />' +
        '<div class="tm-emb-row"><button type="button" class="tm-tg' + (S.prefix ? " on" : "") + '" id="prefixBtn" aria-pressed="' + (S.prefix ? "true" : "false") + '">د. قبل الاسم</button>' +
        '<span class="tm-hp">تقدر تشيلها لو الاسم مش ليه لقب</span></div>' +
        '<div class="tm-grp"><span class="tm-grp-t">لون الخيط</span><div class="tm-sw-row">' +
          THREADS.map(function (t) {
            return '<button type="button" class="tm-sw' + (t.hex === S.thread.hex ? " on" : "") + '" data-thread data-hex="' + t.hex + '" data-label="' + t.label + '" style="--c:' + t.hex + '" aria-label="' + t.label + '" title="' + t.label + '"></button>';
          }).join("") + "</div>" +
          '<span class="tm-hp" id="threadLabel">الخيط: ' + esc(S.thread.label) + "</span></div>" +
        '<div class="tm-grp"><span class="tm-grp-t">لون القماش</span><div class="tm-sw-row">' +
          p.colors.map(function (c, i) {
            return '<button type="button" class="tm-sw' + (i === 0 ? " on" : "") + '" data-color data-key="' + c.key + '" data-img="' + c.img + '" style="--c:' + c.hex + '" aria-label="' + esc(c.label) + '" title="' + esc(c.label) + '"></button>';
          }).join("") + "</div>" +
          '<span class="tm-hp" id="colorLabel">' + esc(col.label) + "</span></div>" +
        '<div class="tm-grp"><span class="tm-grp-t">المقاس</span><div class="tm-sw-row">' +
          SIZES.map(function (s) {
            return '<button type="button" class="tm-tg' + (s === "M" ? " on" : "") + '" data-size="' + s + '">' + s + "</button>";
          }).join("") + "</div></div>" +
        '<div class="tm-grp"><span class="tm-grp-t">رسمة على الجيب <small class="tm-hp">(اختياري)</small></span><div class="tm-mo-row">' +
          '<button type="button" class="tm-mo' + (!S.motif ? " on" : "") + '" data-motif data-key="" aria-pressed="' + (!S.motif ? "true" : "false") + '">بدون</button>' +
          MOTIFS.map(function (m) {
            return '<button type="button" class="tm-mo' + (S.motif && S.motif.key === m.key ? " on" : "") + '" data-motif data-key="' + m.key + '" aria-pressed="false"><img src="' + m.img + '" alt="' + esc(m.label) + '" loading="lazy" /></button>';
          }).join("") + "</div></div>" +
        '<p class="tm-pd-proof">مش بنبدأ التطريز غير بعد ما توافق على صورة الاسم على واتساب.</p>' +
      "</div>" +
      '<p class="tm-pd-delivery">بيوصل خلال ٥ لـ ٧ أيام من موافقتك على الاسم.</p>' +
    "</section>" +
    '<section class="tm-sec tm-w"><h2 class="tm-sec-h">شكله على الطبيعة</h2><div class="tm-pocket-row tm-two">' +
      '<figure><img src="img/macro.jpg" alt="التطريز عن قرب" loading="lazy" /><figcaption>التطريز عن قرب</figcaption></figure>' +
      '<figure><img src="' + p.worn + '" alt="' + esc(p.wornAlt) + '" loading="lazy" /><figcaption>وهو ملبوس</figcaption></figure>' +
    "</div></section>" +
    '<section class="tm-sec tm-w tm-acc">' +
      "<details open><summary>الخامة والتفصيل</summary><div class=\"tm-acc-body\"><p>" + esc(p.desc) + "</p><p>الأسماء بتتطرّز بخيط على ماكينة، وبنبعتلك صورة الحروف قبل التطريز.</p></div></details>" +
      "<details><summary>الشحن والاستبدال</summary><div class=\"tm-acc-body\"><p>الشحن " + C.shipping + " ج.م لكل محافظات مصر.</p><p>بيوصل خلال ٥ لـ ٧ أيام من موافقتك على الاسم.</p><p>أي عيب صناعة أو غلط من عندنا بنستبدله على حسابنا.</p></div></details>" +
      "<details><summary>العربون</summary><div class=\"tm-acc-body\"><p>عربون " + C.deposit.amount + " ج.م " + C.deposit.method + " بعد تأكيد الطلب، والباقي عند الاستلام.</p></div></details>" +
    "</section>" +
    '<div class="tm-buy" data-buy data-base="' + base + '">' +
      '<div class="tm-buy-pr"><b id="buyPrice">' + money(base) + '</b><small id="buyNote">سادة</small></div>' +
      '<div class="tm-qty"><button type="button" data-q="-1" aria-label="أقل">−</button><span id="qtyVal">1</span><button type="button" data-q="1" aria-label="أكتر">+</button></div>' +
      '<button type="button" class="tm-btn tm-buy-btn" id="addBtn">ضيف للسلة</button>' +
    "</div>";
  }

  /* ---------------- bind ---------------- */
  function bind(view, arg) {
    if (view === "home") {
      var hero = $("#heroName");
      if (hero) hero.addEventListener("input", function () {
        S.name = hero.value.replace(/[<>"&]/g, "");
        paintPreview($(".tm-hero .tm-pv"));
      $$(".tm-pocket-pv").forEach(function (fig) {
        var lbl = $("[data-pv-name]", fig);
        if (lbl) { var t = fig.getAttribute("data-name-value") || ""; lbl.textContent = t;
          var base = parseFloat(fig.getAttribute("data-name-size") || "5.4");
          lbl.style.setProperty("--fs", (base * Math.min(1, 16 / Math.max(t.length, 16))).toFixed(2)); }
      });
      });
      $$("[data-cut]").forEach(function (b) {
        b.addEventListener("click", function () {
          $$("[data-cut]").forEach(function (x) { x.classList.toggle("on", x === b); });
          var img = $("#heroImg");
          if (img) img.src = b.getAttribute("data-img");
        });
      });
      paintPreview($(".tm-hero .tm-pv"));
      $$(".tm-pocket-pv").forEach(function (fig) {
        var lbl = $("[data-pv-name]", fig);
        if (lbl) { var t = fig.getAttribute("data-name-value") || ""; lbl.textContent = t;
          var base = parseFloat(fig.getAttribute("data-name-size") || "5.4");
          lbl.style.setProperty("--fs", (base * Math.min(1, 16 / Math.max(t.length, 16))).toFixed(2)); }
      });
    }
    if (view === "p") bindProduct(arg);
    if (view === "cart") bindCart();
    if (view === "checkout") bindCheckout();
    if (view === "pay") bindPay();
    if (view === "order") bindLook(arg);
    if (view === "box") bindBox();
    if (view === "teams") bindTeams();
  }

  function bindProduct(slug) {
    var p = product(slug); if (!p || !$("#addBtn")) return;
    var sel = { color: p.colors[0].key, size: "M", qty: 1 };
    var pv = $("[data-pv-main]");
    function priceSync() {
      var hasName = !!S.name.trim();
      var unit = p.price + (hasName ? C.embroidery : 0);
      $("#pdPrice").textContent = money(unit);
      $("#buyPrice").textContent = money(unit * sel.qty);
      $("#buyNote").textContent = hasName ? "بالاسم (+" + C.embroidery + ")" : "سادة";
    }
    var nameIn = $("#pName");
    nameIn.addEventListener("input", function () {
      S.name = nameIn.value.replace(/[<>"&]/g, "");
      paintPreview(pv); priceSync();
    });
    $("#prefixBtn").addEventListener("click", function () {
      S.prefix = !S.prefix;
      this.classList.toggle("on", S.prefix);
      this.setAttribute("aria-pressed", S.prefix ? "true" : "false");
      paintPreview(pv);
    });
    $$("[data-thread]").forEach(function (b) {
      b.addEventListener("click", function () {
        S.thread = { label: b.getAttribute("data-label"), hex: b.getAttribute("data-hex") };
        $$("[data-thread]").forEach(function (x) { x.classList.toggle("on", x === b); });
        $("#threadLabel").textContent = "الخيط: " + S.thread.label;
        paintPreview(pv);
      });
    });
    $$("[data-color]").forEach(function (b) {
      b.addEventListener("click", function () {
        sel.color = b.getAttribute("data-key");
        $$("[data-color]").forEach(function (x) { x.classList.toggle("on", x === b); });
        var c = p.colors.filter(function (x) { return x.key === sel.color; })[0];
        $("#pImg").src = b.getAttribute("data-img");
        $("#colorLabel").textContent = c ? c.label : "";
      });
    });
    $$("[data-size]").forEach(function (b) {
      b.addEventListener("click", function () {
        sel.size = b.getAttribute("data-size");
        $$("[data-size]").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
    $$("[data-motif]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-key");
        S.motif = k ? MOTIFS.filter(function (m) { return m.key === k; })[0] : null;
        $$("[data-motif]").forEach(function (x) { x.classList.toggle("on", x === b); });
        paintPreview(pv);
      });
    });
    $$("[data-thumb]").forEach(function (b) {
      b.addEventListener("click", function () {
        $("#pImg").src = b.getAttribute("data-img");
        $$("[data-thumb]").forEach(function (x) { x.classList.toggle("on", x === b); });
      });
    });
    $$("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () {
        sel.qty = Math.max(1, Math.min(50, sel.qty + Number(b.getAttribute("data-q"))));
        $("#qtyVal").textContent = sel.qty;
        priceSync();
      });
    });
    $("#addBtn").addEventListener("click", function () {
      var c = p.colors.filter(function (x) { return x.key === sel.color; })[0] || p.colors[0];
      S.cart.push({
        pid: p.id, slug: p.slug, name: S.name.trim(), prefix: S.prefix, price: p.price,
        color: c.key, colorLabel: c.label, colorHex: c.hex, img: c.img,
        size: sel.size, qty: sel.qty,
        thread: S.thread.label, threadHex: S.thread.hex,
        motif: S.motif ? S.motif.key : "", motifLabel: S.motif ? S.motif.label : ""
      });
      saveCart();
      location.hash = "#cart";
    });
    paintPreview(pv); priceSync();
  }

  /* ---------------- views: cart ---------------- */
  function vCart() {
    if (!S.cart.length) return '<section class="tm-sec tm-w tm-empty"><b>السلة فاضية</b><p class="tm-mut">اختار قطعة واكتب اسمك عليها.</p><a class="tm-btn tm-btn-auto" href="#list" style="margin-top:16px">شوف القطع</a></section>';
    var sub = cartSubtotal();
    var ship = C.shipping;
    var total = sub + ship;
    return '<section class="tm-w tm-cart"><div>' +
      '<h1 class="tm-sec-h">السلة</h1>' +
      S.cart.map(function (l, i) {
        return '<div class="tm-cl">' +
          '<div class="tm-cl-im" data-pv data-name-value="' + esc(l.name ? (l.prefix ? "د. " : "") + l.name : "") + '" data-name-size="5">' +
            '<img src="' + l.img + '" alt="' + esc(l.slug) + '" />' +
            '<span class="tm-pv-name" data-pv-name style="--tc:' + l.threadHex + '"></span>' +
            '<img class="tm-pv-motif" data-pv-motif hidden alt="" />' +
          "</div>" +
          "<div><b>" + esc(nameOf(l)) + "</b>" +
            '<div class="tm-mut">' + (l.name ? "الاسم: " + esc((l.prefix ? "د. " : "") + l.name) : "من غير اسم") +
              " · المقاس " + esc(l.size) + " · " + esc(l.colorLabel) +
              (l.name ? " · خيط " + esc(l.thread) : "") +
              (l.motifLabel ? " · " + esc(l.motifLabel) : "") + " · عدد " + l.qty + "</div>" +
            '<div class="tm-cl-pr">' + money(lineTotal(l)) + "</div>" +
            '<div class="tm-cl-actions">' +
              '<a href="#p/' + l.slug + '">تعديل</a>' +
              '<button type="button" data-dup="' + i + '">نفسها باسم تاني</button>' +
              '<button type="button" class="del" data-del="' + i + '">شيل</button>' +
            "</div>" +
          "</div></div>";
      }).join("") +
    "</div>" +
    '<aside class="tm-sum-card"><h2>ملخص الطلب</h2>' +
      '<div class="tm-line"><span>عدد القطع</span><b>' + cartCount() + "</b></div>" +
      '<div class="tm-line"><span>القطع</span><b>' + money(sub) + "</b></div>" +
      '<div class="tm-line"><span>الشحن</span><b>' + money(ship) + "</b></div>" +
      '<div class="tm-line total"><span>الإجمالي</span><b>' + money(total) + "</b></div>" +
      '<div class="tm-line"><span>العربون دلوقتي (' + esc(C.deposit.method) + ")</span><b>" + money(C.deposit.amount) + "</b></div>" +
      '<div class="tm-line"><span>الباقي عند الاستلام</span><b>' + money(Math.max(0, total - C.deposit.amount)) + "</b></div>" +
      '<a class="tm-btn" href="#checkout">كمّل الطلب</a>' +
      '<p class="tm-hp">بيوصل خلال ٥ لـ ٧ أيام من موافقتك على الاسم.</p>' +
      '<a class="tm-lk" id="waHelp" href="#" target="_blank" rel="noreferrer">محتاج مساعدة؟ كلّمنا واتساب</a>' +
    "</aside></section>";
  }
  function nameOf(l) {
    if (l.pid === "box-700" || l.pid === "box-1100" || l.pid === "box-1800") return "بوكس: " + (l.boxName || "");
    var p = PRODUCTS.filter(function (x) { return x.id === l.pid; })[0];
    return p ? p.name : "قطعة";
  }
  function bindCart() {
    var wh = $("#waHelp");
    if (wh) wh.href = waLink("مرحبًا تفصيلة، محتاج مساعدة في طلبي من الموقع.");
    $$("[data-pv]").forEach(paintPreview);
    $$("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        S.cart.splice(Number(b.getAttribute("data-del")), 1);
        saveCart(); route();
      });
    });
    $$("[data-dup]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-dup"));
        var copy = JSON.parse(JSON.stringify(S.cart[i]));
        copy.name = ""; copy.prefix = true;
        S.cart.splice(i + 1, 0, copy);
        saveCart(); route();
      });
    });
  }

  /* ---------------- views: checkout ---------------- */
  function vCheckout() {
    if (!S.cart.length) return '<section class="tm-sec tm-w tm-empty"><b>السلة فاضية</b><a class="tm-lk" href="#list">شوف القطع</a></section>';
    var sub = cartSubtotal(), total = sub + C.shipping;
    var cod = !hasName();
    return '<section class="tm-w tm-co"><h1>بيانات التوصيل</h1><div class="tm-co-grid"><div>' +
      '<div class="tm-field"><label class="tm-fl" for="coName">اسم المستلم</label>' +
      '<input id="coName" class="tm-in" type="text" autocomplete="name" placeholder="الاسم بالكامل" /></div>' +
      '<div class="tm-field"><label class="tm-fl" for="coPhone">موبايل واتساب</label>' +
      '<input id="coPhone" class="tm-in" type="tel" dir="ltr" inputmode="tel" placeholder="01x xxxx xxxx" /></div>' +
      '<div class="tm-field"><label class="tm-fl" for="coGov">المحافظة</label><select id="coGov" class="tm-sel">' +
        '<option value="">اختار المحافظة</option>' + GOVS.map(function (g) { return "<option>" + g + "</option>"; }).join("") + "</select></div>" +
      '<div class="tm-field"><label class="tm-fl" for="coAddr">العنوان بالتفصيل</label>' +
      '<input id="coAddr" class="tm-in" type="text" placeholder="شارع، مبنى، دور، علامة مميزة" /></div>' +
      '<input id="coHp" class="tm-hp-field" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<div class="tm-field"><span class="tm-fl">طريقة العربون</span><div class="tm-pay-opts">' +
        '<label class="tm-pay-opt on"><input type="radio" name="pay" value="instapay" checked /><span><b>إنستاباي</b><small>تحوّل ' + C.deposit.amount + ' ج.م وبعدين ترفع صورة التحويل</small></span></label>' +
        '<label class="tm-pay-opt"><input type="radio" name="pay" value="wallet" /><span><b>محفظة موبايل</b><small>فودافون كاش / اتصالات كاش — نفس الخطوة</small></span></label>' +
        '<label class="tm-pay-opt"><input type="radio" name="pay" value="visa" /><span><b>فيزا / ماستركارد</b><small>هيتبعتلك لينك دفع على واتساب</small></span></label>' +
        (cod ? '<label class="tm-pay-opt"><input type="radio" name="pay" value="cod" /><span><b>دفع عند الاستلام</b><small>متاح للقطع من غير اسم مطرّز</small></span></label>' : "") +
      "</div></div>" +
      '<p class="tm-err" id="coErr" hidden></p>' +
    "</div>" +
    '<aside class="tm-sum-card"><h2>ملخص الطلب</h2>' +
      '<div class="tm-line"><span>عدد القطع</span><b>' + cartCount() + "</b></div>" +
      '<div class="tm-line"><span>القطع</span><b>' + money(sub) + "</b></div>" +
      '<div class="tm-line"><span>الشحن</span><b>' + money(C.shipping) + "</b></div>" +
      '<div class="tm-line total"><span>الإجمالي</span><b>' + money(total) + "</b></div>" +
      '<div class="tm-line"><span>العربون</span><b>' + money(C.deposit.amount) + "</b></div>" +
      '<div class="tm-line"><span>الباقي عند الاستلام</span><b>' + money(Math.max(0, total - C.deposit.amount)) + "</b></div>" +
      '<button type="button" class="tm-btn" id="coSubmit">أكد الطلب</button>' +
      '<p class="tm-hp">مفيش أي دفع على الموقع. بعد التأكيد هتشوف بيانات العربون.</p>' +
    "</aside></div></section>";
  }
  function bindCheckout() {
    if (!$("#coSubmit")) return;
    $$(".tm-pay-opt").forEach(function (o) {
      o.addEventListener("click", function () {
        $$(".tm-pay-opt").forEach(function (x) { x.classList.toggle("on", x === o); });
        var r = $("input", o); if (r) r.checked = true;
      });
    });
    $("#coSubmit").addEventListener("click", function () {
      var err = $("#coErr");
      function fail(m) { err.textContent = m; err.hidden = false; }
      var name = $("#coName").value.trim(), phone = $("#coPhone").value.trim();
      var gov = $("#coGov").value, addr = $("#coAddr").value.trim();
      var payEl = $('input[name="pay"]:checked');
      var pay = payEl ? payEl.value : "instapay";
      if (name.length < 3) return fail("اكتب اسم المستلم.");
      if (!/^01[0-9]{9}$/.test(phone.replace(/\s/g, ""))) return fail("رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ ٠١.");
      if (!gov) return fail("اختار المحافظة.");
      if (addr.length < 6) return fail("اكتب العنوان بالتفصيل.");
      err.hidden = true;
      var btn = this; btn.disabled = true; btn.textContent = "بنبعت الطلب…";
      var sub = cartSubtotal(), total = sub + C.shipping;
      var no = orderNo();
      var hpEl = $("#coHp");
      var payload = {
        action: "order", orderNo: no, hp: hpEl ? hpEl.value : "",
        customer: { name: name, phone: phone, gov: gov, address: addr },
        payment: pay,
        items: S.cart.map(function (l) {
          return { sku: l.pid, product: nameOf(l), name: l.name ? (l.prefix ? "د. " : "") + l.name : "",
            color: l.colorLabel, size: l.size, qty: l.qty, motif: l.motifLabel || "بدون",
            thread: l.name ? l.thread : "", unit: l.price + (l.name ? C.embroidery : 0), line: lineTotal(l),
            boxName: l.boxName || "", boxMsg: l.boxMsg || "" };
        }),
        totals: { subtotal: sub, shipping: C.shipping, total: total, deposit: C.deposit.amount, rest: Math.max(0, total - C.deposit.amount) },
        page: location.href
      };
      api(payload).then(function (res) {
        S.lastOrder = { no: res.orderNo || no, total: total, deposit: C.deposit.amount, name: name, phone: phone, payment: pay, at: Date.now() };
        save("tm_last_order", S.lastOrder);
        S.cart = []; saveCart();
        location.hash = "#pay";
      }).catch(function (e) {
        btn.disabled = false; btn.textContent = "أكد الطلب";
        fail(e && e.message === "no-backend" ? "الطلبات مش متوصلة بالسيرفر لسه — بلّغنا." : "حصلت مشكلة في إرسال الطلب. جرّب تاني أو كلمنا واتساب.");
      });
    });
  }

  /* ---------------- views: pay ---------------- */
  function vPay() {
    var o = S.lastOrder;
    if (!o) return '<section class="tm-sec tm-w tm-empty"><b>مفيش طلب في الانتظار</b><a class="tm-lk" href="#cart">ارجع للسلة</a></section>';
    return '<section class="tm-w tm-pay"><h1>حوّل العربون</h1>' +
      '<p class="tm-mut">رقم طلبك <b>' + esc(o.no) + "</b> — حوّل العربون وبعدين ارفع صورة التحويل هنا.</p>" +
      '<div class="tm-pay-card"><span class="tm-mut tm-sm">العربون المطلوب</span><div class="tm-pay-amt">' + money(o.deposit) + "</div>" +
        '<div class="tm-mut tm-sm" style="margin-top:6px">' + esc(C.deposit.method) + "</div>" +
        (C.deposit.account
          ? '<div class="tm-acct"><code id="acct">' + esc(C.deposit.account) + '</code><button type="button" id="copyAcct">انسخ الحساب</button></div>'
          : '<div class="tm-note-box">' + esc(C.deposit.note) + "</div>") +
        '<p class="tm-hp">حوّل بالمبلغ بالظبط واكتب رقم الطلب ' + esc(o.no) + " في خانة الملاحظات لو فيه.</p>" +
      "</div>" +
      '<div class="tm-up"><label class="tm-fl" for="shot">صورة التحويل</label>' +
        '<div class="tm-up-drop" id="drop"><span class="tm-mut">اختار صورة من موبايلك (سكرين شوت التحويل)</span>' +
        '<input id="shot" type="file" accept="image/*" style="display:none" />' +
        '<div id="shotPreview"></div></div>' +
        '<p class="tm-err" id="payErr" hidden></p><p class="tm-ok" id="payOk" hidden></p>' +
      "</div>" +
      '<div style="display:grid;gap:10px;margin-top:20px">' +
        '<button type="button" class="tm-btn" id="payDone" disabled>تم التحويل — كمّل</button>' +
        '<a class="tm-lk" id="payWa" href="#" target="_blank" rel="noreferrer">محتاج مساعدة في التحويل؟ واتساب</a>' +
      "</div></section>";
  }
  function bindPay() {
    var o = S.lastOrder; if (!o || !$("#shot")) return;
    var copyBtn = $("#copyAcct");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      var t = $("#acct").textContent;
      navigator.clipboard && navigator.clipboard.writeText(t);
      copyBtn.textContent = "اتنسخ ✓";
    });
    $("#payWa").href = waLink("مرحبًا تفصيلة، عندي سؤال في تحويل العربون لطلب " + o.no);
    var input = $("#shot"), drop = $("#drop"), doneBtn = $("#payDone");
    drop.addEventListener("click", function () { input.click(); });
    input.addEventListener("change", function () {
      var f = input.files && input.files[0]; if (!f) return;
      if (f.size > 8 * 1024 * 1024) { showErr("الصورة كبيرة — خد سكرين شوت أصغر."); return; }
      var r = new FileReader();
      r.onload = function () {
        $("#shotPreview").innerHTML = '<img src="' + r.result + '" alt="صورة التحويل" />';
        drop.classList.add("has");
        doneBtn.disabled = true; doneBtn.textContent = "بنرفع الصورة…";
        api({ action: "file", kind: "transfer", orderNo: o.no, filename: f.name, mime: f.type || "image/jpeg", data: String(r.result).split(",")[1] })
          .then(function (res) {
            return api({ action: "attach", orderNo: o.no, url: res.url, kind: "transfer" });
          })
          .then(function () {
            showOk("وصلت الصورة ✓");
            doneBtn.disabled = false; doneBtn.textContent = "تم التحويل — كمّل";
          })
          .catch(function () {
            showErr("مش عارفين نرفع الصورة دلوقتي. ابعتها على واتساب مع رقم الطلب " + o.no + ".");
            doneBtn.disabled = false; doneBtn.textContent = "تم التحويل — كمّل";
          });
      };
      r.readAsDataURL(f);
    });
    doneBtn.addEventListener("click", function () { location.hash = "#done"; });
    function showErr(m) { var e = $("#payErr"); e.textContent = m; e.hidden = false; $("#payOk").hidden = true; }
    function showOk(m) { var e = $("#payOk"); e.textContent = m; e.hidden = false; $("#payErr").hidden = true; }
  }

  /* ---------------- views: done ---------------- */
  function vDone() {
    var o = S.lastOrder;
    if (!o) return '<section class="tm-sec tm-w tm-empty"><b>مفيش طلب</b><a class="tm-lk" href="#list">شوف القطع</a></section>';
    var wa = waLink("مرحبًا تفصيلة، أنا " + o.name + " — طلبي رقم " + o.no + "، حوّلت العربون " + o.deposit + " ج.م " + C.deposit.method + ". عايز أظبط الاسم.");
    return '<section class="tm-w tm-thanks">' +
      "<h1>استلمنا طلبك</h1>" +
      '<p class="tm-mut">هنراجع الطلب ونبعتلك صورة الاسم على واتساب قبل التطريز.</p>' +
      '<p class="tm-ordid">' + esc(o.no) + "</p>" +
      '<div class="tm-sum"><b>ملخص</b><div>الإجمالي: ' + money(o.total) + "<br />العربون: " + money(o.deposit) + " (" + esc(C.deposit.method) + ")<br />الباقي عند الاستلام: " + money(Math.max(0, o.total - o.deposit)) + "</div></div>" +
      '<ol class="tm-stp">' +
        '<li class="on"><b>استلمنا الطلب</b><span>النهارده</span></li>' +
        '<li><b>العربون</b><span>هنأكد التحويل على واتساب</span></li>' +
        '<li><b>صورة الاسم</b><span>هنبعتلك الحروف على واتساب</span></li>' +
        '<li><b>التطريز</b><span>يبدأ بعد موافقتك</span></li>' +
        '<li><b>الشحن</b><span>هيوصلك رقم الشحنة</span></li>' +
        '<li><b>وصلك</b><span>جزء من الحكاية كاملة</span></li>' +
      "</ol>" +
      '<div class="tm-wa-note">الاسم بيتأكد على واتساب قبل التطريز — ابعتلنا رقم طلبك ' + esc(o.no) + " وهنرد عليك بصورة الحروف.</div>" +
      '<div class="tm-thanks-actions">' +
        '<a class="tm-btn" href="' + wa + '" target="_blank" rel="noreferrer">ابعتنى على واتساب وأنا أكمل</a>' +
        '<a class="tm-btn tm-o" href="#order/look">تابع الطلب</a>' +
        '<a class="tm-lk" href="#home">الرئيسية</a>' +
      "</div></section>";
  }

  /* ---------------- views: order lookup + name proof ---------------- */
  function vLook(arg) {
    var auto = arg || "";
    return '<section class="tm-w tm-look"><h1>تابع طلبك</h1>' +
      '<p class="tm-mut">اكتب رقم الطلب والموبايل اللي طلبت بيه.</p>' +
      '<div class="tm-field"><label class="tm-fl" for="lkNo">رقم الطلب</label>' +
      '<input id="lkNo" class="tm-in" type="text" dir="ltr" placeholder="TF-000000" value="' + esc(auto) + '" /></div>' +
      '<div class="tm-field"><label class="tm-fl" for="lkPhone">الموبايل</label>' +
      '<input id="lkPhone" class="tm-in" type="tel" dir="ltr" placeholder="01x xxxx xxxx" /></div>' +
      '<button type="button" class="tm-btn" id="lkBtn" style="margin-top:18px">هات طلبي</button>' +
      '<p class="tm-err" id="lkErr" hidden></p>' +
      '<div id="lkOut"></div></section>';
  }
  function tiles(txt) {
    return '<div class="tm-tiles">' + String(txt || "").split("").map(function (ch) {
      return ch === " " ? '<span class="sp"></span>' : "<span>" + esc(ch) + "</span>";
    }).join("") + "</div>";
  }
  function bindLook() {
    var btn = $("#lkBtn"); if (!btn) return;
    btn.addEventListener("click", function () {
      var no = $("#lkNo").value.trim().toUpperCase(), ph = $("#lkPhone").value.replace(/\s/g, "");
      var err = $("#lkErr"), out = $("#lkOut");
      if (!no || !/^01[0-9]{9}$/.test(ph)) { err.textContent = "اكتب رقم الطلب والموبايل صح."; err.hidden = false; return; }
      err.hidden = true; btn.disabled = true; btn.textContent = "بندور…";
      api({ action: "lookup", orderNo: no, phone: ph }).then(function (r) {
        var st = r.status || "جديد";
        var lines = (r.items || []).map(function (it) {
          return '<div class="tm-line"><span>' + esc(it.product) + " × " + it.qty + " · " + esc(it.size) + " · " + esc(it.color) + "</span><b>" + money(it.line) + "</b></div>";
        }).join("");
        var nm = r.name || "";
        var wa = waLink("مرحبًا تفصيلة، طلبي " + no + " — بخصوص صورة الاسم.");
        out.innerHTML = '<div class="tm-proof">' +
          '<div class="tm-status">' + esc(st) + "</div>" +
          "<h2 class=\"tm-h2sm\" style=\"margin-top:14px\">الاسم المطرّز</h2>" +
          (nm ? tiles(nm) : '<p class="tm-mut">مفيش اسم على الطلب ده.</p>') +
          '<p class="tm-mut tm-sm">راجع الحروف حرف حرف. لو فيه حاجة غلط قولنا قبل التطريز.</p>' +
          (lines ? "<h2 class=\"tm-h2sm\" style=\"margin-top:18px\">القطع</h2>" + lines : "") +
        "</div>" +
        '<div class="tm-look-actions">' +
          '<a class="tm-btn" href="' + waLink("مرحبًا تفصيلة، طلبي " + no + " — الاسم مظبوط، طرّزوه.") + '" target="_blank" rel="noreferrer">تمام، طرّزوه</a>' +
          '<a class="tm-btn tm-o" href="' + waLink("مرحبًا تفصيلة، طلبي " + no + " — فيه حاجة عايز أعدّلها في الاسم.") + '" target="_blank" rel="noreferrer">فيه حاجة تتعدّل</a>' +
        "</div>";
        btn.disabled = false; btn.textContent = "هات طلبي";
      }).catch(function () {
        out.innerHTML = ""; err.textContent = "مفيش طلب بالرقم والموبايل دول."; err.hidden = false;
        btn.disabled = false; btn.textContent = "هات طلبي";
      });
    });
  }

  /* ---------------- views: box ---------------- */
  function vBox() {
    var sel = 1;
    return '<section class="tm-w tm-box"><h1>بوكس أول يوم</h1>' +
      '<p class="tm-mut">هدية لحد داخل طب السنّة دي: بالطو أو سكراب باسمه، وحاجات تفرّحه أول شيفت.</p>' +
      '<div class="tm-tiers">' + BOXES.map(function (b, i) {
        return '<div class="tm-tier' + (i === sel ? " on" : "") + '" data-tier="' + i + '">' +
          "<b>" + esc(b.name) + '</b><div class="tm-price">' + money(b.price) + "</div>" +
          "<ul>" + b.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
      }).join("") + "</div>" +
      '<div class="tm-field"><label class="tm-fl" for="boxName">الاسم على القطعة</label>' +
        '<input id="boxName" class="tm-in" type="text" maxlength="' + C.nameMax + '" placeholder="مثلًا: د. مريم علي" />' +
        '<div id="boxTiles"></div></div>' +
      '<div class="tm-field"><label class="tm-fl" for="boxCut">القطعة</label><select id="boxCut" class="tm-sel">' +
        '<option value="balto">بالطو</option><option value="scrub">سكراب</option></select></div>' +
      '<div class="tm-field"><label class="tm-fl" for="boxSize">المقاس</label><select id="boxSize" class="tm-sel">' +
        SIZES.map(function (s) { return "<option" + (s === "M" ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></div>" +
      '<div class="tm-field"><label class="tm-fl" for="boxMsg">كلام الكارت</label>' +
        '<input id="boxMsg" class="tm-in" type="text" maxlength="120" placeholder="مبروك يا دكتور — أول شيفت من كتير" /></div>' +
      '<button type="button" class="tm-btn" id="boxAdd" style="margin-top:20px">ضيف البوكس للسلة</button>' +
      '<p class="tm-hp">السعر بيشمل الاسم المطرّز والتغليف. الشحن ' + C.shipping + " ج.م.</p></section>";
  }
  function bindBox() {
    if (!$("#boxAdd")) return;
    var sel = 1;
    $$("[data-tier]").forEach(function (t) {
      t.addEventListener("click", function () {
        sel = Number(t.getAttribute("data-tier"));
        $$("[data-tier]").forEach(function (x) { x.classList.toggle("on", x === t); });
      });
    });
    var nm = $("#boxName");
    nm.addEventListener("input", function () { $("#boxTiles").innerHTML = nm.value.trim() ? tiles(nm.value.trim()) : ""; });
    $("#boxAdd").addEventListener("click", function () {
      var b = BOXES[sel], n = nm.value.trim();
      if (!n) { nm.focus(); return; }
      S.cart.push({
        pid: b.id, slug: "box", name: n, prefix: false, price: b.price,
        color: "—", colorLabel: "—", colorHex: "#F1EBDF", img: "img/box.jpg",
        size: $("#boxSize").value, qty: 1, thread: "", threadHex: "#316D5C", motif: "", motifLabel: "",
        boxName: b.name + " · " + $("#boxCut").value, boxMsg: $("#boxMsg").value.trim()
      });
      saveCart();
      location.hash = "#cart";
    });
  }

  /* ---------------- views: teams ---------------- */
  function vTeams() {
    return '<section class="tm-w tm-teams"><h1>لبس فريقكم في كشف واحد</h1>' +
      '<p class="tm-mut">للعيادات والمستشفيات والمكاتب الطبية. من ٥ قطع. ارفع الكشف Excel أو CSV أو اكتبه هنا.</p>' +
      '<div class="tm-field"><label class="tm-fl" for="tfOrg">اسم المكان</label>' +
        '<input id="tfOrg" class="tm-in" type="text" placeholder="مثلًا: عيادة النور" /></div>' +
      '<div class="tm-field"><label class="tm-fl" for="tfPhone">موبايل للتواصل</label>' +
        '<input id="tfPhone" class="tm-in" type="tel" dir="ltr" placeholder="01x xxxx xxxx" /></div>' +
      '<input id="tfHp" class="tm-hp-field" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<div class="tm-field"><span class="tm-fl">محتاجين إيه؟</span><div class="tm-tf-chips">' +
        '<button type="button" class="tm-tg on" data-piece>سكراب</button>' +
        '<button type="button" class="tm-tg on" data-piece>بالطو</button>' +
        '<button type="button" class="tm-tg" data-piece>كاب عمليات</button></div></div>' +
      '<div class="tm-field"><span class="tm-fl">كشف الفريق</span>' +
        '<div class="tm-tf-table"><div class="tm-tf-row tm-tf-head"><span>الاسم على القطعة</span><span>القطعة</span><span>المقاس</span><span></span></div>' +
        '<div id="tfRows"></div></div>' +
        '<button type="button" class="tm-lk" id="tfAdd">+ ضيف سطر</button>' +
        '<label class="tm-file-in" for="tfFile">ارفع كشف Excel / CSV<input id="tfFile" type="file" accept=".csv,.xlsx,.xls" /></label>' +
        '<p class="tm-hp" id="tfFileNote"></p>' +
      "</div>" +
      '<button type="button" class="tm-btn" id="tfSend" style="margin-top:10px">اطلب عرض سعر</button>' +
      '<p class="tm-hp">هنبعت الكشف على واتساب ونرد بعرض السعر.</p>' +
      '<p class="tm-err" id="tfErr" hidden></p><p class="tm-ok" id="tfOk" hidden></p></section>';
  }
  function bindTeams() {
    var rows = $("#tfRows"); if (!rows) return;
    function addRow(name, piece, size) {
      var d = document.createElement("div");
      d.className = "tm-tf-row";
      d.innerHTML = '<input class="tm-in tm-in-sm" type="text" data-n placeholder="د. مريم علي" value="' + esc(name || "") + '" />' +
        '<select class="tm-in tm-in-sm" data-p>' + ["سكراب", "بالطو", "كاب عمليات"].map(function (p) {
          return "<option" + (p === (piece || "سكراب") ? " selected" : "") + ">" + p + "</option>";
        }).join("") + "</select>" +
        '<select class="tm-in tm-in-sm" data-s>' + SIZES.map(function (s) {
          return "<option" + (s === (size || "M") ? " selected" : "") + ">" + s + "</option>";
        }).join("") + "</select>" +
        '<button type="button" class="tm-tf-del" aria-label="امسح السطر">×</button>';
      rows.appendChild(d);
      $(".tm-tf-del", d).addEventListener("click", function () { d.remove(); });
    }
    addRow("", "", ""); addRow("", "", "");
    $("#tfAdd").addEventListener("click", function () { addRow("", "", ""); });
    $$("[data-piece]").forEach(function (b) {
      b.addEventListener("click", function () { b.classList.toggle("on"); });
    });
    $("#tfFile").addEventListener("change", function () {
      var f = this.files && this.files[0]; if (!f) return;
      var note = $("#tfFileNote");
      note.textContent = "بنقرا الملف…";
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var wb = XLSX.read(new Uint8Array(rd.result), { type: "array" });
          var ws = wb.Sheets[wb.SheetNames[0]];
          var data = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false });
          var added = 0;
          rows.innerHTML = "";
          data.forEach(function (r) {
            var cells = (r || []).map(function (c) { return String(c == null ? "" : c).trim(); }).filter(function (c) { return c !== ""; });
            if (!cells.length) return;
            if (/اسم|name/i.test(cells[0]) && added === 0) return;
            var size = cells.filter(function (c) { return SIZES.indexOf(c.toUpperCase()) >= 0; })[0] || "M";
            var piece = cells.filter(function (c) { return /سكراب|بالطو|كاب/.test(c); })[0] || "سكراب";
            var nm = cells.filter(function (c) { return c !== size && c !== piece; })[0] || "";
            if (!nm) return;
            addRow(nm, piece, size.toUpperCase()); added++;
          });
          if (!added) { addRow("", "", ""); note.textContent = "الملف مفيهوش أسطر واضحة — اكتبهم هنا."; }
          else note.textContent = "اتقرأ " + added + " سطر من الملف.";
        } catch (e) {
          note.textContent = "مش عارفين نقرا الملف ده. جرّب CSV.";
        }
      };
      rd.readAsArrayBuffer(f);
    });
    $("#tfSend").addEventListener("click", function () {
      var org = $("#tfOrg").value.trim(), ph = $("#tfPhone").value.replace(/\s/g, "");
      var err = $("#tfErr"), ok = $("#tfOk"), btn = this;
      var list = $$(".tm-tf-row", rows).map(function (r) {
        return { name: $("[data-n]", r).value.trim(), piece: $("[data-p]", r).value, size: $("[data-s]", r).value };
      }).filter(function (x) { return x.name; });
      var pieces = $$("[data-piece].on").map(function (b) { return b.textContent; });
      if (org.length < 2) { err.textContent = "اكتب اسم المكان."; err.hidden = false; return; }
      if (!/^01[0-9]{9}$/.test(ph)) { err.textContent = "رقم الموبايل لازم ١١ رقم ويبدأ بـ ٠١."; err.hidden = false; return; }
      if (list.length < 1) { err.textContent = "ضيف سطر واحد على الأقل في الكشف."; err.hidden = false; return; }
      err.hidden = true; btn.disabled = true; btn.textContent = "بنبعت…";
      var hpq = $("#tfHp");
      api({ action: "quote", hp: hpq ? hpq.value : "", org: org, phone: ph, pieces: pieces.join(" / "), rows: list, page: location.href })
        .then(function (r) {
          ok.textContent = "وصلنا كشفك ✓ رقم العرض " + (r.quoteNo || "") + " — هنرد عليك بعرض السعر على واتساب.";
          ok.hidden = false; btn.textContent = "اتبعت ✓";
          window.open(waLink("مرحبًا تفصيلة، عرض سعر لفريق " + org + " — كشف " + list.length + " قطعة. رقم العرض " + (r.quoteNo || "")), "_blank");
        })
        .catch(function () {
          err.textContent = "مش عارفين نبعت الكشف دلوقتي. ابعته على واتساب.";
          err.hidden = false; btn.disabled = false; btn.textContent = "اطلب عرض سعر";
        });
    });
  }

  /* ---------------- init ---------------- */
  function init() {
    $("#year").textContent = new Date().getFullYear();
    var fw = $("#footWa"); if (fw) fw.href = waLink("مرحبًا تفصيلة ميديكال 👋");
    var fp = $("#footPhone"); if (fp) fp.textContent = C.phoneDisplay || "";
    window.addEventListener("hashchange", route);
    if (!location.hash) location.hash = "#home";
    route();
    paintCount();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
