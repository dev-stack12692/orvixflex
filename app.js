/* ---- Edit plans and prices here. Nothing else needs to change. ---- */
const DATA = {
  discord: "https://discord.gg/DyBkPZarz3",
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
  ]
};
/* ------------------------------------------------------------------- */

(function () {
  var rs = function (n) { return "Rs" + n; };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function cell(text, cls) { return el("td", cls, text); }
  function orderCell(label) {
    var td = el("td", "order");
    var a = el("a", "btn", "Order");
    a.href = DATA.discord;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Order " + label + " on Discord");
    td.appendChild(a);
    return td;
  }

  var mc = document.querySelector("#mc-table tbody");
  DATA.minecraft.forEach(function (p) {
    var tr = el("tr");
    tr.appendChild(cell(p.plan, "plan"));
    tr.appendChild(cell(p.ram));
    tr.appendChild(cell(p.cpu));
    tr.appendChild(cell(p.disk));
    tr.appendChild(cell(rs(p.price), "price"));
    tr.appendChild(orderCell(p.plan));
    mc.appendChild(tr);
  });

  var vps = document.querySelector("#vps-table tbody");
  DATA.vps.forEach(function (p) {
    var tr = el("tr");
    tr.appendChild(cell(p.plan, "plan"));
    tr.appendChild(cell(p.ram));
    tr.appendChild(cell(String(p.vcore)));
    var st = cell(p.storage);
    st.appendChild(el("span", "ip-inline", p.ipv4 + " IPv4")); /* shown on phones only */
    tr.appendChild(st);
    tr.appendChild(cell(String(p.ipv4), "ip"));
    tr.appendChild(cell(rs(p.price), "price"));
    tr.appendChild(orderCell(p.plan));
    vps.appendChild(tr);
  });

  var grid = document.getElementById("dom-grid");
  var input = document.getElementById("dom-input");
  var labels = [];
  DATA.domains.forEach(function (d) {
    var a = el("a", "dom");
    a.href = DATA.discord;
    a.target = "_blank";
    a.rel = "noopener";
    var name = el("span", "dname", d[0]);
    a.appendChild(name);
    a.appendChild(el("span", "dprice", rs(d[1])));
    grid.appendChild(a);
    labels.push({ node: name, ext: d[0] });
  });

  input.addEventListener("input", function () {
    var v = input.value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/^-+/, "");
    var changed = v !== input.value;
    if (changed) input.value = v;
    labels.forEach(function (l) { l.node.textContent = (v || "") + l.ext; });
  });

  document.querySelectorAll("[data-discord]").forEach(function (a) {
    a.href = DATA.discord;
  });
})();
