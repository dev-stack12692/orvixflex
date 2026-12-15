/* =============================================================
   OrvixCloud, app.js
   Every plan, price and domain lives in DATA and nowhere else.
   ============================================================= */

const DATA = {
  discord: "https://discord.gg/4harSpfZ39",
  minecraft: [
    { plan: "Starter",  ram: "2GB",  cpu: "70%",   disk: "5GB",   price: 25 },
    { plan: "Basic",    ram: "4GB",  cpu: "100%",  disk: "10GB",  price: 50 },
    { plan: "Standard", ram: "6GB",  cpu: "100%",  disk: "10GB",  price: 80 },
    { plan: "Advanced", ram: "8GB",  cpu: "200%",  disk: "20GB",  price: 120 },
    { plan: "Pro",      ram: "12GB", cpu: "200%",  disk: "25GB",  price: 170 },
    { plan: "Premium",  ram: "16GB", cpu: "300%",  disk: "30GB",  price: 250 },
    { plan: "Ultra",    ram: "24GB", cpu: "400%",  disk: "40GB",  price: 350 },
    { plan: "Extreme",  ram: "32GB", cpu: "600%",  disk: "50GB",  price: 450 },
    { plan: "Ultimate", ram: "64GB", cpu: "1000%", disk: "100GB", price: 600 }
  ],
  vps: [
    { plan: "VPS-1", ram: "8GB",  vcore: 2,  storage: "40GB",  ipv4: 1, price: 150 },
    { plan: "VPS-2", ram: "16GB", vcore: 4,  storage: "80GB",  ipv4: 1, price: 200 },
    { plan: "VPS-3", ram: "32GB", vcore: 8,  storage: "160GB", ipv4: 1, price: 450 },
    { plan: "VPS-4", ram: "48GB", vcore: 12, storage: "200GB", ipv4: 1, price: 600 },
    { plan: "VPS-5", ram: "64GB", vcore: 14, storage: "256GB", ipv4: 1, price: 800 }
  ],
  domains: [
    [".site", 200], [".fun", 210], [".shop", 220], [".store", 220], [".lol", 370],
    [".xyz", 380], [".online", 380], [".cloud", 380], [".in", 950], [".org", 1020],
    [".live", 1040], [".net", 2200], [".io", 5020]
  ],
  /* Bot and web hosting plans carry no price on this site yet:
     the quote cards say "price in ticket" instead of a number. */
  bots: [
    { plan: "Bot 360 MB", mem: "360 MB shared", cpu: "30%",  disk: "1 GB"   },
    { plan: "Bot 512 MB", mem: "512 MB shared", cpu: "50%",  disk: "1.5 GB" },
    { plan: "Bot 768 MB", mem: "768 MB shared", cpu: "75%",  disk: "2 GB"   },
    { plan: "Bot 1 GB",   mem: "1 GB shared",   cpu: "100%", disk: "2.5 GB" },
    { plan: "Bot 1.5 GB", mem: "1.5 GB shared", cpu: "150%", disk: "3 GB"   },
    { plan: "Bot 2 GB",   mem: "2 GB shared",   cpu: "200%", disk: "3 GB"   }
  ],
  web: [
    { plan: "Cheap Plan",       disk: "1 GB SSD",  email: "1",         ftp: "1",         mysql: "1",         ssl: "Free SSL" },
    { plan: "Starter Hosting",  disk: "5 GB SSD",  email: "5",         ftp: "2",         mysql: "2",         ssl: "Free SSL" },
    { plan: "Basic Hosting",    disk: "10 GB SSD", email: "10",        ftp: "5",         mysql: "5",         ssl: "Free SSL" },
    { plan: "Business Hosting", disk: "25 GB SSD", email: "25",        ftp: "15",        mysql: "15",        ssl: "Free SSL" },
    { plan: "Premium Hosting",  disk: "50 GB SSD", email: "Unlimited", ftp: "Unlimited", mysql: "Unlimited", ssl: "Free SSL" }
  ]
};

