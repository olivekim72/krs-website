// ===== 네이버 블로그 · 카페 최신글 =====
// /api/blog , /api/cafe (Vercel 서버 함수)가 공개 글 목록을 읽어 준다.
// 서버 함수가 없거나 네이버가 응답하지 않으면 data/blog.json · data/cafe.json 을, 그것도 없으면 바로가기만 보여준다.
(function () {
  const BLOG_URL = "https://blog.naver.com/korea-rose";
  const CAFE_URL = "https://cafe.naver.com/korearose";

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u, fallback) { return /^https:\/\//.test(u || "") ? u : fallback; }
  function fmt(s) {
    const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || "");
    return m ? m[1] + ". " + Number(m[2]) + ". " + Number(m[3]) + "." : "";
  }
  async function get(api, fallback) {
    for (const url of [api, fallback]) {
      if (!url) continue;
      try {
        const r = await fetch(url);
        if (!r.ok) continue;
        const d = await r.json();
        return Array.isArray(d) ? { items: d } : d;
      } catch (e) { /* 다음 것으로 */ }
    }
    return null;
  }
  function more(url, text) {
    return '<p class="feed-empty"><a href="' + url + '" target="_blank" rel="noopener">' + text + " →</a></p>";
  }
  function blogCard(p) {
    const img = safeUrl(p.image, "");
    return '<a class="feed-card" href="' + esc(safeUrl(p.link, BLOG_URL)) + '" target="_blank" rel="noopener">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : "") +
      '<div class="feed-body"><h3>' + esc(p.title) + "</h3>" +
      (p.summary ? "<p>" + esc(p.summary) + "</p>" : "") +
      '<span class="feed-date">' + fmt(p.date) + "</span></div></a>";
  }

  // 블로그 최신글
  window.loadBlog = async function (id, limit) {
    const box = document.getElementById(id);
    if (!box) return;
    const d = await get("/api/blog", "data/blog.json");
    const items = ((d && d.items) || []).slice(0, limit || 6);
    box.innerHTML = items.length ? items.map(blogCard).join("") : more(BLOG_URL, "한국장미회 블로그에서 보기");
  };

  // 카페 안의 게시판 하나. 게시판이 없거나 글이 없으면 section 을 숨긴 채로 둔다.
  window.loadCafeRoom = async function (sectionId, room, limit) {
    const sec = document.getElementById(sectionId);
    if (!sec) return;
    const d = await get("/api/cafe?room=" + encodeURIComponent(room));
    if (!d || !d.room || !d.items.length) return;
    sec.querySelector(".room-name").textContent = d.room.name;
    sec.querySelector(".room-link").href = safeUrl(d.room.link, CAFE_URL);
    sec.querySelector(".feed-grid").innerHTML = d.items.slice(0, limit || 6).map(blogCard).join("");
    sec.hidden = false;
  };

  // 카페 최신글
  window.loadCafePosts = async function (id, limit) {
    const box = document.getElementById(id);
    if (!box) return;
    const d = await get("/api/cafe", "data/cafe.json");
    const items = ((d && d.items) || []).slice(0, limit || 5);
    box.innerHTML = items.length ? items.map(function (p) {
      return '<a class="cafe-item" href="' + esc(safeUrl(p.link, CAFE_URL)) + '" target="_blank" rel="noopener">' +
        '<img class="cafe-logo" src="images/logo.png" alt="">' +
        '<span class="cafe-title">' + esc(p.title) + "</span>" +
        '<span class="cafe-date">' + fmt(p.date) + " ›</span></a>";
    }).join("") : more(CAFE_URL, "네이버 카페에서 보기");
  };
})();
