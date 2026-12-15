// ===== 활동일지 =====
// data/activities.json 을 그린다. 글 하나의 주소: gallery.html#a-2026-03-06
(function () {
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(s) {
    const p = s.split("-");
    return p[0] + "년 " + Number(p[1]) + "월 " + Number(p[2]) + "일";
  }
  // 하루가 아닌 활동은 when 에 「5월」, 「9월 16일 · 10월 20일」처럼 적는다
  function day(a) { return a.when ? a.date.slice(0, 4) + "년 " + esc(a.when) : fmt(a.date); }
  async function load() {
    const r = await fetch("data/activities.json");
    if (!r.ok) throw new Error(r.status);
    return (await r.json()).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
  }
  function card(a) {
    const photos = (a.photos || []).map(function (p) {
      return '<a class="act-photo" href="' + esc(p.src) + '" target="_blank"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy"></a>';
    }).join("");
    return '<article class="act-card" id="a-' + esc(a.id) + '">' +
      '<p class="act-meta"><span class="event-tag">' + esc(a.category) + "</span> " + day(a) + (a.place ? " · " + esc(a.place) : "") + "</p>" +
      "<h3>" + esc(a.title) + "</h3><p>" + esc(a.summary) + "</p>" +
      (photos ? '<div class="act-photos">' + photos + "</div>" : "") +
      (/^https:\/\//.test(a.blog_url || "") ? '<p><a class="text-link" href="' + esc(a.blog_url) + '" target="_blank" rel="noopener">블로그에서 자세히 보기 →</a></p>' : "") +
      "</article>";
  }

  window.loadActivities = async function (id) {
    const box = document.getElementById(id);
    if (!box) return;
    let all;
    try { all = await load(); } catch (e) { box.innerHTML = '<p class="feed-empty">활동일지를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p>'; return; }
    const uniq = function (f) { return all.map(f).filter(function (v, i, arr) { return arr.indexOf(v) === i; }); };
    const state = { year: "", category: "" };
    const row = function (key, label, values) {
      return '<div class="chip-row act-filter" role="group" aria-label="' + label + '">' + [""].concat(values).map(function (v) {
        return '<button type="button" class="chip" data-key="' + key + '" data-value="' + esc(v) + '">' + (v ? esc(v) + (key === "year" ? "년" : "") : label + " 전체") + "</button>";
      }).join("") + "</div>";
    };
    box.innerHTML = row("year", "연도", uniq(function (a) { return a.date.slice(0, 4); })) +
      row("category", "분류", uniq(function (a) { return a.category; })) +
      '<p class="act-count" aria-live="polite"></p><div class="act-list"></div>';
    function draw() {
      const rows = all.filter(function (a) {
        return (!state.year || a.date.indexOf(state.year) === 0) && (!state.category || a.category === state.category);
      });
      box.querySelector(".act-count").textContent = "활동 " + rows.length + "건";
      box.querySelector(".act-list").innerHTML = rows.map(card).join("") || '<p class="feed-empty">해당하는 활동이 없습니다.</p>';
      box.querySelectorAll(".chip").forEach(function (b) { b.setAttribute("aria-pressed", String(state[b.dataset.key] === b.dataset.value)); });
    }
    box.addEventListener("click", function (e) {
      const b = e.target.closest(".chip");
      if (b) { state[b.dataset.key] = b.dataset.value; draw(); }
    });
    function jump() {
      if (location.hash.indexOf("#a-") !== 0) return;
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el) el.scrollIntoView();
    }
    draw(); jump();
    window.addEventListener("hashchange", function () { state.year = state.category = ""; draw(); jump(); });
  };

  window.loadRecentActivities = async function (id, n) {
    const box = document.getElementById(id);
    if (!box) return;
    try {
      box.innerHTML = (await load()).slice(0, n).map(function (a) {
        return '<a class="feed-card" href="gallery.html#a-' + esc(a.id) + '"><div class="feed-body"><span class="event-tag">' + esc(a.category) + "</span><h3>" + esc(a.title) +
          "</h3><p>" + esc(a.summary) + '</p><span class="feed-date">' + day(a) + "</span></div></a>";
      }).join("");
    } catch (e) { box.innerHTML = '<p class="feed-empty"><a href="gallery.html">활동일지 보기 →</a></p>'; }
  };
})();
