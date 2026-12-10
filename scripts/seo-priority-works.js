/**
 * 常见经优先名单（CBETA 经号）。
 * 供 build-sitemap.js / build-seo-pages.js 共用：评分时给高分，再取 top 100 第一卷。
 * 增删经目：改这个 Set 后重跑两个构建脚本。
 */
const PRIORITY_WORKS = new Set([
  // 般若部
  "T0235", // 金刚经
  "T0251", // 心经
  "T0220", // 大般若经
  "T0221", // 光赞般若经
  "T0223", // 摩诃般若波罗蜜经
  "T0227", // 小品般若波罗蜜经
  // 法华部
  "T0262", // 妙法莲华经
  "T0263", // 正法华经
  // 华严部
  "T0278", // 大方广佛华严经(60卷)
  "T0279", // 大方广佛华严经(80卷)
  "T0293", // 十地经
  // 宝积部
  "T0310", // 大宝积经
  "T0360", // 佛说无量寿经
  "T0365", // 佛说观无量寿佛经
  "T0366", // 佛说阿弥陀经
  // 涅槃部
  "T0374", // 大般涅槃经
  "T0375", // 大般涅槃经(南本)
  // 大集部
  "T0397", // 大方等大集经
  // 经集部
  "T0412", // 地藏菩萨本愿经
  "T0416", // 大方广十轮经
  "T0417", // 地藏十轮经
  "T0450", // 药师经
  "T0475", // 维摩诘所说经
  "T0480", // 文殊师利所说摩诃般若波罗蜜经
  "T0586", // 佛说无量寿经
  "T0642", // 佛说首楞严三昧经
  "T0665", // 金光明经
  "T0663", // 金光明最胜王经
  "T0784", // 四十二章经
  "T0842", // 圆觉经
  "T0848", // 大毘卢遮那成佛经
  // 阿含部
  "T0001", // 长阿含经
  "T0026", // 中阿含经
  "T0099", // 杂阿含经
  "T0125", // 增一阿含经
  // 本缘部
  "T0152", // 六度集经
  "T0190", // 佛本行集经
  // 律部
  "T1428", // 四分律
  "T1421", // 弥沙塞部五分律
  // 净土
  "T1969A", // 往生论注
  // 禅宗
  "T2007", // 大慧普觉禅师语录
  "T2008", // 圆悟佛果禅师语录
  "T2076", // 景德传灯录
  // 论部
  "T1509", // 大智度论
  "T1564", // 中论
  "T1585", // 成唯识论
  "T1579", // 瑜伽师地论
  "T1558", // 阿毘达磨俱舍论
  "T1666", // 大乘起信论
]);

const TOP_N = 100;

function scoreWork(work) {
  let score = 0;
  if (PRIORITY_WORKS.has(work.cbeta_id)) score += 1000;
  if (work.review_status === "human_reviewed") score += 100;
  if (work.review_status === "ai_reviewed") score += 50;
  if (work.translation_status === "translated") score += 30;
  if (work.translation_status === "translating") score += 10;
  return score;
}

/**
 * 按与历史 sitemap 相同的规则选出 top N 部经（含 first_slug）。
 */
function selectTopWorks(index, limit = TOP_N) {
  const scored = index.works.map((work) => ({ work, score: scoreWork(work) }));
  scored.sort(
    (a, b) => b.score - a.score || a.work.cbeta_id.localeCompare(b.work.cbeta_id),
  );
  return scored.slice(0, limit);
}

module.exports = {
  PRIORITY_WORKS,
  TOP_N,
  scoreWork,
  selectTopWorks,
};
