/* 紫微只调用 iztro 2.6.2 的默认排盘，不改安星。 */
var ZiweiCore = (function () {
  var CELL = { "巳": [1, 1], "午": [2, 1], "未": [3, 1], "申": [4, 1], "辰": [1, 2], "酉": [4, 2], "卯": [1, 3], "戌": [4, 3], "寅": [1, 4], "丑": [2, 4], "子": [3, 4], "亥": [4, 4] };

  function starOf(star) {
    return {
      name: star.name,
      brightness: star.brightness || "",
      mutagen: star.mutagen || ""
    };
  }

  function chart(input) {
    input = input || {};
    if (typeof iztro === "undefined" || !iztro.astro) return { ok: false, error: "紫微库没有载入。" };
    var year = parseInt(input.year, 10);
    var month = parseInt(input.month, 10);
    var day = parseInt(input.day, 10);
    var timeIndex = parseInt(input.timeIndex, 10);
    var gender = input.gender === "男" || input.gender === "male" ? "男" : input.gender === "女" || input.gender === "female" ? "女" : "";
    if (!gender) return { ok: false, error: "请选择性别。" };
    if (!isFinite(year) || !isFinite(month) || !isFinite(day)) return { ok: false, error: "请把出生日期填完整。" };
    if (!(timeIndex >= 0 && timeIndex <= 12)) return { ok: false, error: "请选择出生时辰。" };
    var solar = year + "-" + month + "-" + day;
    var raw;
    try {
      raw = iztro.astro.bySolar(solar, timeIndex, gender, true, "zh-CN");
    } catch (error) {
      return { ok: false, error: "这个日期排不出来：" + error.message };
    }
    var ming = raw.palaces.filter(function (palace) { return palace.name === "命宫"; })[0];
    return {
      ok: true,
      gender: gender,
      solar: raw.solarDate,
      lunar: raw.lunarDate,
      time: raw.time,
      timeRange: raw.timeRange,
      chineseDate: raw.chineseDate,
      fiveElementsClass: raw.fiveElementsClass,
      soul: raw.soul,
      body: raw.body,
      soulBranch: raw.earthlyBranchOfSoulPalace,
      bodyBranch: raw.earthlyBranchOfBodyPalace,
      mingMajor: ming ? ming.majorStars.map(function (star) { return star.name; }).join("") : "",
      palaces: raw.palaces.map(function (palace) {
        var pos = CELL[palace.earthlyBranch] || [1, 1];
        return {
          name: palace.name,
          stem: palace.heavenlyStem,
          branch: palace.earthlyBranch,
          column: pos[0],
          row: pos[1],
          body: !!palace.isBodyPalace,
          major: palace.majorStars.map(starOf),
          minor: palace.minorStars.map(starOf),
          decadal: palace.decadal ? {
            start: palace.decadal.range[0],
            end: palace.decadal.range[1],
            ganZhi: palace.decadal.heavenlyStem + palace.decadal.earthlyBranch
          } : null
        };
      })
    };
  }

  return { chart: chart };
})();
