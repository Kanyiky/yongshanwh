/* 八字计算。只调用 lunar-javascript 与 TrueSun，不生成干支。
 * 解释层在 bazi-text.js，只读这里的结构化结果。
 */
var BaziCore = (function () {
  var GAN = "甲乙丙丁戊己庚辛壬癸";
  var ZHI = "子丑寅卯辰巳午未申酉戌亥";
  var GAN_W = { "甲": "木", "乙": "木", "丙": "火", "丁": "火", "戊": "土", "己": "土", "庚": "金", "辛": "金", "壬": "水", "癸": "水" };
  var HIDE_W = [8, 4, 2];
  var STEM_W = 10;
  var USEFUL = { "正官": 1, "七杀": 1, "正印": 1, "偏印": 1, "食神": 1, "伤官": 1, "正财": 1, "偏财": 1 };
  var LU = { "甲": "寅", "乙": "卯", "丙": "巳", "丁": "午", "戊": "巳", "己": "午", "庚": "申", "辛": "酉", "壬": "亥", "癸": "子" };
  var REN = { "甲": "卯", "乙": "辰", "丙": "午", "丁": "未", "戊": "午", "己": "未", "庚": "酉", "辛": "戌", "壬": "子", "癸": "丑" };
  var JIAZI = (function () {
    var list = [];
    for (var i = 0; i < 60; i++) list.push(GAN.charAt(i % 10) + ZHI.charAt(i % 12));
    return list;
  })();

  function fail(message) {
    return { ok: false, error: message };
  }

  function pad(n) {
    n = String(n);
    return n.length < 2 ? "0" + n : n;
  }

  function num(value) {
    if (value === "" || value === null || value === undefined) return NaN;
    return parseInt(value, 10);
  }

  function validSolar(year, month, day) {
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    var dt = new Date(Date.UTC(year, month - 1, day));
    return dt.getUTCFullYear() === year && dt.getUTCMonth() === month - 1 && dt.getUTCDate() === day;
  }

  function fmtMin(minute) {
    return pad(Math.floor(minute / 60)) + ":" + pad(minute % 60);
  }

  function emptyElements() {
    return { "木": 0, "火": 0, "土": 0, "金": 0, "水": 0 };
  }

  function addElement(bag, gan, weight) {
    var el = GAN_W[gan];
    if (el) bag[el] += weight;
  }

  function pillarFrom(ec, which) {
    var gan = ec["get" + which + "Gan"]();
    var zhi = ec["get" + which + "Zhi"]();
    return {
      gz: ec["get" + which](),
      gan: gan,
      zhi: zhi,
      hide: [].concat(ec["get" + which + "HideGan"]()),
      hideGod: [].concat(ec["get" + which + "ShiShenZhi"]()),
      stemGod: ec["get" + which + "ShiShenGan"](),
      nayin: ec["get" + which + "NaYin"](),
      wuxing: ec["get" + which + "WuXing"]()
    };
  }

  function scoreElements(pillars) {
    var bag = emptyElements();
    ["year", "month", "day", "time"].forEach(function (key) {
      var p = pillars[key];
      if (!p) return;
      addElement(bag, p.gan, STEM_W);
      p.hide.forEach(function (gan, index) {
        addElement(bag, gan, HIDE_W[index] || 2);
      });
    });
    return bag;
  }

  function strengthOf(dayEl, elements) {
    var shengWo = { "木": "水", "火": "木", "土": "火", "金": "土", "水": "金" };
    var keWo = { "木": "金", "火": "水", "土": "木", "金": "火", "水": "土" };
    var woSheng = { "木": "火", "火": "土", "土": "金", "金": "水", "水": "木" };
    var woKe = { "木": "土", "火": "金", "土": "水", "金": "木", "水": "火" };
    var support = elements[dayEl] + elements[shengWo[dayEl]];
    var drain = elements[woSheng[dayEl]] + elements[woKe[dayEl]] + elements[keWo[dayEl]];
    var total = support + drain;
    var ratio = total ? support / total : 0;
    var label = ratio >= 0.58 ? "偏旺" : ratio <= 0.42 ? "偏弱" : "中和";
    return { label: label, support: support, drain: drain, ratio: ratio };
  }

  function patternOf(month, day) {
    var monthGod = month.stemGod;
    var mainHide = month.hide[0];
    var mainGod = month.hideGod[0];
    if (USEFUL[monthGod]) {
      return {
        name: monthGod + "格",
        god: monthGod,
        basis: "月干" + month.gan + "对日主" + day.gan + "的十神是" + monthGod + "，月干十神属于财官印食伤，直接取格。"
      };
    }
    if (USEFUL[mainGod]) {
      return {
        name: mainGod + "格",
        god: mainGod,
        basis: "月干十神是" + monthGod + "，不取。改看月支" + month.zhi + "本气" + mainHide + "，十神是" + mainGod + "。"
      };
    }
    if (LU[day.gan] === month.zhi) {
      return {
        name: "建禄格",
        god: "比肩",
        basis: "月支" + month.zhi + "是日主" + day.gan + "的禄。月干与月支本气都不是财官印食伤。"
      };
    }
    if (REN[day.gan] === month.zhi) {
      return {
        name: "月刃格",
        god: "劫财",
        basis: "月支" + month.zhi + "是日主" + day.gan + "的羊刃。月干与月支本气都不是财官印食伤。"
      };
    }
    return {
      name: "比劫格",
      god: monthGod,
      basis: "月干十神是" + monthGod + "，月支本气十神是" + mainGod + "，都不是财官印食伤，月支也不是禄或羊刃。"
    };
  }

  function scan(pillars, names) {
    var places = [];
    var where = { year: "年", month: "月", day: "日", time: "时" };
    ["year", "month", "day", "time"].forEach(function (key) {
      var p = pillars[key];
      if (!p) return;
      if (names[p.stemGod]) places.push(where[key] + "干" + p.gan + p.stemGod);
      p.hide.forEach(function (gan, index) {
        if (names[p.hideGod[index]]) places.push(where[key] + "支藏干" + gan + p.hideGod[index]);
      });
    });
    return places;
  }

  function starBag(places) {
    var zheng = false;
    var pian = false;
    places.forEach(function (place) {
      if (place.indexOf("正财") >= 0 || place.indexOf("正官") >= 0) zheng = true;
      if (place.indexOf("偏财") >= 0 || place.indexOf("七杀") >= 0) pian = true;
    });
    return { places: places, zheng: zheng, pian: pian };
  }

  function forwardOf(yearGan, gender) {
    var yang = GAN.indexOf(yearGan) % 2 === 0;
    var man = gender === "male";
    return (yang && man) || (!yang && !man);
  }

  function sequenceFromMonth(monthGz, forward) {
    var idx = JIAZI.indexOf(monthGz);
    var steps = [];
    for (var step = 1; step <= 8; step++) {
      var offset = forward ? idx + step : idx - step;
      offset %= 60;
      if (offset < 0) offset += 60;
      steps.push({ gz: JIAZI[offset], startYear: null, endYear: null, startAge: null, endAge: null });
    }
    return steps;
  }

  function yearGz(year) {
    return Solar.fromYmdHms(year, 7, 1, 12, 0, 0).getLunar().getEightChar().getYear();
  }

  function flowRows(dayGan, asOfYear, lookup) {
    var rows = [];
    for (var year = asOfYear; year < asOfYear + 10; year++) {
      var found = lookup(year);
      if (!found) {
        rows.push({ year: year, gz: "", dayun: "", stemGod: "", missing: true });
      } else {
        rows.push({
          year: year,
          gz: found.gz,
          dayun: found.dayun,
          stemGod: LunarUtil.SHI_SHEN[dayGan + found.gz.charAt(0)] || "",
          missing: false
        });
      }
    }
    return rows;
  }

  function buildVariant(year, month, day, hour, minute, sect, label, hourUnknown, gender, asOfYear) {
    var solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    ec.setSect(sect);
    var pillars = {
      year: pillarFrom(ec, "Year"),
      month: pillarFrom(ec, "Month"),
      day: pillarFrom(ec, "Day"),
      time: hourUnknown ? null : pillarFrom(ec, "Time")
    };
    var elements = scoreElements(pillars);
    var dayEl = GAN_W[pillars.day.gan];
    var jie = lunar.getPrevJie();
    var genderCode = gender === "male" ? 1 : 0;
    var dayun;
    var flows;
    if (hourUnknown) {
      var forward = forwardOf(pillars.year.gan, gender);
      dayun = {
        knownStart: false,
        forward: forward,
        startText: "",
        steps: sequenceFromMonth(pillars.month.gz, forward)
      };
      flows = flowRows(pillars.day.gan, asOfYear, function (flowYear) {
        return { gz: yearGz(flowYear), dayun: "" };
      });
    } else {
      var yun = ec.getYun(genderCode);
      dayun = {
        knownStart: true,
        forward: yun.isForward(),
        startText: yun.getStartYear() + "年" + yun.getStartMonth() + "月" + yun.getStartDay() + "天 " + yun.getStartSolar().toYmd(),
        steps: yun.getDaYun().filter(function (item) { return item.getGanZhi(); }).map(function (item) {
          return {
            gz: item.getGanZhi(),
            startYear: item.getStartYear(),
            endYear: item.getEndYear(),
            startAge: item.getStartAge(),
            endAge: item.getEndAge()
          };
        })
      };
      flows = flowRows(pillars.day.gan, asOfYear, function (flowYear) {
        var found = null;
        yun.getDaYun().forEach(function (item) {
          item.getLiuNian().forEach(function (ln) {
            if (ln.getYear() === flowYear) found = { gz: ln.getGanZhi(), dayun: item.getGanZhi() || "起运前" };
          });
        });
        return found;
      });
    }
    return {
      label: label,
      lunarText: lunar.toString(),
      jieNote: "上一节：" + jie.getName() + " " + jie.getSolar().toYmdHms() + "。年柱、月柱按节气。",
      pillars: pillars,
      elements: elements,
      strength: strengthOf(dayEl, elements),
      pattern: patternOf(pillars.month, pillars.day),
      wealth: starBag(scan(pillars, { "正财": 1, "偏财": 1 })),
      spouse: starBag(scan(pillars, gender === "male" ? { "正财": 1, "偏财": 1 } : { "正官": 1, "七杀": 1 })),
      dayun: dayun,
      flows: flows
    };
  }

  function splitDay(year, month, day, sect, gender, asOfYear) {
    var cuts = [0];
    var reasons = {};
    if (sect === 1) {
      cuts.push(23 * 60);
      reasons[23 * 60] = "23点";
    }
    var table = Solar.fromYmdHms(year, month, day, 12, 0, 0).getLunar().getJieQiTable();
    Object.keys(table).forEach(function (name) {
      var term = table[name];
      if (!term || !term.getYear) return;
      if (term.getYear() !== year || term.getMonth() !== month || term.getDay() !== day) return;
      var second = term.getSecond ? term.getSecond() : 0;
      var flip = term.getHour() * 60 + term.getMinute() + (second > 0 ? 1 : 0);
      if (flip > 0 && flip < 1440) {
        cuts.push(flip);
        reasons[flip] = name;
      }
    });
    cuts.push(1440);
    cuts = cuts.filter(function (value, index, all) { return all.indexOf(value) === index; });
    cuts.sort(function (a, b) { return a - b; });
    var variants = [];
    for (var i = 0; i < cuts.length - 1; i++) {
      var start = cuts[i];
      var end = cuts[i + 1] - 1;
      if (end < start) continue;
      var label = cuts.length === 2 ? "这一日" : fmtMin(start) + "–" + fmtMin(end) + (reasons[start] ? "（" + reasons[start] + "起）" : "");
      variants.push(buildVariant(year, month, day, Math.floor(start / 60), start % 60, sect, label, true, gender, asOfYear));
    }
    return variants;
  }

  function chart(input) {
    input = input || {};
    var warnings = [];
    var hourUnknown = !!input.hourUnknown;
    var sect = input.sect === 1 ? 1 : 2;
    var calendar = input.calendar === "lunar" ? "lunar" : "solar";
    var gender = input.gender === "female" ? "female" : input.gender === "male" ? "male" : "";
    if (!gender) return fail("请选择性别。");
    var year = num(input.year);
    var month = num(input.month);
    var day = num(input.day);
    var hour = hourUnknown ? 0 : num(input.hour);
    var minute = hourUnknown ? 0 : num(input.minute);
    if (!isFinite(year) || !isFinite(month) || !isFinite(day)) return fail("请把出生日期填完整。");
    if (!hourUnknown && (!isFinite(hour) || !isFinite(minute))) return fail("请填写出生时间，或勾选出生时辰未知。");
    if (!hourUnknown && (hour < 0 || hour > 23 || minute < 0 || minute > 59)) return fail("出生时间超出范围。");
    if (month < 1 || month > 12) return fail("月份超出范围。");
    var asOfYear = num(input.asOfYear);
    if (!isFinite(asOfYear)) asOfYear = new Date().getFullYear();

    var solarY = year;
    var solarM = month;
    var solarD = day;
    var solarH = hour;
    var solarMin = minute;
    var calendarNote = "";

    if (calendar === "lunar") {
      var lunarMonth = input.leap ? -Math.abs(month) : month;
      try {
        var converted = Lunar.fromYmdHms(year, lunarMonth, day, hourUnknown ? 12 : hour, hourUnknown ? 0 : minute, 0).getSolar();
        solarY = converted.getYear();
        solarM = converted.getMonth();
        solarD = converted.getDay();
        solarH = hourUnknown ? 0 : converted.getHour();
        solarMin = hourUnknown ? 0 : converted.getMinute();
      } catch (error) {
        return fail("这个农历日期排不出来：" + error.message);
      }
      calendarNote = "农历" + (input.leap ? "闰" : "") + year + "年" + month + "月" + day + "日"
        + (hourUnknown ? "，时辰未知，按正午换到公历 " : "换算公历 ")
        + solarY + "-" + pad(solarM) + "-" + pad(solarD)
        + (hourUnknown ? "。时柱仍为空。" : " " + pad(solarH) + ":" + pad(solarMin) + "。四柱按这个公历。");
    } else {
      if (!validSolar(year, month, day)) return fail("公历日期不存在。");
      calendarNote = "公历 " + year + "-" + pad(month) + "-" + pad(day)
        + (hourUnknown ? "，时辰未知。" : " " + pad(hour) + ":" + pad(minute) + "。");
    }

    var trueSun = { applied: false, offsetMinutes: null, longitude: null, note: "" };
    if (input.trueSun && hourUnknown) {
      warnings.push("时辰未知，无法做真太阳时改正。这一盘不改正经度。");
    } else if (input.trueSun) {
      var longitude = parseFloat(input.longitude);
      if (!isFinite(longitude) || longitude < -180 || longitude > 180) return fail("真太阳时需要出生地东经，范围是 -180 到 180。");
      var adjusted = TrueSun.adjust(solarY, solarM, solarD, solarH, solarMin, longitude);
      if (!validSolar(adjusted.year, adjusted.month, adjusted.day)) return fail("真太阳时改正后的日期无效。");
      trueSun = {
        applied: true,
        offsetMinutes: adjusted.offsetMinutes,
        longitude: longitude,
        note: "真太阳时按东八区钟点计算：北京时间 +（东经 " + longitude + " − 120）× 4 分钟 + 均时差。改正 "
          + adjusted.offsetMinutes.toFixed(1) + " 分钟，四柱改用 "
          + adjusted.year + "-" + pad(adjusted.month) + "-" + pad(adjusted.day) + " "
          + pad(adjusted.hour) + ":" + pad(adjusted.minute) + "。"
      };
      solarY = adjusted.year;
      solarM = adjusted.month;
      solarD = adjusted.day;
      solarH = adjusted.hour;
      solarMin = adjusted.minute;
    }

    var variants = hourUnknown
      ? splitDay(solarY, solarM, solarD, sect, gender, asOfYear)
      : [buildVariant(solarY, solarM, solarD, solarH, solarMin, sect, pad(solarH) + ":" + pad(solarMin), false, gender, asOfYear)];

    if (hourUnknown && variants.length > 1) {
      warnings.push("这一日的年柱、月柱或日柱并不整天相同。下面按时间段分列，不合成一张盘，也不补时柱。");
    } else if (hourUnknown) {
      warnings.push("出生时辰未知。时柱留空，不用默认时辰。依赖时柱的分析和大运起运岁数都不写成定论。");
    }

    var name = String(input.name || "").replace(/\s+/g, " ").trim();
    if (name.length > 24) name = name.slice(0, 24);

    return {
      ok: true,
      name: name,
      gender: gender,
      genderLabel: gender === "male" ? "男" : "女",
      hourUnknown: hourUnknown,
      sect: sect,
      asOfYear: asOfYear,
      calendarNote: calendarNote,
      trueSun: trueSun,
      warnings: warnings,
      variants: variants
    };
  }

  return { chart: chart };
})();
