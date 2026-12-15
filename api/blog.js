// 한국장미회 공식 블로그(blog.naver.com/korea-rose) 최신글
const { getJson, ymd, send } = require("./_naver.js");
const BLOG = "korea-rose";
const BASE = "https://m.blog.naver.com/api/blogs/" + BLOG;
const REF = "https://m.blog.naver.com/" + BLOG;

module.exports = async function (req, res) {
  try {
    const p = await getJson(BASE + "/post-list?categoryNo=0&itemCount=24&page=1", REF);
    const items = ((p.result && p.result.items) || [])
      .filter(function (x) { return !x.notOpen && !x.postBlocked && !x.buddyOpen && !x.bothBuddyOpen; })
      .map(function (x) {
        return {
          title: x.titleWithInspectMessage || "",
          summary: String(x.briefContents || "").slice(0, 140),
          date: ymd(x.addDate),
          room: x.categoryName || "",
          image: x.thumbnailUrl || (x.thumbnailList && x.thumbnailList[0] && x.thumbnailList[0].encodedThumbnailUrl) || "",
          link: "https://blog.naver.com/" + BLOG + "/" + x.logNo,
        };
      });
    send(res, items);
  } catch (e) {
    res.status(502).json({ items: [], error: "blog" });
  }
};