(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DIS = DATA.discord;
  var scrollVal = 0;
  var STORE = "of.cart.v1";

  function q(s, r) { return (r || doc).querySelector(s); }
  function qa(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function rs(n) { return "Rs" + n; }
  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function padR(s, n) { s = String(s); return s.length >= n ? s : s + new Array(n - s.length + 1).join(" "); }
  function padL(s, n) { s = String(s); return s.length >= n ? s : new Array(n - s.length + 1).join(" ") + s; }

  /* ---------------------------------------------------------
     1. Catalogue: one index every renderer reads from
     --------------------------------------------------------- */
  var CAT = {};
  var ORDER = [];

  DATA.minecraft.forEach(function (p, i) {
    var id = "mc-" + i;
    CAT[id] = {
      id: id, cat: "Minecraft", label: "Minecraft " + p.plan, unit: "/mo",
      meta: p.ram + " RAM / " + p.cpu + " CPU / " + p.disk + " disk",
      short: p.ram + " / " + p.cpu + " / " + p.disk,
      price: p.price, plan: p, index: i
    };
    ORDER.push(id);
  });
  DATA.vps.forEach(function (p, i) {
    var id = "vps-" + i;
    CAT[id] = {
      id: id, cat: "VPS", label: p.plan, unit: "/mo",
      meta: p.ram + " RAM / " + p.vcore + " vCore / " + p.storage + " storage / " + p.ipv4 + " IPv4",
      short: p.ram + " / " + p.vcore + " vCore / " + p.storage,
      price: p.price, plan: p, index: i
    };
    ORDER.push(id);
  });
  DATA.domains.forEach(function (d, i) {
    var id = "dom-" + i;
    CAT[id] = {
      id: id, cat: "Domain", label: "Domain " + d[0], unit: "/yr",
      meta: "Registration, 1 year", short: "1 year",
      price: d[1], ext: d[0], index: i
    };
    ORDER.push(id);
  });

  /* ---------------------------------------------------------
     2. Plan cards
     --------------------------------------------------------- */
  function specRow(k, v) {
    var d = el("div");
    d.appendChild(el("dt", null, k));
    d.appendChild(el("dd", null, v));
    return d;
  }

  function planCard(item, delay) {
    var card = el("article", "card");
    card.setAttribute("data-reveal", "");
    card.style.setProperty("--d", Math.min(delay, 260) + "ms");

    card.appendChild(el("span", "snowcap")).setAttribute("aria-hidden", "true");

    var top = el("div", "card-top");
    top.appendChild(el("span", "card-tier", item.cat === "Domain" ? "Domain" : item.cat));
    top.appendChild(el("span", "card-idx", ("0" + (item.index + 1)).slice(-2)));
    card.appendChild(top);

    card.appendChild(el("h3", "card-name", item.cat === "Domain" ? item.ext : item.plan.plan));

    var price = el("div", "card-price");
    price.appendChild(el("b", null, rs(item.price)));
    price.appendChild(el("i", null, item.unit));
    card.appendChild(price);

    var specs = el("dl", "card-specs");
    if (item.cat === "Minecraft") {
      specs.appendChild(specRow("RAM", item.plan.ram));
      specs.appendChild(specRow("CPU", item.plan.cpu));
      specs.appendChild(specRow("Disk", item.plan.disk));
    } else if (item.cat === "VPS") {
      specs.appendChild(specRow("RAM", item.plan.ram));
      specs.appendChild(specRow("vCore", String(item.plan.vcore)));
      specs.appendChild(specRow("Storage", item.plan.storage));
      specs.appendChild(specRow("IPv4", String(item.plan.ipv4)));
    } else {
      specs.appendChild(specRow("Term", "1 year"));
      specs.appendChild(specRow("Check", "In ticket"));
    }
    card.appendChild(specs);

    var add = el("button", "add", item.cat === "Domain" ? "Add to cart" : "Add to cart");
    add.type = "button";
    add.setAttribute("data-add", item.id);
    add.setAttribute("aria-label", "Add " + item.label + " to cart");
    card.appendChild(add);

    return card;
  }

  var mcCards = q("#mcCards");
  if (mcCards) DATA.minecraft.forEach(function (p, i) { mcCards.appendChild(planCard(CAT["mc-" + i], i * 40)); });
  var vpsCards = q("#vpsCards");
  if (vpsCards) DATA.vps.forEach(function (p, i) { vpsCards.appendChild(planCard(CAT["vps-" + i], i * 40)); });
  var domCards = q("#domCards");
  if (domCards) DATA.domains.forEach(function (d, i) { domCards.appendChild(planCard(CAT["dom-" + i], i * 30)); });

  /* Quote cards: bot and web hosting plans, specs only, price agreed in the ticket */
  function quoteCard(kind, p, i, delay) {
    var card = el("article", "card card-quote");
    card.setAttribute("data-reveal", "");
    card.style.setProperty("--d", Math.min(delay, 260) + "ms");

    var cap = el("span", "snowcap");
    cap.setAttribute("aria-hidden", "true");
    card.appendChild(cap);

    var top = el("div", "card-top");
    top.appendChild(el("span", "card-tier", kind));
    top.appendChild(el("span", "card-idx", ("0" + (i + 1)).slice(-2)));
    card.appendChild(top);

    card.appendChild(el("h3", "card-name", p.plan));
    card.appendChild(el("p", "card-quote-chip", "Price in ticket"));

    var specs = el("dl", "card-specs");
    if (kind === "Bot hosting") {
      specs.appendChild(specRow("Memory", p.mem));
      specs.appendChild(specRow("CPU", p.cpu));
      specs.appendChild(specRow("Disk", p.disk));
    } else {
      specs.appendChild(specRow("Storage", p.disk));
      specs.appendChild(specRow("Email", p.email));
      specs.appendChild(specRow("FTP", p.ftp));
      specs.appendChild(specRow("MySQL", p.mysql));
      specs.appendChild(specRow("SSL", p.ssl));
    }
    card.appendChild(specs);

    var ask = el("a", "add", "Ask in Discord");
    ask.href = DIS;
    ask.target = "_blank";
    ask.rel = "noopener";
    ask.setAttribute("data-discord", "");
    ask.setAttribute("aria-label", "Ask about " + p.plan + " on Discord");
    card.appendChild(ask);

    return card;
  }

  var botCards = q("#botCards");
  if (botCards) DATA.bots.forEach(function (p, i) { botCards.appendChild(quoteCard("Bot hosting", p, i, i * 35)); });
  var webCards = q("#webCards");
  if (webCards) DATA.web.forEach(function (p, i) { webCards.appendChild(quoteCard("Web hosting", p, i, i * 35)); });

  /* ---------------------------------------------------------
     3. Spec sheets
     --------------------------------------------------------- */
  function orderCell(label) {
    var td = el("td", "ord");
    var a = el("a", null, "Order");
    a.href = DIS;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Order " + label + " on Discord");
    td.appendChild(a);
    return td;
  }

  var mcBody = q("#mcTable tbody");
  if (mcBody) DATA.minecraft.forEach(function (p, i) {
    var tr = el("tr");
    tr.setAttribute("data-reveal", "");
    tr.style.setProperty("--d", Math.min(i, 10) * 40 + "ms");
    tr.appendChild(el("td", "plan", p.plan));
    tr.appendChild(el("td", null, p.ram));
    tr.appendChild(el("td", null, p.cpu));
    tr.appendChild(el("td", null, p.disk));
    tr.appendChild(el("td", "price", rs(p.price)));
    tr.appendChild(orderCell(p.plan));
    mcBody.appendChild(tr);
  });

  var vpsBody = q("#vpsTable tbody");
  if (vpsBody) DATA.vps.forEach(function (p, i) {
    var tr = el("tr");
    tr.setAttribute("data-reveal", "");
    tr.style.setProperty("--d", Math.min(i, 10) * 40 + "ms");
    tr.appendChild(el("td", "plan", p.plan));
    tr.appendChild(el("td", null, p.ram));
    tr.appendChild(el("td", null, String(p.vcore)));
    var st = el("td", null, p.storage);
    st.appendChild(el("span", "ip-inline", p.ipv4 + " IPv4"));
    tr.appendChild(st);
    tr.appendChild(el("td", "ip", String(p.ipv4)));
    tr.appendChild(el("td", "price", rs(p.price)));
    tr.appendChild(orderCell(p.plan));
    vpsBody.appendChild(tr);
  });

  /* ---------------------------------------------------------
     4. Domain name prefix
     --------------------------------------------------------- */
  var domInput = q("#domInput");
  var domNames = qa("#domCards .card-name");
  if (domInput) {
    domInput.addEventListener("input", function () {
      var v = domInput.value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+/, "");
      if (v !== domInput.value) domInput.value = v;
      domNames.forEach(function (n, i) { n.textContent = v + DATA.domains[i][0]; });
    });
  }
  function domainName() {
    return domInput ? domInput.value.trim() : "";
  }

  qa("[data-discord]").forEach(function (a) { a.href = DIS; });

  /* ---------------------------------------------------------
     5. Cart
     --------------------------------------------------------- */
  var cart = [];
  try {
    var raw = JSON.parse(localStorage.getItem(STORE) || "[]");
    if (Array.isArray(raw)) {
      raw.forEach(function (r) {
        if (r && CAT[r.id] && r.qty > 0) cart.push({ id: r.id, qty: Math.min(99, r.qty | 0), name: r.name || "" });
      });
    }
  } catch (e) { cart = []; }

  var cartEl = q("#cart");
  var scrim = q("#scrim");
  var cartBody = q("#cartBody");
  var cartCount = q("#cartCount");
  var cartItems = q("#cartItems");
  var cartTotal = q("#cartTotal");
  var cartOpenBtn = q("#cartOpen");
  var checkoutBtn = q("#cartCheckout");
  var modal = q("#modal");
  var promptEl = q("#prompt");
  var copyState = q("#copyState");
  var lastFocus = null;

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(cart)); } catch (e) {}
  }
  function count() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function total() { return cart.reduce(function (n, l) { return n + CAT[l.id].price * l.qty; }, 0); }

  function renderCart() {
    cartBody.innerHTML = "";
    if (!cart.length) {
      var empty = el("div", "cart-empty");
      empty.appendChild(el("b", null, "Your cart is empty."));
      empty.appendChild(doc.createTextNode("Add a plan from the Minecraft, VPS or Domains sections."));
      cartBody.appendChild(empty);
    }
    cart.forEach(function (line, i) {
      var item = CAT[line.id];
      var row = el("div", "line");

      var name = el("span", "line-name", line.name ? line.name + item.ext : item.label);
      var meta = el("span", "line-meta", item.meta);
      var price = el("span", "line-price", rs(item.price * line.qty));
      price.appendChild(el("i", null, item.unit));

      var ctl = el("span", "line-ctl");
      var qty = el("span", "qty");
      var minus = el("button", null, "\u2212");
      minus.type = "button";
      minus.setAttribute("aria-label", "One less " + item.label);
      minus.setAttribute("data-dec", String(i));
      var num = el("span", null, String(line.qty));
      var plus = el("button", null, "+");
      plus.type = "button";
      plus.setAttribute("aria-label", "One more " + item.label);
      plus.setAttribute("data-inc", String(i));
      qty.appendChild(minus); qty.appendChild(num); qty.appendChild(plus);

      var rm = el("button", "line-rm", "Remove");
      rm.type = "button";
      rm.setAttribute("data-rm", String(i));

      ctl.appendChild(qty); ctl.appendChild(rm);
      row.appendChild(name); row.appendChild(price); row.appendChild(meta); row.appendChild(ctl);
      cartBody.appendChild(row);
    });

    var n = count(), t = total();
    cartCount.textContent = String(n);
    cartItems.textContent = String(n);
    cartTotal.textContent = rs(t);
    cartOpenBtn.setAttribute("aria-label", "Open cart, " + n + (n === 1 ? " item" : " items"));
    checkoutBtn.disabled = n === 0;
    checkoutBtn.style.opacity = n === 0 ? ".45" : "";
    save();
  }

  function addToCart(id, name) {
    var found = null;
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) found = cart[i];
    if (found) found.qty = Math.min(99, found.qty + 1);
    else cart.push({ id: id, qty: 1, name: name || "" });
    renderCart();
    cartCount.parentNode.classList.add("bump");
    setTimeout(function () { cartCount.parentNode.classList.remove("bump"); }, 260);
  }

  doc.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-add],[data-inc],[data-dec],[data-rm]") : null;
    if (!t) return;
    if (t.hasAttribute("data-add")) {
      var id = t.getAttribute("data-add");
      addToCart(id, CAT[id].cat === "Domain" ? domainName() : "");
      var old = t.textContent;
      t.textContent = "Added";
      t.classList.add("done");
      setTimeout(function () { t.textContent = old; t.classList.remove("done"); }, 1100);
      return;
    }
    if (t.hasAttribute("data-inc")) {
      cart[+t.getAttribute("data-inc")].qty = Math.min(99, cart[+t.getAttribute("data-inc")].qty + 1);
    } else if (t.hasAttribute("data-dec")) {
      var i = +t.getAttribute("data-dec");
      cart[i].qty -= 1;
      if (cart[i].qty < 1) cart.splice(i, 1);
    } else if (t.hasAttribute("data-rm")) {
      cart.splice(+t.getAttribute("data-rm"), 1);
    }
    renderCart();
  });

  function openCart() {
    lastFocus = doc.activeElement;
    cartEl.classList.add("open");
    cartEl.setAttribute("aria-hidden", "false");
    cartOpenBtn.setAttribute("aria-expanded", "true");
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add("open"); });
    doc.body.classList.add("lock");
    q("#cartClose").focus();
  }
  function closeCart() {
    cartEl.classList.remove("open");
    cartEl.setAttribute("aria-hidden", "true");
    cartOpenBtn.setAttribute("aria-expanded", "false");
    scrim.classList.remove("open");
    setTimeout(function () { if (!modal.classList.contains("open")) scrim.hidden = true; }, 320);
    doc.body.classList.remove("lock");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------------------------------------------------------
     6. Order prompt
     --------------------------------------------------------- */
  function buildPrompt() {
    var d = new Date();
    var date = d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    var rule = "----------------------------------------";
    var lines = ["ORVIXCLOUD ORDER", "Date: " + date, "", rule];
    cart.forEach(function (line) {
      var item = CAT[line.id];
      var name = "x" + line.qty + "  " + (line.name ? line.name + item.ext : item.label);
      lines.push(padR(name, 30) + padL(rs(item.price * line.qty), 8));
      lines.push("    " + item.short + (item.cat === "Domain" ? "" : "  per month"));
    });
    lines.push(rule);
    lines.push("Items: " + count());
    lines.push("Total: " + rs(total()));
    lines.push(rule);
    lines.push("");
    lines.push("Server name:");
    lines.push("Discord username:");
    lines.push("Notes:");
    return lines.join("\n");
  }

  function openModal() {
    if (!cart.length) return;
    promptEl.value = buildPrompt();
    copyState.textContent = "";
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    scrim.hidden = false;
    requestAnimationFrame(function () { scrim.classList.add("open"); });
    doc.body.classList.add("lock");
    q("#copyBtn").focus();
  }
  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!cartEl.classList.contains("open")) {
      scrim.classList.remove("open");
      setTimeout(function () { if (!cartEl.classList.contains("open")) scrim.hidden = true; }, 320);
      doc.body.classList.remove("lock");
    }
  }

  function copyPrompt() {
    var text = promptEl.value;
    var done = function () {
      copyState.textContent = "Copied. Now open a ticket and paste it.";
    };
    var fallback = function () {
      promptEl.focus();
      promptEl.select();
      var ok = false;
      try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
      copyState.textContent = ok ? "Copied. Now open a ticket and paste it." : "Select the text above and copy it.";
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  cartOpenBtn.addEventListener("click", openCart);
  q("#cartClose").addEventListener("click", closeCart);
  var openCartSide = q("#openCartSide");
  if (openCartSide) openCartSide.addEventListener("click", openCart);
  checkoutBtn.addEventListener("click", function () { closeCart(); setTimeout(openModal, 180); });
  q("#modalClose").addEventListener("click", closeModal);
  q("#copyBtn").addEventListener("click", copyPrompt);
  scrim.addEventListener("click", function () {
    if (modal.classList.contains("open")) closeModal();
    else closeCart();
  });
  doc.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (modal.classList.contains("open")) closeModal();
    else if (cartEl.classList.contains("open")) closeCart();
  });

  renderCart();

  /* ---------------------------------------------------------
     7. Reveals
     --------------------------------------------------------- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -5% 0px", threshold: 0.08 }) : null;

  function watch(node) {
    if (!io || reduce) { node.classList.add("in"); return; }
    io.observe(node);
  }
  qa("[data-reveal]").forEach(watch);

  /* ---------------------------------------------------------
     8. Header, progress
     --------------------------------------------------------- */
  var topBar = q(".top");
  var pbar = q("#pbar");

  function frame() {
    var y = window.pageYOffset || root.scrollTop;
    var h = root.scrollHeight - window.innerHeight;
    scrollVal = h > 0 ? Math.min(1, Math.max(0, y / h)) : 0;
    if (pbar) pbar.style.width = (scrollVal * 100).toFixed(2) + "%";
    if (topBar) topBar.classList.toggle("slim", y > 40);
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; frame(); });
  }, { passive: true });
  frame();

  /* ---------------------------------------------------------
     9. Boot screen
     --------------------------------------------------------- */
  var bootEl = q("#boot");
  var markEl = q("#bootMark");
  var barEl = q("#bootBar");
  var pctEl = q("#bootPct");
  var booted = false;

  function setPct(p) {
    if (barEl) barEl.style.width = p + "%";
    if (pctEl) pctEl.textContent = (p < 10 ? "0" : "") + Math.round(p);
  }

  function endBoot() {
    if (booted) return;
    booted = true;
    setPct(100);
    root.classList.add("booted");
    try { sessionStorage.setItem("of.boot", "1"); } catch (e) {}
    setTimeout(function () {
      if (bootEl && bootEl.parentNode) bootEl.parentNode.removeChild(bootEl);
    }, 950);
  }

  function scramble(node, text, dur) {
    if (!node) return;
    var chars = "#/\\=+*|<>01X";
    var n = text.length;
    var start = performance.now();
    (function step() {
      var t = Math.min(1, (performance.now() - start) / dur);
      var locked = Math.floor(t * n);
      var out = "";
      for (var i = 0; i < n; i++) out += i < locked ? text.charAt(i) : chars.charAt((Math.random() * chars.length) | 0);
      node.textContent = out;
      if (t < 1) requestAnimationFrame(step);
      else node.textContent = text;
    })();
  }

  if (root.classList.contains("skip-boot") || reduce) {
    booted = true;
    root.classList.add("booted");
    if (bootEl && bootEl.parentNode) bootEl.parentNode.removeChild(bootEl);
  } else {
    scramble(markEl, "ORVIXCLOUD", 900);
    /* 3.2s of counted progress: eased 0-99%, then 100% when it lands */
    var BOOT_MS = 3200;
    var bootStart = performance.now();
    var ticker = setInterval(function () {
      var t = Math.min(1, (performance.now() - bootStart) / BOOT_MS);
      var eased = 1 - Math.pow(1 - t, 2.2);
      setPct(Math.min(99, eased * 100));
      if (t >= 1) clearInterval(ticker);
    }, 55);

    var ready = Promise.all([
      (doc.fonts && doc.fonts.ready) ? doc.fonts.ready.catch(function () {}) : Promise.resolve(),
      Promise.race([threeReady, wait(1200)])
    ]);
    /* the counter always gets its full run, whatever the network does */
    Promise.all([ready, wait(BOOT_MS)]).then(function () {
      clearInterval(ticker);
      setTimeout(endBoot, 80);
    });
    /* hard stop: the page is never held by a slow font or a stalled canvas */
    setTimeout(endBoot, 4200);
  }

  /* ---------------------------------------------------------
     10. Stage: isometric rack in three.js, SVG if WebGL is out
     --------------------------------------------------------- */
  function loadThree() {
    return import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")
      .catch(function () { return null; });
  }
  var threeReady = loadThree();

  function isoRack() {
    var host = q("#stageCanvas");
    if (!host) return;
    var W = 520, H = 400, cx = W / 2, cy = 240, s = 68;
    function pt(x, y, z) { return [cx + (x - z) * 0.866 * s, cy + ((x + z) * 0.5 - y) * s]; }
    function face(points, fill, stroke, sw) {
      return '<polygon points="' + points.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ") +
        '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
    }
    var out = [];
    var Wd = 1.5, Dd = 0.95, h = 0.15, gap = 0.1;
    for (var i = 0; i < 8; i++) {
      var y0 = i * (h + gap), y1 = y0 + h;
      var x0 = -Wd, x1 = Wd, z0 = -Dd, z1 = Dd;
      var accent = i % 2 === 0;
      var stroke = accent ? "#f3d18a" : "rgba(237,235,230,.30)";
      out.push(face([pt(x0, y1, z0), pt(x1, y1, z0), pt(x1, y1, z1), pt(x0, y1, z1)], "rgba(237,235,230,.05)", stroke, accent ? 1.2 : 1));
      out.push(face([pt(x0, y0, z1), pt(x1, y0, z1), pt(x1, y1, z1), pt(x0, y1, z1)], "rgba(237,235,230,.03)", "rgba(237,235,230,.18)", 1));
      out.push(face([pt(x1, y0, z0), pt(x1, y0, z1), pt(x1, y1, z1), pt(x1, y1, z0)], "rgba(237,235,230,.02)", "rgba(237,235,230,.14)", 1));
    }
    var posts = "";
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      var a = pt(c[0] * (Wd + 0.06), 0, c[1] * (Dd + 0.06));
      var b = pt(c[0] * (Wd + 0.06), 8 * (h + gap) - gap, c[1] * (Dd + 0.06));
      posts += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) +
        '" y2="' + b[1].toFixed(1) + '" stroke="rgba(237,235,230,.22)" stroke-width="1"/>';
    });
    host.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" role="img" aria-label="Isometric drawing of a server rack"><g>' +
      posts + out.join("") + "</g></svg>";
  }

  function initRack(THREE) {
    var host = q("#stageCanvas");
    if (!host) return false;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch (e) { return false; }
    if (!renderer || !renderer.getContext()) return false;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
    cam.position.set(3.05, 2.62, 3.95);
    cam.lookAt(-0.02, 1.02, 0);

    var group = new THREE.Group();
    scene.add(group);

    var W = 1.85, H = 0.21, D = 1.15, GAP = 0.145, N = 7;
    var slabMat = new THREE.MeshStandardMaterial({
      color: 0x323e60, metalness: 0.62, roughness: 0.32,
      emissive: 0x0a1220, emissiveIntensity: 0.75
    });
    var postMat = new THREE.MeshStandardMaterial({ color: 0x46527a, metalness: 0.72, roughness: 0.3 });
    var edgeMat = new THREE.LineBasicMaterial({ color: 0xd3c8a8, transparent: true, opacity: 0.5 });
    var accMat = new THREE.LineBasicMaterial({ color: 0xf3d18a, transparent: true, opacity: 0.9 });
    var ledMat = new THREE.MeshBasicMaterial({ color: 0xc02a30 });
    var ledBase = new THREE.Color(0xc02a30);
    var ledHot = new THREE.Color(0xf3d18a);

    for (var i = 0; i < N; i++) {
      var y = i * (H + GAP);
      var geo = new THREE.BoxGeometry(W, H, D);
      var mesh = new THREE.Mesh(geo, slabMat);
      mesh.position.y = y + H / 2;
      group.add(mesh);

      var edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      edges.position.copy(mesh.position);
      group.add(edges);

      var edgeGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-W / 2, H / 2, D / 2),
        new THREE.Vector3(W / 2, H / 2, D / 2)
      ]);
      var accent = new THREE.Line(edgeGeo, accMat);
      accent.position.copy(mesh.position);
      group.add(accent);

      if (i % 2 === 0) {
        var led = new THREE.Mesh(new THREE.BoxGeometry(W * 0.15, 0.03, 0.02), ledMat);
        led.position.set(-W * 0.3, y + H * 0.5, D / 2 + 0.012);
        group.add(led);
        var led2 = new THREE.Mesh(new THREE.BoxGeometry(W * 0.07, 0.03, 0.02), ledMat);
        led2.position.set(-W * 0.06, y + H * 0.5, D / 2 + 0.012);
        group.add(led2);
      }
    }

    var total = N * (H + GAP) - GAP;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.05, total, 0.05), postMat);
      post.position.set(c[0] * (W / 2 + 0.03), total / 2, c[1] * (D / 2 + 0.03));
      group.add(post);
    });

    var baseMat = new THREE.MeshStandardMaterial({ color: 0x1b2130, metalness: 0.5, roughness: 0.6 });
    var base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.24, 0.03, D + 0.24), baseMat);
    base.position.y = -0.015;
    group.add(base);

    /* gold floor rings: slow counter-rotation gives the tower presence */
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xf3d18a, transparent: true, opacity: 0.3 });
    var ringA = new THREE.Mesh(new THREE.TorusGeometry(W * 0.78, 0.007, 8, 72), ringMat);
    ringA.rotation.x = Math.PI / 2; ringA.position.y = -0.035; group.add(ringA);
    var ringB = new THREE.Mesh(new THREE.TorusGeometry(W * 0.98, 0.005, 8, 72), ringMat);
    ringB.rotation.x = Math.PI / 2; ringB.position.y = -0.05; group.add(ringB);

    scene.add(new THREE.AmbientLight(0xffffff, 1.15));
    var key = new THREE.DirectionalLight(0xfff3dc, 3.2);
    key.position.set(5, 9, 7);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xa8b0c4, 1.0);
    fill.position.set(-4, 2.4, 6);
    scene.add(fill);

    var baseSpin = -0.62;
    var curRX = 0, curRY = 0, tRX = 0, tRY = 0;
    var running = false, raf = 0, clock = 0;

    function resize() {
      var w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    resize();

    function render() {
      group.rotation.y = baseSpin + scrollVal * 0.85 + curRY;
      group.rotation.x = -0.04 + curRX;
      renderer.render(scene, cam);
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      clock += 0.016;
      curRX += (tRX - curRX) * 0.055;
      curRY += (tRY - curRY) * 0.055;
      group.position.y = Math.sin(clock * 0.5) * 0.03;
      accMat.opacity = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(clock * 1.6));
      ledMat.color.copy(ledBase).lerp(ledHot, 0.5 + 0.5 * Math.sin(clock * 2.4));
      ringA.rotation.z += 0.0055;
      ringB.rotation.z -= 0.0038;
      ringMat.opacity = 0.22 + 0.14 * (0.5 + 0.5 * Math.sin(clock * 1.1));
      group.rotation.y = baseSpin + scrollVal * 0.85 + curRY + Math.sin(clock * 0.22) * 0.16;
      render();
    }

    function start() {
      if (running || reduce) return;
      running = true;
      loop();
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () { resize(); if (reduce) render(); }).observe(host);
    } else {
      window.addEventListener("resize", function () { resize(); if (reduce) render(); });
    }

    var stage = q("#stage");
    if (stage && !reduce) {
      stage.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        tRY = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
        tRX = ((e.clientY - r.top) / r.height - 0.5) * 0.15;
      }, { passive: true });
      stage.addEventListener("pointerleave", function () { tRX = 0; tRY = 0; });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
      }, { threshold: 0.01 }).observe(host);
    }

    doc.addEventListener("visibilitychange", function () {
      if (doc.hidden) stop();
      else if (host.getBoundingClientRect().bottom > 0) start();
    });
    window.addEventListener("scroll", function () { if (reduce) render(); }, { passive: true });

    render();
    if (!reduce) start();
    return true;
  }

  threeReady.then(function (THREE) {
    var ok = false;
    if (THREE) {
      try { ok = initRack(THREE); } catch (e) { ok = false; }
    }
    if (!ok) isoRack();
  });

})();

