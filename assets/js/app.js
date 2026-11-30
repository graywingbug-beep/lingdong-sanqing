/* 灵动三擎 · 新手训练营 交互逻辑 */
(function () {
  "use strict";
  const D = window.LD_DATA;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const LS = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("ld_" + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ld_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  const state = {
    done: LS.get("done", []),
    exam: LS.get("exam", null),
    check: LS.get("check", [])
  };
  const LESSON_IDS = D.lessons.filter(l => l.id.startsWith("l")).map(l => l.id);

  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------- nav + progress ---------- */
  function renderNav() {
    $("#navlinks").innerHTML = D.lessons.map(l => `<a href="#${l.id}" data-nav="${l.id}">${l.nav}</a>`).join("");
  }
  function progress() {
    const done = state.done.filter(x => LESSON_IDS.includes(x)).length;
    const total = LESSON_IDS.length + 1; // + exam
    const examDone = state.exam && state.exam.best >= 8 ? 1 : 0;
    const n = done + examDone;
    $("#pbar").style.width = (n / total * 100) + "%";
    $("#ptxt").textContent = n + "/" + total;
    const pct = Math.round(n / total * 100);
    $("#ring").style.setProperty("--p", pct);
    $("#ringTxt").textContent = pct + "%";
  }
  function markDone(id) {
    if (!state.done.includes(id)) { state.done.push(id); LS.set("done", state.done); }
    progress();
  }

  function initDoneButtons() {
    $$("[data-done]").forEach(b => {
      const id = b.dataset.done;
      if (state.done.includes(id)) { b.textContent = "✅ 已完成"; b.classList.add("gold"); }
      b.addEventListener("click", () => { markDone(id); b.textContent = "✅ 已完成"; toast("本课完成，进度已保存 🎉"); });
    });
  }

  /* ---------- scrollspy ---------- */
  function initSpy() {
    const secs = D.lessons.map(l => document.getElementById(l.id)).filter(Boolean);
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          $$("#navlinks a").forEach(a => a.classList.toggle("active", a.dataset.nav === e.target.id));
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    secs.forEach(s => io.observe(s));
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .05, rootMargin: "0px 0px -8% 0px" });
    $$(".card, .lesson-head").forEach(el => { el.classList.add("reveal"); io.observe(el); });
    // 兜底：2.5 秒后全部显示，避免无滚动/截图/旧浏览器空白
    setTimeout(() => $$(".reveal").forEach(el => el.classList.add("in")), 2500);
  }

  /* ---------- L0 egg ---------- */
  window.LD = window.LD || {};
  window.LD.showEgg = function (mode) {
    const out = $("#eggOut");
    if (mode === "one") {
      out.innerHTML = `<div class="callout bad"><b>全押 A 股：</b>2016-2026 沪深300 年化 3.0%，但波动 18.6%，最大回撤可能超过 −40%。你可能在最低点因为受不了而卖出。</div>`;
    } else {
      out.innerHTML = `<div class="callout good"><b>三个引擎 + 缓冲：</b>同样十年，组合年化 6.06%、波动 5.3%、回撤 −8.14%。不是因为它更会"预测"，而是因为四类资产不同步，互相抵消了一部分波动。</div>`;
    }
  };

  /* ---------- L1 flip cards ---------- */
  function renderFlips() {
    const cards = [
      ["ETF 轮动组合 60%", "在 40 只 ETF 里挑涨得好、波动低的；大盘不好时降仓。", "收益核心，也最复杂"],
      ["黄金 20%", "避险资产；20 日均线在 60 日均线上方才持有。", "与 A 股/美股相关性低"],
      ["美股基金 15%", "长期上涨；跌破 200 日均线换货币。", "弹性大，波动也大"],
      ["现金/短债 5%", "流动性与再平衡缓冲；0 息口径下约拖 0.3pp。", "不是收益来源"]
    ];
    $("#flipCards").innerHTML = cards.map(c => `
      <div class="flip"><div class="flip-inner">
        <div class="face"><h4>${c[0]}</h4><p class="small muted">点击翻面 →</p></div>
        <div class="face back"><h4>${c[0]}</h4><p class="small">${c[1]}</p><p class="small" style="color:var(--gold)">${c[2]}</p></div>
      </div></div>`).join("");
    $$("#flipCards .flip").forEach(f => f.addEventListener("click", () => f.classList.toggle("on")));
  }

  /* ---------- L1 match game ---------- */
  function renderMatch() {
    const pairs = [
      ["ETF 轮动组合", "低波 + 动量轮动，A 股核心"],
      ["黄金", "避险，与股债低相关"],
      ["美股基金", "长期增长，200 日线过滤"],
      ["现金/短债", "流动性缓冲，不是收益来源"]
    ];
    const left = pairs.map((p, i) => `<div class="mitem" data-side="l" data-i="${i}">${p[0]}</div>`);
    const right = pairs.slice().sort(() => Math.random() - .5).map(p => `<div class="mitem" data-side="r" data-i="${pairs.indexOf(p)}">${p[1]}</div>`);
    $("#matchGame").innerHTML = `<div>${left.join("")}</div><div>${right.join("")}</div>`;
    let selL = null, selR = null, ok = 0;
    $$("#matchGame .mitem").forEach(el => el.addEventListener("click", () => {
      if (el.classList.contains("ok")) return;
      const side = el.dataset.side;
      if (side === "l") { if (selL) selL.classList.remove("sel"); selL = el; el.classList.add("sel"); }
      else { if (selR) selR.classList.remove("sel"); selR = el; el.classList.add("sel"); }
      if (selL && selR) {
        if (selL.dataset.i === selR.dataset.i) {
          selL.classList.add("ok"); selR.classList.add("ok"); selL.classList.remove("sel"); selR.classList.remove("sel");
          ok++; selL = selR = null;
          $("#matchMsg").textContent = `已配对 ${ok}/4`;
          if (ok === 4) { $("#matchMsg").textContent = "🏆 全部配对成功！"; toast("配对完成！"); }
        } else {
          const a = selL, b = selR; a.classList.add("bad"); b.classList.add("bad");
          setTimeout(() => { a.classList.remove("bad", "sel"); b.classList.remove("bad", "sel"); }, 350);
          selL = selR = null;
        }
      }
    }));
  }

  /* ---------- L2 allocator ---------- */
  const ALLOC_DEFAULT = [60, 20, 15, 5];
  const ALLOC_META = [
    { k: "f", name: "ETF 轮动组合", color: "#c0392b" },
    { k: "g", name: "黄金", color: "#c9a227" },
    { k: "u", name: "美股", color: "#1f77b4" },
    { k: "c", name: "现金/短债", color: "#2e8b57" }
  ];
  function renderAllocator() {
    const box = $("#allocator");
    box.innerHTML = ALLOC_META.map((m, i) => `
      <div class="slider-row">
        <span>${m.name}</span>
        <input type="range" min="0" max="100" value="${ALLOC_DEFAULT[i]}" data-alloc="${i}">
        <span data-val="${i}">${ALLOC_DEFAULT[i]}%</span>
      </div>`).join("");
    $$("#allocator input").forEach(inp => inp.addEventListener("input", updAlloc));
    updAlloc();
  }
  function updAlloc() {
    const vals = $$("#allocator input").map(i => +i.value);
    vals.forEach((v, i) => { $(`[data-val="${i}"]`).textContent = v + "%"; });
    const sum = vals.reduce((a, b) => a + b, 0);
    $("#sumBar").innerHTML = ALLOC_META.map((m, i) => `<i style="width:${vals[i]}%;background:${m.color}"></i>`).join("");
    const msg = $("#allocMsg");
    if (sum !== 100) {
      msg.innerHTML = `<div class="callout bad">当前合计 <b>${sum}%</b>，请调整到 100%（还差 ${100 - sum > 0 ? 100 - sum : sum - 100}%）。</div>`;
      return;
    }
    const [f, g, u, c] = vals; let tips = [], cls = "good";
    if (f < 50) { tips.push("ETF 轮动组合低于 50%，A 股核心偏弱"); cls = "bad"; }
    if (g > 20) { tips.push("黄金 sleeve 上限 20%；总黄金还要 ≤30%"); cls = "bad"; }
    if (u > 15) { tips.push("美股 sleeve 上限 15%，它是组合最大风险源"); cls = "bad"; }
    if (c < 5) tips.push("现金缓冲低于 5%，再平衡空间不足");
    if (f === 60 && g === 20 && u === 15 && c === 5) { tips = ["✅ 这是推荐配置：60/20/15/5"]; cls = "good"; }
    msg.innerHTML = `<div class="callout ${cls}">${tips.length ? tips.join("；") : "比例合理，但请确认是否符合你的风险承受能力。"}</div>`;
  }
  window.LD.resetAlloc = function () {
    $$("#allocator input").forEach((inp, i) => { inp.value = ALLOC_DEFAULT[i]; });
    updAlloc();
  };

  /* ---------- L3 scope cards ---------- */
  function renderScope() {
    const scopes = [
      ["Scope A（推荐）", "6.06%", "单只 10% 只约束 ETF 轮动组合内 ETF；黄金 20%/美股 15% 是战略配置。", "good"],
      ["全持仓单只 10%", "4.3%–4.7%", "黄金/美股也压到 10%，余额放现金；更保守，但削掉配置意图。", "warn"],
      ["账户单只 10%", "约 3.3%", "按 A 股账户 80%/南向通 20% 分别算 10%，约束最紧。", "bad"]
    ];
    $("#scopeCards").innerHTML = scopes.map(s => `
      <div class="card" style="margin:0">
        <div class="pill ${s[3]}">${s[0]}</div>
        <div style="font-size:30px;font-weight:900;color:var(--navy);margin:8px 0">${s[1]}</div>
        <p class="small muted">${s[2]}</p>
      </div>`).join("");
  }

  /* ---------- L4 checklist ---------- */
  function renderCheck() {
    $("#checklist").innerHTML = D.checklist.map(item => {
      const on = state.check.includes(item.id);
      return `<div class="check ${on ? "done" : ""}" data-cid="${item.id}">
        <input type="checkbox" ${on ? "checked" : ""} id="chk_${item.id}">
        <label for="chk_${item.id}">${item.t}</label></div>`;
    }).join("");
    $$("#checklist input").forEach(inp => inp.addEventListener("change", () => {
      const id = inp.id.replace("chk_", "");
      const row = inp.closest(".check");
      if (inp.checked) { if (!state.check.includes(id)) state.check.push(id); row.classList.add("done"); }
      else { state.check = state.check.filter(x => x !== id); row.classList.remove("done"); }
      LS.set("check", state.check);
    }));
  }
  window.LD.resetCheck = function () { state.check = []; LS.set("check", []); renderCheck(); toast("清单已重置"); };

  /* ---------- L5 vt ---------- */
  function initVT() {
    const r = $("#vtRange");
    function upd() {
      const vol = +r.value;
      const coef = Math.min(1, 8 / vol);
      const pos = Math.round(coef * 20) / 20;
      $("#vtVol").textContent = vol.toFixed(1) + "%";
      $("#vtCoef").textContent = Math.round(coef * 100) + "%";
      $("#vtPos").textContent = Math.round(pos * 100) + "%";
      $("#vtBar").style.width = (pos * 100) + "%";
      $("#vtPos").style.color = pos >= .99 ? "var(--good)" : pos >= .6 ? "var(--gold)" : "var(--bad)";
    }
    r.addEventListener("input", upd); upd();
  }

  /* ---------- L6 tools ---------- */
  function renderTools() {
    const make = (arr, box) => {
      $(box).innerHTML = arr.map(f => `
        <div style="margin:12px 0">
          <div style="font-weight:700;color:var(--navy)">${f.name}</div>
          <div class="code" style="margin:6px 0"><button class="copy">复制</button>${f.code.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</div>
          <div class="small muted">${f.note}</div>
        </div>`).join("");
      $$(box + " .copy").forEach((b, i) => b.addEventListener("click", () => {
        const txt = arr[i].code;
        navigator.clipboard?.writeText(txt).then(() => toast("已复制公式"), () => toast("复制失败，请手动选择"));
      }));
    };
    make(D.tdx, "#tdxList"); make(D.futu, "#futuList");
  }

  /* ---------- L7 scenarios ---------- */
  function renderScenarios() {
    $("#scenarios").innerHTML = D.scenarios.map((s, si) => `
      <div class="scenario">
        <h4>${s.title}</h4>
        <p class="small muted">${s.situation}</p>
        <div data-sc="${si}">${s.options.map((o, oi) => `<button class="choice" data-si="${si}" data-oi="${oi}">${o.text}</button>`).join("")}</div>
        <div class="fb" data-fb="${si}" style="display:none"></div>
      </div>`).join("");
    $$("#scenarios .choice").forEach(b => b.addEventListener("click", () => {
      const si = +b.dataset.si, oi = +b.dataset.oi, s = D.scenarios[si], o = s.options[oi];
      const box = b.parentElement;
      $$("button", box).forEach(x => { x.disabled = true; });
      b.classList.add(o.ok ? "ok" : "no");
      const fb = $(`[data-fb="${si}"]`);
      fb.style.display = "block";
      fb.className = "fb " + (o.ok ? "good" : "bad");
      fb.textContent = (o.ok ? "✅ " : "❌ ") + o.fb;
    }));
  }

  /* ---------- exam ---------- */
  function renderExam() {
    $("#examBox").innerHTML = D.quiz.map((q, i) => `
      <div class="quiz-q">${i + 1}. ${q.q}</div>
      <div data-q="${i}">${q.options.map((o, j) => `<label class="opt" data-q="${i}" data-o="${j}"><input type="radio" name="q${i}" value="${j}" style="display:none"> ${String.fromCharCode(65 + j)}. ${o}</label>`).join("")}</div>`).join("");
    $$("#examBox .opt").forEach(el => el.addEventListener("click", () => {
      const qi = +el.dataset.q;
      $$(`#examBox [data-q="${qi}"].opt`).forEach(x => x.classList.remove("sel"));
      el.classList.add("sel");
    }));
    $("#examResult").innerHTML = "";
  }
  window.LD.submitExam = function () {
    let score = 0, html = "";
    D.quiz.forEach((q, i) => {
      const sel = $(`#examBox .opt[data-q="${i}"].sel`);
      const pick = sel ? +sel.dataset.o : -1;
      const ok = pick === q.answer;
      if (ok) score++;
      if (sel) sel.classList.add(ok ? "correct" : "wrong");
      html += `<div class="small" style="margin:6px 0"><b>第 ${i + 1} 题：</b>${ok ? "✅ 正确" : "❌ 错误（正确答案 " + String.fromCharCode(65 + q.answer) + "）"}<br><span class="muted">${q.explain}</span></div>`;
    });
    const best = state.exam ? Math.max(state.exam.best, score) : score;
    state.exam = { best, last: score }; LS.set("exam", state.exam);
    $("#examResult").innerHTML = `<div class="callout ${score >= 8 ? "good" : "bad"}"><b>得分：${score}/10</b>${score >= 8 ? " · 通过 🎉" : " · 未通过（需 ≥8）"}</div>${html}`;
    if (score >= 8) { toast("结业测验通过！🎓"); }
    progress(); renderBadges();
  };
  window.LD.resetExam = function () { renderExam(); progress(); };

  /* ---------- badges ---------- */
  function renderBadges() {
    const done = state.done.filter(x => LESSON_IDS.includes(x)).length;
    const best = state.exam ? state.exam.best : 0;
    const defs = [
      ["🌱", "起步", "完成 3 节课", done >= 3],
      ["🚀", "半程", "完成 6 节课", done >= 6],
      ["🎓", "结业", "通过测验（≥8）", best >= 8],
      ["🏆", "满分", "测验 10/10", best >= 10]
    ];
    $("#badges").innerHTML = defs.map(d => `<div class="badge ${d[3] ? "earned" : ""}"><div class="em">${d[0]}</div><div class="nm">${d[1]}</div><div class="ds">${d[2]}</div></div>`).join("");
  }

  /* ---------- glossary ---------- */
  function renderGlossary(filter) {
    const q = (filter || "").trim().toLowerCase();
    const list = D.glossary.filter(g => !q || g.t.toLowerCase().includes(q) || g.d.toLowerCase().includes(q) || (g.eg || "").toLowerCase().includes(q));
    $("#glossaryBox").innerHTML = list.map(g => `<div class="gcard"><h4>${g.t}</h4><p>${g.d}</p><p class="small" style="color:var(--gold);margin-top:6px">例：${g.eg}</p></div>`).join("") || `<div class="muted">没有找到，换个词试试。</div>`;
  }

  /* ---------- US leg judge ---------- */
  window.LD.usJudge = function () {
    const ma = +document.getElementById("usMa").value;
    const c = +document.getElementById("usClose").value;
    const st = document.getElementById("usState").value;
    const out = document.getElementById("usOut");
    if (!isFinite(ma) || !isFinite(c) || ma <= 0) { out.className = "callout bad"; out.innerHTML = "请输入有效的 MA200 和收盘价。"; return; }
    const ub = ma * 1.02, lb = ma * 0.98;
    let act = "", cls = "";
    if (c >= lb && c <= ub) {
      act = "价格在中间带内：保持原状态，什么都不做。"; cls = "";
    } else if (st === "out") {
      if (c > ub) { act = "收盘价突破上轨 → <b>次日买入</b>。"; cls = "good"; }
      else { act = "空仓且未到上轨 → 继续空仓。"; cls = ""; }
    } else {
      if (c < lb) { act = "收盘价跌破下轨 → <b>次日赎回</b>，换美元短债/货币。"; cls = "bad"; }
      else { act = "持仓且未破下轨 → 继续持有。"; cls = ""; }
    }
    out.className = "callout " + cls;
    out.innerHTML = `上轨 = <b>${ub.toFixed(2)}</b>　下轨 = <b>${lb.toFixed(2)}</b><br>${act}`;
  };

  /* ---------- downloads ---------- */
  function renderDownloads() {
    $("#downloadsBox").innerHTML = D.downloads.map(d => `
      <div class="dl"><div><div class="nm">${d.name}</div><div class="ds">${d.desc}</div></div>
      <a class="btn primary small" href="${d.file}" download>下载</a></div>`).join("");
  }

  /* ---------- init ---------- */
  function init() {
    renderNav(); renderFlips(); renderMatch(); renderAllocator(); renderScope();
    renderCheck(); initVT(); renderTools(); renderScenarios(); renderExam();
    renderBadges(); renderGlossary(""); renderDownloads();
    initDoneButtons(); initSpy(); initReveal(); progress();
    $("#gsearch").addEventListener("input", e => renderGlossary(e.target.value));
    $("#vtRange").addEventListener("input", () => {});
    // deep link safety
    if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) setTimeout(() => el.scrollIntoView(), 50); }
    // 调试/单节预览：?section=l5 只显示该课
    const sec = new URLSearchParams(location.search).get("section");
    if (sec) {
      const hero = document.querySelector(".hero"); if (hero) hero.style.display = "none";
      document.querySelectorAll("section.lesson").forEach(el => { if (el.id !== sec) el.style.display = "none"; });
    }
  }
  document.addEventListener("DOMContentLoaded", init);
})();
