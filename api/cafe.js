// 한국장미회 네이버 카페 최신글 (전체 공개 글만). 글쓴이 이름은 내보내지 않는다.
//   /api/cafe                -> 전체 최신글
//   /api/cafe?room=한태호    -> 이름에 「한태호」가 들어간 게시판의 글만
const { getJson, ymd, send } = require("./_naver.js");
const CLUB = 30647484;
const API = "https://apis.naver.com/cafe-web/cafe2/";
const REF = "https://cafe.naver.com/korearose";

module.exports = async function (req, res) {
  try {
    const room = String((req.query && req.query.room) || "").slice(0, 30).trim();
    let menu = null;
    if (room) {
      const m = await getJson(API + "SideMenuList.json?cafeId=" + CLUB, REF);
      menu = ((m.message && m.message.result && m.message.result.menus) || []).find(function (x) {
        return x.menuType === "B" && String(x.menuName || "").indexOf(room) !== -1;
      });
      if (!menu) return send(res, [], { room: null });   // 아직 게시판이 없다
    }
    const d = await getJson(API + "ArticleListV2dot1.json?search.clubid=" + CLUB + "&search.queryType=lastArticle&search.page=1&search.perPage=20" +
      (menu ? "&search.menuid=" + menu.menuId : ""), REF);
    const list = (d.message && d.message.result && d.message.result.articleList) || [];
    const items = list.filter(function (a) { return a.openArticle && !a.blindArticle && !a.restrictMenu; }).map(function (a) {
      return { title: a.subject, date: ymd(a.writeDateTimestamp), menu: a.menuName, link: REF + "/" + a.articleId };
    });
    send(res, items, menu ? { room: { name: menu.menuName, link: "https://cafe.naver.com/f-e/cafes/" + CLUB + "/menus/" + menu.menuId } } : null);
  } catch (e) {
    res.status(502).json({ items: [], error: "cafe" });
  }
};