/* =============================================================
   v7 additions: sale banner, sidebar rail, scrollspy.
   Runs on every page; every hook is optional.
   ============================================================= */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;

  function q(s) { return doc.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(doc.querySelectorAll(s)); }
  function wide() { return window.matchMedia("(min-width:1180px)").matches; }

  /* ---------- Christmas & New Year sale banner ---------- */
  var salebar = q("#salebar");
  if (salebar) {
    var saleClose = q("#saleClose");
    try {
      if (sessionStorage.getItem("of.sale") === "off") salebar.classList.add("sale-off");
    } catch (e) {}
    if (saleClose) {
      saleClose.addEventListener("click", function () {
        salebar.classList.add("sale-off");
        try { sessionStorage.setItem("of.sale", "off"); } catch (e) {}
      });
    }
  }

  /* ---------- sidebar rail ---------- */
  var rail = q("#rail");
  var menuBtn = q("#menuBtn");
  var railClose = q("#railClose");
  var railScrim = q("#railScrim");

  function cartOpen() {
    var c = q("#cart");
    var m = q("#modal");
    return !!((c && c.classList.contains("open")) || (m && m.classList.contains("open")));
  }
  function openRail() {
    root.classList.add("rail-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    if (rail) rail.setAttribute("aria-hidden", "false");
    if (railScrim) railScrim.hidden = false;
    doc.body.classList.add("lock");
  }
  function closeRail() {
    root.classList.remove("rail-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    if (rail) rail.setAttribute("aria-hidden", wide() ? "false" : "true");
    if (railScrim) {
      setTimeout(function () {
        if (!root.classList.contains("rail-open")) railScrim.hidden = true;
      }, 340);
    }
    if (!cartOpen()) doc.body.classList.remove("lock");
  }

  if (rail) rail.setAttribute("aria-hidden", wide() ? "false" : "true");
  function collapseRail(collapse) {
    root.classList.toggle("rail-collapsed", collapse);
    try { localStorage.setItem("of.rail", collapse ? "closed" : "open"); } catch (e) {}
    if (rail) rail.setAttribute("aria-hidden", collapse ? "true" : "false");
    if (collapse) { root.classList.remove("rail-open"); doc.body.classList.remove("lock"); }
  }

  if (menuBtn) menuBtn.addEventListener("click", function () {
    if (wide()) collapseRail(!root.classList.contains("rail-collapsed"));
    else if (root.classList.contains("rail-open")) closeRail();
    else openRail();
  });
  if (railClose) railClose.addEventListener("click", function () {
    if (wide()) collapseRail(true);
    else closeRail();
  });
  try {
    if (wide() && localStorage.getItem("of.rail") === "closed") collapseRail(true);
  } catch (e) {}
  if (railScrim) railScrim.addEventListener("click", closeRail);
  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("rail-open")) closeRail();
  });
  qa(".rail a").forEach(function (a) {
    a.addEventListener("click", function () { if (!wide()) closeRail(); });
  });

  /* ---------- Our Services accordion ---------- */
  qa(".rail-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });

  /* ---------- scrollspy ---------- */
  var spies = qa("[data-spy]").map(function (a) {
    var id = a.getAttribute("data-spy");
    return { link: a, el: id ? doc.getElementById(id) : null };
  }).filter(function (s) { return s.el; });

  if (spies.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spies.forEach(function (s) {
          s.link.classList.toggle("on", s.el === e.target);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    spies.forEach(function (s) { spy.observe(s.el); });
  }
})();

/* =============================================================
   v7b — dark/light theme toggle, festive parallax.
   ============================================================= */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var KEY = "of.theme";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function q(s) { return doc.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(doc.querySelectorAll(s)); }

  /* ---------- theme ---------- */
  function current() { return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }

  function paint(t) {
    if (t === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    qa("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", t === "light" ? "true" : "false");
      b.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
    });
  }

  function save(t) {
    try { localStorage.setItem(KEY, t); } catch (e) {}
  }

  function swap(t, originEl) {
    if (reduce || !doc.startViewTransition) {
      root.classList.add("theming");
      paint(t);
      save(t);
      setTimeout(function () { root.classList.remove("theming"); }, 480);
      return;
    }
    var r = originEl ? originEl.getBoundingClientRect() : { left: innerWidth / 2, top: 40, width: 0, height: 0 };
    var x = r.left + r.width / 2;
    var y = r.top + r.height / 2;
    var radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = doc.startViewTransition(function () { paint(t); save(t); });
    vt.ready.then(function () {
      doc.documentElement.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + radius + "px at " + x + "px " + y + "px)"] },
        { duration: 560, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(function () {});
  }

  paint(current());
  qa("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      swap(current() === "light" ? "dark" : "light", btn);
    });
  });

  /* ---------- festive parallax ---------- */
  var els = qa("[data-parallax]");
  if (els.length && !reduce) {
    var ticking = false;
    var draw = function () {
      var y = window.pageYOffset || root.scrollTop || 0;
      els.forEach(function (el) {
        var f = parseFloat(el.getAttribute("data-parallax")) || 0.1;
        var sway = parseFloat(el.getAttribute("data-sway")) || 0;
        var x = sway ? Math.sin(y / 560) * sway : 0;
        el.style.transform = "translate3d(" + x.toFixed(1) + "px," + (-y * f).toFixed(1) + "px,0)";
      });
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(draw);
    }, { passive: true });
    window.addEventListener("resize", draw, { passive: true });
    draw();
  }
})();

