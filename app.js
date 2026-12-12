// Shared engine for the DM resource pages. Data: data/jobs.json (446 IT offers posted in 2026 on t.me/TechJobsOccean).
// Each page sets window.PAGE = {fixed:{f:"domain"}, sections:[...], filters:[...]}. Every number is computed live from the rows shown.
(async () => {
  const P = window.PAGE;
  const ALL = await (await fetch("../data/jobs.json")).json();
  const base = P.fixed?.f ? ALL.filter((r) => r.f === P.fixed.f) : ALL;
  const $ = (s, el = document) => el.querySelector(s);
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === "class" ? (e.className = v) : k.startsWith("on") ? (e[k] = v) : e.setAttribute(k, v);
    for (const k of kids.flat()) if (k != null) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  };
  const AR = { "Full Stack / Web Developer": "Web / Full Stack", "Not specified": "غير محدد", "On-site": "Sur site", "Hybrid": "Hybride", "Remote": "Full remote", "Junior / Intern": "Junior / Stage", "Senior / Lead": "Senior / Lead", "Other": "Autres" };
  const lab = (x) => AR[x] ?? x;
  const NICE = { "rest api": "REST API", "sql": "SQL", "postgresql": "PostgreSQL", "javascript": "JavaScript", "typescript": "TypeScript", "node.js": "Node.js", "css": "CSS", "html": "HTML", "mysql": "MySQL", "php": "PHP", "c#": "C#", "c++": "C++", "ci/cd": "CI/CD", "power bi": "Power BI", "vue.js": "Vue.js", "next.js": "Next.js", "aws": "AWS", "etl": "ETL", "dax": "DAX", "power query": "Power Query", "r": "R", "erp": "ERP", "crm": "CRM", "dns": "DNS", "vpn": "VPN", "siem": "SIEM", "edr": "EDR", "itil": "ITIL", "xml": "XML", "tcp/ip": "TCP/IP", "nosql": "NoSQL", ".net": ".NET", "sql server": "SQL Server", "ui/ux": "UI/UX", "api": "API", "pl/sql": "PL/SQL", "llm": "LLM", "nlp": "NLP", "gcp": "GCP", "ios": "iOS", "qa": "QA" };
  const nice = (t) => NICE[t] ?? t.replace(/\b\w/g, (c) => c.toUpperCase());
  const LANGS = ["python", "sql", "javascript", "typescript", "java", "c#", "php", "c++", "c", "kotlin", "dart", "swift", "r", "go", "bash", "powershell", "ruby", "scala", "rust", "matlab", "vba", "pl/sql", "objective-c", "perl"];
  const count = (rows, key) => { const m = new Map(); for (const r of rows) for (const v of [].concat(key(r))) m.set(v, (m.get(v) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
  const pct = (n, d) => (d ? (Math.round((n / d) * 1000) / 10) : 0);

  const state = { f: "", y: "", m: "", l: "", q: "", k: "" };
  const filtered = () => base.filter((r) =>
    (!state.f || r.f === state.f) && (!state.y || r.y === state.y) && (!state.m || r.m === state.m) && (!state.l || r.l === state.l) &&
    (!state.k || r.k.includes(state.k)) &&
    (!state.q || (r.t + " " + r.c + " " + r.k.join(" ")).toLowerCase().includes(state.q.toLowerCase())));

  // filters
  const fb = $("#filters");
  const sel = (key, label, opts) => h("label", {}, label, h("select", { onchange: (e) => { state[key] = e.target.value; render(); } }, h("option", { value: "" }, "الكل"), opts.map(([v]) => h("option", { value: v }, lab(v) + (key === "k" ? "" : "")))));
  for (const f of P.filters ?? ["f", "y", "m", "l", "q"]) {
    if (f === "f" && !P.fixed?.f) fb.append(sel("f", "المجال", count(base, (r) => r.f)));
    if (f === "y") fb.append(sel("y", "الولاية", count(base, (r) => r.y)));
    if (f === "m") fb.append(sel("m", "نوع العمل", count(base, (r) => r.m)));
    if (f === "l") fb.append(sel("l", "المستوى", count(base, (r) => r.l)));
    if (f === "k") fb.append(h("label", {}, "تقنية", h("select", { onchange: (e) => { state.k = e.target.value; render(); } }, h("option", { value: "" }, "الكل"), count(base, (r) => r.k).filter(([, n]) => n >= 2).map(([v]) => h("option", { value: v }, nice(v))))));
    if (f === "q") fb.append(h("label", {}, "بحث", h("input", { type: "search", placeholder: "React, Yassir, Data…", oninput: (e) => { state.q = e.target.value; render(); } })));
  }

  const bars = (list, total, { fmt = lab, click, max, unit = "عرض" } = {}) => {
    const top = list[0]?.[1] || 1;
    return h("div", { class: "bars" }, list.slice(0, max ?? list.length).map(([k, n]) =>
      h("div", { class: "b" + (click ? " clk" : ""), onclick: click ? () => click(k) : null },
        h("div", { class: "bl" }, h("span", { class: "lat" }, fmt(k)), h("b", { class: "lat" }, `${pct(n, total)}%`, h("small", {}, ` · ${n} ${unit}`))),
        h("div", { class: "bt" }, h("i", { style: `width:${(n / top) * 100}%` })))));
  };
  const card = (title, sub, body, more) => h("section", { class: "card" }, h("h2", {}, title), sub ? h("p", { class: "note" }, sub) : null, body, more ?? null);
  const expandable = (title, sub, list, total, opts = {}) => {
    const n0 = opts.show ?? 15; let open = false;
    const wrap = h("div");
    const draw = () => { wrap.replaceChildren(bars(list, total, { ...opts, max: open ? list.length : n0 })); };
    draw();
    const btn = list.length > n0 ? h("button", { class: "more", onclick: () => { open = !open; btn.textContent = open ? "أقل" : `شوف الكل (${list.length})`; draw(); } }, `شوف الكل (${list.length})`) : null;
    return card(title, sub, wrap, btn);
  };

  const SECTIONS = {
    kpi: (rows) => {
      const rem = rows.filter((r) => r.m === "Remote").length, hyb = rows.filter((r) => r.m === "Hybrid").length;
      return h("div", { class: "kpis" },
        h("div", { class: "kpi" }, h("b", {}, rows.length), h("span", {}, "عرض عمل")),
        h("div", { class: "kpi" }, h("b", {}, new Set(rows.map((r) => r.c)).size), h("span", {}, "شركة")),
        h("div", { class: "kpi" }, h("b", { class: "lat" }, pct(rem, rows.length) + "%"), h("span", {}, "full remote")),
        h("div", { class: "kpi" }, h("b", { class: "lat" }, pct(hyb, rows.length) + "%"), h("span", {}, "hybride")));
    },
    domains: (rows) => expandable("📊 كل المجالات", "عدد العروض في كل مجال. اضغط على مجال باش تشوف العروض تاعو.", count(rows, (r) => r.f), rows.length, { show: 20, click: (k) => { state.f = state.f === k ? "" : k; syncSel(); render(); } }),
    domainTable: (rows) => {
      const doms = count(rows, (r) => r.f);
      return card("🧩 تفاصيل كل مجال", "لكل مجال: شحال من عرض، النسبة remote/hybride، المستوى، و أكثر 5 تقنيات مطلوبة.",
        h("div", { class: "tw" }, h("table", {}, h("thead", {}, h("tr", {}, ["المجال", "عروض", "Remote", "Hybride", "Senior", "Junior", "أكثر التقنيات"].map((x) => h("th", {}, x)))),
          h("tbody", {}, doms.map(([d, n]) => { const dr = rows.filter((r) => r.f === d); const c = (m) => pct(dr.filter((r) => r.m === m).length, n) + "%";
            return h("tr", {}, h("td", { class: "lat" }, lab(d)), h("td", {}, n), h("td", {}, c("Remote")), h("td", {}, c("Hybrid")),
              h("td", {}, pct(dr.filter((r) => r.l === "Senior / Lead").length, n) + "%"), h("td", {}, pct(dr.filter((r) => r.l === "Junior / Intern").length, n) + "%"),
              h("td", { class: "lat small" }, count(dr, (r) => [...new Set(r.k)]).slice(0, 5).map(([t, k]) => `${nice(t)} ${pct(k, n)}%`).join(" · "))); })))));
    },
    tech: (rows) => expandable("🛠️ كل التقنيات المطلوبة", "النسبة = شحال من عرض ذكر هاذ التقنية.", count(rows, (r) => [...new Set(r.k)]), rows.length, { fmt: nice, show: 25, click: (k) => { state.k = state.k === k ? "" : k; syncSel(); render(); } }),
    langs: (rows) => expandable("💻 لغات البرمجة", "كل لغة و نسبة العروض اللي ذكروها.", count(rows, (r) => [...new Set(r.k)].filter((t) => LANGS.includes(t))), rows.length, { fmt: nice, show: 30, click: (k) => { state.k = state.k === k ? "" : k; syncSel(); render(); } }),
    langsByDomain: (rows) => {
      const top = count(rows, (r) => [...new Set(r.k)].filter((t) => LANGS.includes(t))).slice(0, 8).map(([t]) => t);
      const doms = count(rows, (r) => r.f).filter(([, n]) => n >= 5);
      return card("🧭 اللغات حسب المجال", "نسبة العروض في كل مجال اللي ذكرت كل لغة.",
        h("div", { class: "tw" }, h("table", {}, h("thead", {}, h("tr", {}, h("th", {}, "المجال"), top.map((t) => h("th", { class: "lat" }, nice(t))))),
          h("tbody", {}, doms.map(([d, n]) => { const dr = rows.filter((r) => r.f === d);
            return h("tr", {}, h("td", { class: "lat" }, lab(d)), top.map((t) => { const v = pct(dr.filter((r) => r.k.includes(t)).length, n); return h("td", { class: "heat", style: `--v:${Math.min(v, 60) / 60}` }, v ? v + "%" : "–"); })); })))));
    },
    companies: (rows) => expandable("🏢 كل الشركات", "الشركات اللي حطّو عروض، من الأكثر للأقل. اضغط على شركة باش تشوف العروض تاعها.", count(rows, (r) => r.c), rows.length, { show: 25, click: (k) => { state.q = state.q === k ? "" : k; $("#filters input") && ($("#filters input").value = state.q); render(); } }),
    companyTable: (rows) => {
      const cs = count(rows, (r) => r.c).filter(([, n]) => n >= 2);
      return card("📋 الشركات اللي عندهم 2 عروض ولا أكثر", "واش يحوسو كل شركة: المجالات و التقنيات.",
        h("div", { class: "tw" }, h("table", {}, h("thead", {}, h("tr", {}, ["الشركة", "عروض", "المجالات", "الولاية", "أكثر التقنيات"].map((x) => h("th", {}, x)))),
          h("tbody", {}, cs.map(([c, n]) => { const cr = rows.filter((r) => r.c === c);
            return h("tr", {}, h("td", { class: "lat" }, c), h("td", {}, n), h("td", { class: "lat small" }, count(cr, (r) => r.f).map(([d, k]) => `${lab(d)} (${k})`).join(" · ")),
              h("td", { class: "small" }, count(cr, (r) => r.y).map(([y]) => lab(y)).join("، ")), h("td", { class: "lat small" }, count(cr, (r) => [...new Set(r.k)]).slice(0, 5).map(([t]) => nice(t)).join(" · "))); })))));
    },
    cities: (rows) => expandable("📍 العروض حسب الولاية", "اضغط على ولاية باش تشوف العروض تاعها.", count(rows, (r) => r.y), rows.length, { show: 20, click: (k) => { state.y = state.y === k ? "" : k; syncSel(); render(); } }),
    mode: (rows) => card("🏠 نوع العمل", null, bars(count(rows, (r) => r.m), rows.length)),
    level: (rows) => card("🎓 المستوى المطلوب", "«غير محدد» = العرض ما ذكرش المستوى.", bars(count(rows, (r) => r.l), rows.length)),
    remoteByDomain: (rows) => {
      const doms = count(rows, (r) => r.f);
      const list = doms.map(([d, n]) => [d, rows.filter((r) => r.f === d && r.m === "Remote").length]).filter(([, k]) => k).sort((a, b) => b[1] - a[1]);
      const tot = rows.filter((r) => r.m === "Remote").length;
      return card("🌍 وين كاين الـ full remote؟", `توزيع ${tot} عرض full remote على المجالات.`, bars(list, tot),
        h("div", { class: "tw" }, h("table", {}, h("thead", {}, h("tr", {}, ["المجال", "عروض", "Full remote", "Hybride", "Sur site"].map((x) => h("th", {}, x)))),
          h("tbody", {}, doms.map(([d, n]) => { const dr = rows.filter((r) => r.f === d); const c = (m) => pct(dr.filter((r) => r.m === m).length, n) + "%";
            return h("tr", {}, h("td", { class: "lat" }, lab(d)), h("td", {}, n), h("td", {}, c("Remote")), h("td", {}, c("Hybrid")), h("td", {}, c("On-site"))); })))));
    },
    months: (rows) => card("📅 العروض حسب الشهر (2026)", null, bars(count(rows, (r) => r.d.slice(0, 7)).sort((a, b) => a[0] < b[0] ? -1 : 1), rows.length, { fmt: (m) => m })),
    salaries: (rows) => { const s = rows.filter((r) => r.s); return s.length ? card("💰 العروض اللي ذكرو الراتب", `${s.length} عرض برك ذكرو الراتب.`, h("ul", { class: "sal" }, s.map((r) => h("li", {}, h("b", {}, r.s), " — ", r.t, " · ", r.c)))) : null; },
    offers: (rows) => {
      const wrap = h("div", { class: "offers" }); let n = 30;
      const draw = () => wrap.replaceChildren(...rows.slice(0, n).map((r) => h("a", { class: "of", href: /^https:\/\//.test(r.u) ? r.u : "#", target: "_blank", rel: "noopener" },
        h("div", { class: "ot lat" }, r.t), h("div", { class: "oc" }, `${r.c} · ${lab(r.y)} · ${lab(r.m)} · ${lab(r.l)} · ${r.d}`),
        h("div", { class: "ok lat" }, r.k.slice(0, 8).map((t) => h("span", {}, nice(t)))))),
        rows.length > n ? h("button", { class: "more", onclick: () => { n += 40; draw(); } }, `شوف عروض أخرى (${rows.length - n} باقيين)`) : "");
      draw();
      return card(`📄 العروض (${rows.length})`, "كل عرض بالرابط تاعو في القناة.", wrap);
    },
  };
  const syncSel = () => { const m = { "المجال": "f", "الولاية": "y", "نوع العمل": "m", "المستوى": "l", "تقنية": "k" }; fb.querySelectorAll("label").forEach((l) => { const s = l.querySelector("select"); const k = m[l.firstChild.textContent]; if (s && k) s.value = state[k]; }); };
  const main = $("#main");
  const render = () => {
    const rows = filtered();
    const active = Object.entries(state).filter(([, v]) => v);
    $("#active").replaceChildren(active.length ? h("button", { class: "reset", onclick: () => { for (const k in state) state[k] = ""; fb.querySelectorAll("select,input").forEach((e) => (e.value = "")); render(); } }, "✕ نحّي الفلاتر") : "");
    main.replaceChildren(...P.sections.map((s) => SECTIONS[s](rows)).filter(Boolean));
  };
  render();
})();
