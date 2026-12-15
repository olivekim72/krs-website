// 네이버 공개 글 목록 읽기 (서버에서만 실행). 로그인.비밀번호를 쓰지 않고, 누구나 보는 목록만 읽는다.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)";

async function getJson(url, referer) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 7000);
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA, Referer: referer }, signal: ctl.signal });
    if (!res.ok) throw new Error("naver " + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function ymd(ms) {
  // 한국 시각 기준 YYYY-MM-DD
  const d = new Date(Number(ms) + 9 * 3600 * 1000);
  return isNaN(d) ? "" : d.toISOString().slice(0, 10);
}

function send(res, items, extra) {
  res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=86400");
  res.status(200).json(Object.assign({ items: items }, extra || {}));
}

module.exports = { getJson, ymd, send };
