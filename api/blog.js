// 한국장미회 공식 블로그(blog.naver.com/korea-rose) 최신글
//   /api/blog                -> 전체 최신글
//   /api/blog?room=한태호    -> 이름에 「한태호」가 들어간 방(카테고리)의 글만
const { getJson, ymd, send } = require("./_naver.js");
const BLOG = "korea-rose";
const BASE = "https://m.blog.naver.com/api/blogs/" + BLOG;
const REF = "https://m.blog.naver.com/" + BLOG;

module.exports = async function (req, res) {
  try {
    const room = String((req.query && req.query.room) || "").slice(0, 30).trim();
    let categoryNo = 0, roomName = "";
    if (room) {
      const c = await getJson(BASE + "/category-list", REF);
      const hit = ((c.result && c.result.mylogCategoryList) || []).find(function (x) {
        return x.openYN && String(x.categoryName || "").indexOf(room) !== -1;
      });
      if (!hit) return send(res, [], { room: null });   // 아직 방이 없다
      categoryNo = hit.categoryNo; roomName = hit.categoryName;
    }
    const p = await getJson(BASE + "/post-list?categoryNo=" + categoryNo + "&itemCount=24&page=1", REF);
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
    send(res, items, room ? { room: { name: roomName, link: "https://blog.naver.com/PostList.naver?blogId=" + BLOG + "&categoryNo=" + categoryNo } } : null);
  } catch (e) {
    res.status(502).json({ items: [], error: "blog" });
  }
};
