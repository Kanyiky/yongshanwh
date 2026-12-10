/* 双人合婚只比较两张已排出的八字。不看生肖是否相同，也不给适合与否。 */
var Hehun = (function () {
  var GAN_W = { "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土", "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水" };
  var SHENG = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" };
  var KE = { "木": "土", "火": "金", "土": "水", "金": "木", "水": "火" };
  var STEM_HE = [["甲", "己", "土"], ["乙", "庚", "金"], ["丙", "辛", "水"], ["丁", "壬", "木"], ["戊", "癸", "火"]];
  var STEM_CHONG = [["甲", "庚"], ["乙", "辛"], ["丙", "壬"], ["丁", "癸"]];
  var BRANCH_HE = [["子", "丑"], ["寅", "亥"], ["卯", "戌"], ["辰", "酉"], ["巳", "申"], ["午", "未"]];
  var BRANCH_CHONG = [["子", "午"], ["丑", "未"], ["寅", "申"], ["卯", "酉"], ["辰", "戌"], ["巳", "亥"]];
  var BRANCH_HAI = [["子", "未"], ["丑", "午"], ["寅", "巳"], ["卯", "辰"], ["申", "亥"], ["酉", "戌"]];
  var XING_PAIR = [["子", "卯"], ["寅", "巳"], ["巳", "申"], ["寅", "申"], ["丑", "戌"], ["戌", "未"], ["丑", "未"]];
  var SAN = [["申", "子", "辰", "水"], ["寅", "午", "戌", "火"], ["亥", "卯", "未", "木"], ["巳", "酉", "丑", "金"]];
  var SELF_XING = { "辰": 1, "午": 1, "酉": 1, "亥": 1 };
  var WHERE = { year: "年", month: "月", day: "日", time: "时" };

  function charsOf(variant, part) {
    var list = [];
    ["year", "month", "day", "time"].forEach(function (key) {
      var pillar = variant.pillars[key];
      if (!pillar) return;
      list.push({ char: pillar[part], where: WHERE[key] + (part === "gan" ? "干" : "支") });
    });
    return list;
  }

  function matchPair(left, right, table, textOf) {
    var found = [];
    left.forEach(function (a) {
      right.forEach(function (b) {
        table.forEach(function (row) {
          if ((a.char === row[0] && b.char === row[1]) || (a.char === row[1] && b.char === row[0])) {
            found.push("甲方" + a.where + a.char + "与乙方" + b.where + b.char + "，" + textOf(row, a, b));
          }
        });
      });
    });
    return found;
  }

  function elementLine(dayA, dayB) {
    var elA = GAN_W[dayA];
    var elB = GAN_W[dayB];
    var line;
    if (elA === elB) line = "双方日主都是" + elA + "。五行关系取比和。";
    else if (SHENG[elA] === elB) line = "甲方日主" + elA + "生乙方日主" + elB + "。";
    else if (SHENG[elB] === elA) line = "乙方日主" + elB + "生甲方日主" + elA + "。";
    else if (KE[elA] === elB) line = "甲方日主" + elA + "克乙方日主" + elB + "。";
    else line = "乙方日主" + elB + "克甲方日主" + elA + "。";
    return { text: line, basis: "甲方日干" + dayA + "，乙方日干" + dayB + "。" };
  }

  function sanhe(branchesA, branchesB) {
    var lines = [];
    SAN.forEach(function (group) {
      var need = group.slice(0, 3);
      var fromA = need.filter(function (zhi) { return branchesA.some(function (item) { return item.char === zhi; }); });
      var fromB = need.filter(function (zhi) { return branchesB.some(function (item) { return item.char === zhi; }); });
      var union = {};
      fromA.concat(fromB).forEach(function (zhi) { union[zhi] = 1; });
      if (Object.keys(union).length === 3 && fromA.length && fromB.length) {
        lines.push(need.join("") + "三合" + group[3] + "。甲方有" + fromA.join("") + "，乙方有" + fromB.join("") + "。");
      }
    });
    return lines;
  }

  function selfXing(branchesA, branchesB) {
    var lines = [];
    Object.keys(SELF_XING).forEach(function (zhi) {
      var a = branchesA.some(function (item) { return item.char === zhi; });
      var b = branchesB.some(function (item) { return item.char === zhi; });
      if (a && b) lines.push("双方都有" + zhi + "，" + zhi + zhi + "自刑。");
    });
    return lines;
  }

  function onePair(variantA, variantB, labelA, labelB) {
    var stemsA = charsOf(variantA, "gan");
    var stemsB = charsOf(variantB, "gan");
    var branchesA = charsOf(variantA, "zhi");
    var branchesB = charsOf(variantB, "zhi");
    return {
      label: labelA + " / " + labelB,
      pillarsA: [variantA.pillars.year.gz, variantA.pillars.month.gz, variantA.pillars.day.gz, variantA.pillars.time ? variantA.pillars.time.gz : "时未知"],
      pillarsB: [variantB.pillars.year.gz, variantB.pillars.month.gz, variantB.pillars.day.gz, variantB.pillars.time ? variantB.pillars.time.gz : "时未知"],
      element: elementLine(variantA.pillars.day.gan, variantB.pillars.day.gan),
      stemHe: matchPair(stemsA, stemsB, STEM_HE, function (row) { return row[0] + row[1] + "合，合化" + row[2]; }),
      stemChong: matchPair(stemsA, stemsB, STEM_CHONG, function (row) { return row[0] + row[1] + "冲"; }),
      branchHe: matchPair(branchesA, branchesB, BRANCH_HE, function (row) { return row[0] + row[1] + "合"; }),
      branchChong: matchPair(branchesA, branchesB, BRANCH_CHONG, function (row) { return row[0] + row[1] + "冲"; }),
      branchXing: matchPair(branchesA, branchesB, XING_PAIR, function (row) { return row[0] + row[1] + "相刑"; }).concat(selfXing(branchesA, branchesB)),
      branchHai: matchPair(branchesA, branchesB, BRANCH_HAI, function (row) { return row[0] + row[1] + "相害"; }),
      sanhe: sanhe(branchesA, branchesB)
    };
  }

  function relate(chartA, chartB) {
    if (!chartA || !chartA.ok) return { ok: false, error: chartA && chartA.error ? "甲方：" + chartA.error : "甲方排盘失败。" };
    if (!chartB || !chartB.ok) return { ok: false, error: chartB && chartB.error ? "乙方：" + chartB.error : "乙方排盘失败。" };
    var pairs = [];
    chartA.variants.forEach(function (variantA) {
      chartB.variants.forEach(function (variantB) {
        var labelA = chartA.variants.length > 1 ? "甲方 " + (variantA.label || "") : "甲方";
        var labelB = chartB.variants.length > 1 ? "乙方 " + (variantB.label || "") : "乙方";
        pairs.push(onePair(variantA, variantB, labelA, labelB));
      });
    });
    return {
      ok: true,
      nameA: chartA.name,
      nameB: chartB.name,
      hourUnknownA: chartA.hourUnknown,
      hourUnknownB: chartB.hourUnknown,
      pairs: pairs
    };
  }

  function blockLines(title, list) {
    var lines = [title];
    if (!list.length) lines.push("无");
    list.forEach(function (line) { lines.push(line); });
    return lines;
  }

  function plain(result) {
    if (!result || !result.ok) return result && result.error ? result.error : "合婚排不出来。";
    var lines = ["庸善文化 · 双人合婚", "不根据生肖相同或不同判断是否适合。合冲刑害只列出双方干支对得上的项。"];
    if (result.hourUnknownA || result.hourUnknownB) lines.push("有一方时辰未知时，时柱不参与比较。");
    result.pairs.forEach(function (pair, index) {
      lines.push("—— 对照 " + (index + 1) + " " + pair.label);
      lines.push("甲方四柱 " + pair.pillarsA.join(" "));
      lines.push("乙方四柱 " + pair.pillarsB.join(" "));
      lines.push("五行");
      lines.push(pair.element.text);
      lines.push("依据：" + pair.element.basis);
      blockLines("天干合", pair.stemHe).forEach(function (line) { lines.push(line); });
      blockLines("天干冲", pair.stemChong).forEach(function (line) { lines.push(line); });
      blockLines("地支六合", pair.branchHe).forEach(function (line) { lines.push(line); });
      blockLines("地支三合", pair.sanhe).forEach(function (line) { lines.push(line); });
      blockLines("地支冲", pair.branchChong).forEach(function (line) { lines.push(line); });
      blockLines("地支刑", pair.branchXing).forEach(function (line) { lines.push(line); });
      blockLines("地支害", pair.branchHai).forEach(function (line) { lines.push(line); });
    });
    lines.push("结果属传统文化解释体系，非科学预测。");
    return lines.join("\n");
  }

  return { relate: relate, plain: plain };
})();