/* =============================================================
   v8 — low-poly 3D Santa in the fixed festive layer.
   Falls back to the flat SVG if WebGL or the module fails.
   ============================================================= */
(function () {
  "use strict";

  var canvas = document.getElementById("santaCanvas");
  if (!canvas) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js")
    .then(function (THREE) { build(THREE); })
    .catch(function () { /* keep the SVG */ });

  function build(THREE) {
    var W = 180, H = 220, renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    } catch (e) { return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W, H, false);

    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 60);
    cam.position.set(0, 0.35, 6.6);
    cam.lookAt(0, -0.1, 0);

    scene.add(new THREE.HemisphereLight(0xffe9c4, 0x0a1a12, 1.25));
    var key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(2.6, 4.2, 3.4); scene.add(key);
    var rim = new THREE.DirectionalLight(0xff5a5a, 0.85); rim.position.set(-3.2, 1.4, -2.4); scene.add(rim);

    var red = new THREE.MeshStandardMaterial({ color: 0xc42a33, roughness: 0.55 });
    var white = new THREE.MeshStandardMaterial({ color: 0xf7fbff, roughness: 0.85 });
    var skin = new THREE.MeshStandardMaterial({ color: 0xf6c9a8, roughness: 0.8 });
    var black = new THREE.MeshStandardMaterial({ color: 0x1b1f27, roughness: 0.7 });
    var gold = new THREE.MeshStandardMaterial({ color: 0xf3d18a, roughness: 0.35, metalness: 0.55 });

    var santa = new THREE.Group();
    scene.add(santa);

    var torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.74, 0.92, 8, 20), red);
    torso.scale.set(1.06, 1, 0.94);
    torso.position.y = -0.95; santa.add(torso);

    var belt = new THREE.Mesh(new THREE.CylinderGeometry(0.79, 0.79, 0.26, 20), black);
    belt.position.y = -1.02; santa.add(belt);
    var buckle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.09), gold);
    buckle.position.set(0, -1.02, 0.76); santa.add(buckle);

    var hem = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.84, 0.2, 20), white);
    hem.position.y = -1.52; santa.add(hem);

    var head = new THREE.Mesh(new THREE.SphereGeometry(0.54, 24, 20), skin);
    head.position.y = 0.52; head.scale.set(1, 1.02, 0.98); santa.add(head);

    /* beard sits under the eyes and wraps the jaw, so the face stays readable */
    var beard = new THREE.Mesh(new THREE.SphereGeometry(0.5, 22, 18), white);
    beard.scale.set(1.02, 1.12, 0.92);
    beard.position.set(0, -0.02, 0.1); santa.add(beard);

    var mo = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), white);
    mo.scale.set(1.9, 0.62, 0.9); mo.position.set(0, 0.33, 0.46); santa.add(mo);

    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe08a6a, roughness: 0.6 }));
    nose.position.set(0, 0.46, 0.52); santa.add(nose);

    [-0.19, 0.19].forEach(function (x) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), black);
      eye.position.set(x, 0.6, 0.46); santa.add(eye);
      var brow = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.055, 0.06), white);
      brow.position.set(x, 0.71, 0.44); brow.rotation.z = x < 0 ? 0.16 : -0.16; santa.add(brow);
      var cheek = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf0a88f, roughness: 0.7 }));
      cheek.position.set(x * 1.45, 0.45, 0.42); santa.add(cheek);
    });

    var hat = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.0, 22), red);
    hat.position.set(-0.06, 1.45, 0); hat.rotation.z = -0.18; santa.add(hat);
    var band = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.12, 12, 26), white);
    band.rotation.x = Math.PI / 2; band.position.set(-0.03, 0.97, 0); santa.add(band);
    var pom = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 14), white);
    pom.position.set(0.03, 1.94, 0); santa.add(pom);

    function makeArm(side) {
      var g = new THREE.Group();
      g.position.set(0.74 * side, -0.5, 0.02);
      var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.66, 6, 14), red);
      upper.position.y = -0.38; g.add(upper);
      var cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 14), white);
      cuff.position.y = -0.72; g.add(cuff);
      var mitt = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 14), white);
      mitt.position.y = -0.86; g.add(mitt);
      return g;
    }
    var armL = makeArm(-1), armR = makeArm(1);
    armL.rotation.z = 0.42; santa.add(armL);
    armR.rotation.z = -0.62; santa.add(armR);

    [-0.3, 0.3].forEach(function (x) {
      var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.42, 14), black);
      leg.position.set(x, -1.78, 0); santa.add(leg);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.6), black);
      boot.position.set(x, -2.0, 0.12); santa.add(boot);
    });

    santa.scale.setScalar(0.92);
    document.documentElement.classList.add("x3d");

    var start = performance.now();
    var alive = true;
    document.addEventListener("visibilitychange", function () {
      alive = !document.hidden;
      if (alive && !reduce) { start = performance.now() - t * 1000; loop(); }
    });

    var t = 0;
    function frame() {
      var now = performance.now();
      t = (now - start) / 1000;
      santa.position.y = Math.sin(t * 1.6) * 0.05;
      santa.rotation.y = Math.sin(t * 0.45) * 0.3;
      santa.rotation.z = Math.sin(t * 0.9) * 0.02;
      armR.rotation.z = -0.62 + Math.sin(t * 2.6) * 0.40;
      armR.rotation.x = Math.sin(t * 2.6 + 0.8) * 0.12;
      armL.rotation.z = 0.42 + Math.sin(t * 1.6) * 0.08;
      pom.position.y = 1.94 + Math.sin(t * 2.2) * 0.04;
      renderer.render(scene, cam);
    }

    function loop() {
      if (!alive) return;
      frame();
      requestAnimationFrame(loop);
    }

    frame();
    if (!reduce) requestAnimationFrame(loop);
  }
})();

