// 무료 Supabase 는 한동안 쓰지 않으면 멈춘다. 하루 한 번(vercel.json crons) 공개 글을 한 줄 읽어 깨워 둔다.
const fs = require("fs");
const path = require("path");

module.exports = async function (req, res) {
  try {
    const src = fs.readFileSync(path.join(process.cwd(), "js/config.js"), "utf8");
    const url = src.match(/SUPABASE_URL:\s*"([^"]+)"/)[1];
    const key = src.match(/SUPABASE_ANON_KEY:\s*"([^"]+)"/)[1];
    const r = await fetch(url + "/rest/v1/site_contents?select=id&limit=1", { headers: { apikey: key, Authorization: "Bearer " + key } });
    res.setHeader("Cache-Control", "no-store");
    res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch (e) {
    res.status(502).json({ ok: false });
  }
};
