// 한국장미회 네이버 카페 최신글 (전체 공개 글만). 글쓴이 이름은 내보내지 않는다.
const { getJson, ymd, send } = require("./_naver.js");
const CLUB = 30647484;

module.exports = async function (req, res) {
  try {
    const d = await getJson(
      "https://apis.naver.com/cafe-web/cafe2/ArticleListV2dot1.json?search.clubid=" + CLUB +
      "&search.queryType=lastArticle&search.page=1&search.perPage=20", "https://cafe.naver.com/korearose");
    const list = (d.message && d.message.result && d.message.result.articleList) || [];
    send(res, list.filter(function (a) { return a.openArticle && !a.blindArticle && !a.restrictMenu; }).map(function (a) {
      return { title: a.subject, date: ymd(a.writeDateTimestamp), menu: a.menuName, link: "https://cafe.naver.com/korearose/" + a.articleId };
    }));
  } catch (e) {
    res.status(502).json({ items: [], error: "cafe" });
  }
};