/* =============================================================
   Festive balloons: three drifting balloons in the fixed layer.
   ============================================================= */
(function () {
  "use strict";
  var layer = document.querySelector(".xmas");
  if (!layer) return;

  var BALLOONS = [
    { w: 50, top: "auto", bottom: "30%", left: "1%", p: 0.18, sway: 12, c1: "#ffa7b0", c2: "#b0222b", delay: 0 },
    { w: 52, top: "29%", right: "1.2%", p: 0.30, sway: 18, c1: "#9fe6c0", c2: "#12703c", delay: 1.7 },
    { w: 46, top: "57%", right: "2.6%", p: 0.24, sway: 16, c1: "#ffe9c4", c2: "#b98f2e", delay: 3.2 }
  ];

  var made = [];
  BALLOONS.forEach(function (b, i) {
    var el = document.createElement("div");
    el.className = "xmas-el xmas-balloon";
    el.setAttribute("data-parallax", String(b.p));
    el.setAttribute("data-sway", String(b.sway));
    el.style.width = b.w + "px";
    el.style.top = b.top;
    if (b.left) el.style.left = b.left;
    if (b.right) el.style.right = b.right;
    if (b.bottom) el.style.bottom = b.bottom;

    var gid = "bl" + i;
    el.innerHTML =
      '<svg viewBox="0 0 80 160" role="presentation" focusable="false">' +
        '<defs><radialGradient id="' + gid + '" cx="0.34" cy="0.28" r="0.78">' +
          '<stop offset="0" stop-color="' + b.c1 + '"/><stop offset="0.62" stop-color="' + b.c2 + '"/>' +
          '<stop offset="1" stop-color="#5d0d14"/>' +
        '</radialGradient></defs>' +
        '<path d="M40 88 q10 30 -5 58" fill="none" stroke="rgba(243,209,138,.45)" stroke-width="1.3"/>' +
        '<ellipse cx="40" cy="46" rx="31" ry="38" fill="url(#' + gid + ')"/>' +
        '<ellipse cx="28" cy="28" rx="8" ry="12" fill="#ffffff" opacity="0.3"/>' +
        '<path d="M40 84 l-6 10 h12 z" fill="' + b.c2 + '"/>' +
      '</svg>';

    layer.appendChild(el);
    made.push(el);
    var svg = el.firstChild;
    svg.style.animation = "balloonFloat " + (11 + i * 1.6) + "s ease-in-out infinite";
    svg.style.animationDelay = "-" + b.delay + "s";
  });

  /* No free gutter below this width: keep the layer off the copy entirely. */
  var narrow = window.matchMedia("(max-width: 900px)");
  function sync() {
    var hide = narrow.matches;
    made.forEach(function (el) { el.style.display = hide ? "none" : ""; });
  }
  sync();
  if (narrow.addEventListener) narrow.addEventListener("change", sync);
  else if (narrow.addListener) narrow.addListener(sync);
})();
