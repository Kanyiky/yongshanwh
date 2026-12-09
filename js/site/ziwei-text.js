/* 紫微短句只按已经排出的宫位和主星查表。 */
var ZiweiText = (function () {
  var PALACE = {
    "命宫": "命宫看本人的气质和一生的格局。",
    "兄弟": "兄弟宫看兄弟手足和同辈。",
    "夫妻": "夫妻宫看婚姻和配偶。",
    "子女": "子女宫看子女、晚辈，也兼看创作。",
    "财帛": "财帛宫看钱从哪里来、怎么用。",
    "疾厄": "疾厄宫看身体。",
    "迁移": "迁移宫看外出、交际，以及别人看到的自己。",
    "仆役": "仆役宫看朋友、下属和合作的人。",
    "官禄": "官禄宫看事业和职位。",
    "田宅": "田宅宫看家宅、产业和居住。",
    "福德": "福德宫看精神上的享受和福分。",
    "父母": "父母宫看父母、长辈和文书。"
  };
  var STAR = {
    "紫微": "紫微是北斗帝星。固定句：取中心与统摄。",
    "天机": "天机是南斗智星。固定句：取谋划与变动。",
    "太阳": "太阳是日星。固定句：取光明与外显。",
    "武曲": "武曲是财星。固定句：取决断与实务。",
    "天同": "天同是福星。固定句：取和缓与享受。",
    "廉贞": "廉贞是次桃花。固定句：取管束与是非。",
    "天府": "天府是南斗令星。固定句：取库藏与稳定。",
    "太阴": "太阴是富星。固定句：取内敛与积蓄。",
    "贪狼": "贪狼是桃花。固定句：取欲望与多才。",
    "巨门": "巨门是暗星。固定句：取口舌与辨析。",
    "天相": "天相是印星。固定句：取辅佐与衣食。",
    "天梁": "天梁是荫星。固定句：取庇佑与化解。",
    "七杀": "七杀是将星。固定句：取开创与孤克。",
    "破军": "破军是耗星。固定句：取破旧与变动。"
  };

  function notes(chart) {
    var list = [];
    chart.palaces.forEach(function (palace) {
      list.push({
        text: PALACE[palace.name] || palace.name,
        basis: "iztro 把" + palace.name + "排在" + palace.stem + palace.branch + "。"
      });
      if (!palace.major.length) {
        list.push({ text: palace.name + "无主星。", basis: "该宫 majorStars 为空，不另借对宫主星写句子。" });
      }
      palace.major.forEach(function (star) {
        list.push({
          text: STAR[star.name] || star.name,
          basis: star.name + "在" + palace.name + (star.brightness ? "，亮度" + star.brightness : "") + (star.mutagen ? "，化" + star.mutagen : "") + "。"
        });
      });
    });
    return list;
  }

  return { notes: notes, PALACE: PALACE, STAR: STAR };
})();
