/* 对照用例。浏览器和 Node 都能跑。
 * 不过的项会写明期望和实际，不把失败说成通过。
 */
function runSelfTest() {
  var out = [];
  function check(name, ok, detail) {
    out.push({ name: name, ok: !!ok, detail: detail || "" });
  }
  function eq(name, actual, expected) {
    var ok = actual === expected;
    check(name, ok, ok ? actual : ("期望 " + expected + "，实际 " + actual));
  }

  var qian = GuaLogic.byName("乾");
  var tun = GuaLogic.byName("屯");
  eq("屯的错卦是鼎", GuaLogic.byLines(GuaLogic.cuo(tun.lines)).name, "鼎");
  eq("屯的综卦是蒙", GuaLogic.byLines(GuaLogic.zong(tun.lines)).name, "蒙");
  eq("屯的互卦是剥", GuaLogic.byLines(GuaLogic.hu(tun.lines)).name, "剥");
  eq("屯初爻变是比", GuaLogic.byLines(GuaLogic.bian(tun.lines, 0)).name, "比");
  eq("乾的错卦是坤", GuaLogic.byLines(GuaLogic.cuo(qian.lines)).name, "坤");
  eq("经文是六十四卦", String(ZHOUYI.length), "64");
  eq("乾卦辞有元亨", ZHOUYI[0].guaci.indexOf("元亨") >= 0 ? "yes" : "no", "yes");
  eq("乾九二是见龙在田", ZHOUYI[0].yaos[1].text.indexOf("见龙在田") >= 0 ? "yes" : "no", "yes");
  eq("白话有六十四则或待补位", String(BAIHUA.length), "64");

  var tunTypes = ["少阳", "少阴", "少阴", "少阴", "少阳", "少阴"];
  var tunCast = Liuyao.cast(tunTypes, "甲");
  eq("六爻例一本卦屯", tunCast.ben.name, "屯");
  eq("六爻例一无动爻则变卦仍是屯", tunCast.bian.name, "屯");
  eq("屯在坎宫", tunCast.palace + tunCast.palaceElement, "坎水");
  eq("屯世在二爻", tunCast.rows[1].role, "世");
  eq("屯应在五爻", tunCast.rows[4].role, "应");
  eq("屯初爻纳甲庚子兄弟", tunCast.rows[0].najia + tunCast.rows[0].liuqin, "甲子兄弟".replace("甲", "庚"));
  eq("屯三爻官鬼庚辰", tunCast.rows[2].liuqin + tunCast.rows[2].najia, "官鬼庚辰");
  eq("甲日初爻青龙", tunCast.rows[0].liushen, "青龙");
  eq("甲日上爻玄武", tunCast.rows[5].liushen, "玄武");

  var qianCast = Liuyao.cast(["老阳", "老阳", "老阳", "老阳", "老阳", "老阳"], "甲");
  eq("六爻例二老阳为本卦乾", qianCast.ben.name, "乾");
  eq("六爻皆动变坤", qianCast.bian.name, "坤");
  eq("乾世在上爻", qianCast.rows[5].role, "世");
  eq("乾应在三爻", qianCast.rows[2].role, "应");
  eq("乾宫初爻子孙", qianCast.rows[0].liuqin, "子孙");
  eq("乾宫四爻官鬼", qianCast.rows[3].liuqin, "官鬼");
  eq("三背是老阳", Liuyao.fromCoins([true, true, true]), "老阳");
  eq("三字是老阴", Liuyao.fromCoins([false, false, false]), "老阴");
  eq("二背一字是少阳", Liuyao.fromCoins([true, true, false]), "少阳");
  eq("二字一背是少阴", Liuyao.fromCoins([true, false, false]), "少阴");

  function chuan(dayGan, dayZhi, hour, jiang) {
    var r = Liuren.resolve(dayGan, dayZhi, hour, jiang);
    if (r.error) return "ERR:" + r.error;
    return r.method + " " + r.chuan.map(function (x) { return x.branch; }).join("");
  }
  eq("贼克甲子日午将卯时", chuan("甲", "子", "卯", "午"), "重审 申亥寅");
  eq("涉害甲辰日亥将卯时", chuan("甲", "辰", "卯", "亥"), "涉害 子申辰");
  eq("蒿矢壬辰日巳将寅时", chuan("壬", "辰", "寅", "巳"), "蒿矢 戌丑辰");
  eq("弹射壬申日未将辰时", chuan("壬", "申", "辰", "未"), "弹射 巳申亥");
  eq("昴星阳戊寅日子将申时", chuan("戊", "寅", "申", "子"), "昴星·虎视 丑午酉");
  eq("昴星阴丁亥日卯将子时", chuan("丁", "亥", "子", "卯"), "昴星·冬蛇掩目 午戌寅");
  eq("别责阳丙辰日午将巳时", chuan("丙", "辰", "巳", "午"), "别责 亥午午");
  eq("别责阴辛酉日亥将子时", chuan("辛", "酉", "子", "亥"), "别责 丑酉酉");
  eq("八专阳甲寅日子将卯时", chuan("甲", "寅", "卯", "子"), "八专 丑亥亥");
  eq("八专阴丁未日丑将戌时", chuan("丁", "未", "戌", "丑"), "八专 亥戌戌");
  eq("伏吟甲子", chuan("甲", "子", "子", "子"), "伏吟 寅巳申");
  eq("返吟丁丑", chuan("丁", "丑", "丑", "未"), "返吟·井栏射 亥未丑");
  eq("返吟辛丑", chuan("辛", "丑", "丑", "未"), "返吟·井栏射 亥未辰");
  eq("返吟丁未按八专", chuan("丁", "未", "未", "丑"), "返吟·八专 巳丑丑");
  eq("丙戌日子将酉时重审", chuan("丙", "戌", "酉", "子"), "重审 申亥寅");

  var noble = Liuren.resolve("甲", "子", "卯", "午");
  eq("甲日昼贵在丑", noble.noble.noble, "丑");
  var onZi = noble.sky.filter(function (x) { return x.heaven === "子"; })[0];
  var onChou = noble.sky.filter(function (x) { return x.heaven === "丑"; })[0];
  eq("贵人加天盘丑", onChou.general, "贵人");
  eq("逆布则子为腾蛇", onZi.general, "腾蛇");

  var off = TrueSun.offsetMinutes(2024, 6, 1, 87.6);
  check("乌鲁木齐经度改正约 -127.4 分", Math.abs(off + 127.444) < 0.05, "实际 " + off.toFixed(3));
  var moved = TrueSun.adjust(2024, 6, 1, 10, 0, 87.6);
  eq("10时经改正后落到辰时", String(moved.hour), "7");

  var ec = Solar.fromYmdHms(2005, 12, 23, 8, 37, 0).getLunar().getEightChar();
  eq("八字例一2005-12-23 08:37", ec.toString(), "乙酉 戊子 辛巳 壬辰");
  eq("例一藏干", [ec.getYearHideGan(), ec.getMonthHideGan(), ec.getDayHideGan(), ec.getTimeHideGan()].join("|"), "辛|癸|丙,庚,戊|戊,乙,癸");
  eq("例一十神", [ec.getYearShiShenGan(), ec.getMonthShiShenGan(), ec.getDayShiShenGan(), ec.getTimeShiShenGan()].join(" "), "偏财 正印 日主 伤官");
  eq("例一纳音", [ec.getYearNaYin(), ec.getMonthNaYin(), ec.getDayNaYin(), ec.getTimeNaYin()].join(" "), "泉中水 霹雳火 白蜡金 长流水");
  var yun = ec.getYun(1);
  eq("例一男命起运", yun.getStartYear() + "年" + yun.getStartMonth() + "月" + yun.getStartDay() + "天 " + yun.getStartSolar().toYmd(), "5年4月0天 2011-04-23");

  var ec2 = Solar.fromYmdHms(1981, 1, 29, 23, 37, 0).getLunar().getEightChar();
  eq("八字例二1981-01-29 23:37 晚子时", ec2.toString(), "庚申 己丑 丁未 壬子");
  var yun2 = ec2.getYun(0);
  eq("例二女命起运", yun2.getStartYear() + "年" + yun2.getStartMonth() + "月" + yun2.getStartDay() + "天 " + yun2.getStartSolar().toYmd(), "8年0月20天 1989-02-18");

  var before = Solar.fromYmdHms(2024, 2, 4, 16, 0, 0).getLunar().getEightChar();
  var after = Solar.fromYmdHms(2024, 2, 4, 17, 0, 0).getLunar().getEightChar();
  eq("立春前一年月柱", before.getYear() + before.getMonth(), "癸卯乙丑");
  eq("立春后一年月柱", after.getYear() + after.getMonth(), "甲辰丙寅");

  function jiangOf(y, m, d, h) {
    var lunar = Solar.fromYmdHms(y, m, d, h, 0, 0).getLunar();
    return Liuren.monthGeneral(lunar).jiang;
  }
  eq("大寒后雨水前月将子", jiangOf(2024, 2, 10, 12), "子");
  eq("雨水后月将亥", jiangOf(2024, 2, 20, 12), "亥");
  eq("春分前仍是亥", jiangOf(2024, 3, 20, 10), "亥");
  eq("春分后月将戌", jiangOf(2024, 3, 20, 12), "戌");

  var zw = iztro.astro.bySolar("2000-8-16", 2, "女", true, "zh-CN");
  eq("紫微例一四柱", zw.chineseDate, "庚辰 甲申 丙午 庚寅");
  eq("紫微例一命宫身宫", zw.earthlyBranchOfSoulPalace + zw.earthlyBranchOfBodyPalace, "午戌");
  eq("紫微例一木三局", zw.fiveElementsClass, "木三局");
  var hua = [];
  zw.palaces.forEach(function (p) {
    p.majorStars.concat(p.minorStars).forEach(function (s) {
      if (s.mutagen) hua.push(s.name + s.mutagen);
    });
  });
  hua.sort();
  eq("庚干四化", hua.join(" "), "天同忌 太阳禄 太阴科 武曲权");
  var ming = zw.palaces.filter(function (p) { return p.name === "命宫"; })[0];
  eq("命宫主星紫微", ming.majorStars.map(function (s) { return s.name; }).join(""), "紫微");
  var zwLunar = iztro.astro.byLunar("2000-7-17", 2, "女", false, true, "zh-CN");
  eq("农历七月十七与阳历八月十六同一盘", zwLunar.chineseDate + zwLunar.earthlyBranchOfSoulPalace, zw.chineseDate + zw.earthlyBranchOfSoulPalace);

  var zw2 = iztro.astro.bySolar("1984-2-15", 6, "男", true, "zh-CN");
  eq("紫微例二四柱", zw2.chineseDate, "甲子 丙寅 己卯 庚午");
  eq("紫微例二命身宫", zw2.earthlyBranchOfSoulPalace + zw2.earthlyBranchOfBodyPalace, "申申");
  eq("紫微例二金四局", zw2.fiveElementsClass, "金四局");

  eq("甲子纳音", YiliTables.jiazi()[0].nayin, "海中金");
  eq("甲己合", YiliTables.relationsOfStem("甲").he[0].join(""), "甲己土");

  function pillarsOf(result) {
    var p = result.variants[0].pillars;
    return [p.year.gz, p.month.gz, p.day.gz, p.time ? p.time.gz : "未知"].join(" ");
  }
  function sample(extra) {
    var input = { calendar: "solar", gender: "male", hourUnknown: false, trueSun: false, sect: 2, asOfYear: 2026 };
    Object.keys(extra).forEach(function (key) { input[key] = extra[key]; });
    return BaziCore.chart(input);
  }

  var one = sample({ year: 2005, month: 12, day: 23, hour: 8, minute: 37 });
  eq("核心例一四柱", pillarsOf(one), "乙酉 戊子 辛巳 壬辰");
  eq("核心例一格局", one.variants[0].pattern.name, "正印格");
  eq("核心例一旺衰", one.variants[0].strength.label, "中和");
  eq("核心例一计权", one.variants[0].strength.support + "/" + one.variants[0].strength.drain, "42/42");
  eq("核心例一起运", one.variants[0].dayun.startText, "5年4月0天 2011-04-23");
  var flow2026 = one.variants[0].flows.filter(function (row) { return row.year === 2026; })[0];
  eq("核心例一2026流年", flow2026.gz + " " + flow2026.dayun + " " + flow2026.stemGod, "丙午 丙戌 正官");
  var oneText = BaziText.plain(one);
  eq("核心例一性格句", oneText.indexOf("精细、重辨识、不喜粗糙") >= 0 ? "yes" : "no", "yes");
  eq("核心例一事业句", oneText.indexOf("文书、学习与受庇护的位置") >= 0 ? "yes" : "no", "yes");
  eq("核心例一财运句", oneText.indexOf("财星只见偏财") >= 0 ? "yes" : "no", "yes");
  eq("核心例一不写桃花运", oneText.indexOf("桃花运") >= 0 ? "yes" : "no", "no");

  var two = sample({ year: 1981, month: 1, day: 29, hour: 23, minute: 37, gender: "female" });
  eq("核心例二四柱", pillarsOf(two), "庚申 己丑 丁未 壬子");
  eq("核心例二格局", two.variants[0].pattern.name, "食神格");
  eq("核心例二起运", two.variants[0].dayun.startText, "8年0月20天 1989-02-18");

  eq("节气16:27仍在立春前", pillarsOf(sample({ year: 2024, month: 2, day: 4, hour: 16, minute: 27 })), "癸卯 乙丑 戊戌 庚申");
  eq("节气16:28已过立春", pillarsOf(sample({ year: 2024, month: 2, day: 4, hour: 16, minute: 28 })), "甲辰 丙寅 戊戌 庚申");
  eq("时辰边界06:59", pillarsOf(sample({ year: 2005, month: 12, day: 23, hour: 6, minute: 59 })), "乙酉 戊子 辛巳 辛卯");
  eq("时辰边界07:00", pillarsOf(sample({ year: 2005, month: 12, day: 23, hour: 7, minute: 0 })), "乙酉 戊子 辛巳 壬辰");
  eq("时辰边界09:00", pillarsOf(sample({ year: 2005, month: 12, day: 23, hour: 9, minute: 0 })), "乙酉 戊子 辛巳 癸巳");
  eq("晚子时sect2日柱不进", pillarsOf(sample({ year: 1981, month: 1, day: 29, hour: 23, minute: 0, gender: "female" })), "庚申 己丑 丁未 壬子");
  eq("sect1的23点日柱进一日", pillarsOf(sample({ year: 1981, month: 1, day: 29, hour: 23, minute: 0, gender: "female", sect: 1 })), "庚申 己丑 戊申 壬子");
  eq("午夜后日柱", pillarsOf(sample({ year: 1981, month: 1, day: 30, hour: 0, minute: 0, gender: "female" })), "庚申 己丑 戊申 壬子");

  var leap = sample({ calendar: "lunar", leap: true, year: 2020, month: 4, day: 1, hour: 8, minute: 0 });
  var normalMonth = sample({ calendar: "lunar", leap: false, year: 2020, month: 4, day: 1, hour: 8, minute: 0 });
  eq("农历闰四月初一", pillarsOf(leap), "庚子 辛巳 丙寅 壬辰");
  eq("农历四月初一不同于闰月", pillarsOf(normalMonth), "庚子 庚辰 丙申 壬辰");

  var west = sample({ year: 2005, month: 12, day: 23, hour: 8, minute: 37, trueSun: true, longitude: 87.6 });
  eq("真太阳时经度改正后时柱", west.variants[0].pillars.time.gz, "辛卯");
  check("真太阳时改正约 -129.5 分", Math.abs(west.trueSun.offsetMinutes + 129.512) < 0.05, "实际 " + west.trueSun.offsetMinutes);

  var unknown = sample({ year: 2005, month: 12, day: 23, hourUnknown: true });
  eq("时辰未知不填时柱", unknown.variants[0].pillars.time === null ? "null" : "has", "null");
  eq("时辰未知日柱仍是辛巳", unknown.variants[0].pillars.day.gz, "辛巳");
  eq("普通日未知只有一段", String(unknown.variants.length), "1");
  eq("时辰未知不写起运岁数", unknown.variants[0].dayun.knownStart ? "yes" : "no", "no");
  eq("时辰未知报告写明留空", BaziText.plain(unknown).indexOf("时柱留空") >= 0 ? "yes" : "no", "yes");

  var splitTerm = sample({ year: 2024, month: 2, day: 4, hourUnknown: true });
  eq("立春日未知分成两段", String(splitTerm.variants.length), "2");
  eq("立春日前段", splitTerm.variants[0].pillars.year.gz + splitTerm.variants[0].pillars.month.gz, "癸卯乙丑");
  eq("立春日后段", splitTerm.variants[1].pillars.year.gz + splitTerm.variants[1].pillars.month.gz, "甲辰丙寅");

  var splitZi = sample({ year: 2005, month: 12, day: 23, hourUnknown: true, sect: 1 });
  eq("sect1未知分成两段", String(splitZi.variants.length), "2");
  eq("sect1未知前段日柱", splitZi.variants[0].pillars.day.gz, "辛巳");
  eq("sect1未知后段日柱", splitZi.variants[1].pillars.day.gz, "壬午");

  var missingDay = sample({ year: 2024, month: 2, day: 31, hour: 0, minute: 0 });
  eq("拒绝不存在的公历", missingDay.ok ? "ok" : "no", "no");

  var zwOne = ZiweiCore.chart({ year: 2000, month: 8, day: 16, timeIndex: 2, gender: "女" });
  eq("紫微核心例一四柱", zwOne.ok ? zwOne.chineseDate : zwOne.error, "庚辰 甲申 丙午 庚寅");
  eq("紫微核心例一命身宫", zwOne.soulBranch + zwOne.bodyBranch, "午戌");
  eq("紫微核心例一木三局", zwOne.fiveElementsClass, "木三局");
  eq("紫微核心例一命宫主星", zwOne.mingMajor, "紫微");
  var zwTwo = ZiweiCore.chart({ year: 1984, month: 2, day: 15, timeIndex: 6, gender: "男" });
  eq("紫微核心例二四柱", zwTwo.ok ? zwTwo.chineseDate : zwTwo.error, "甲子 丙寅 己卯 庚午");
  eq("紫微核心例二命身宫", zwTwo.soulBranch + zwTwo.bodyBranch, "申申");
  eq("紫微核心例二金四局", zwTwo.fiveElementsClass, "金四局");

  var heA = sample({ year: 2005, month: 12, day: 23, hour: 8, minute: 37, gender: "male" });
  var heB = sample({ year: 1981, month: 1, day: 29, hour: 23, minute: 37, gender: "female" });
  var he = Hehun.relate(heA, heB);
  var heText = Hehun.plain(he);
  function hasLine(list, piece) {
    return list.some(function (line) { return line.indexOf(piece) >= 0; }) ? "yes" : "no";
  }
  eq("合婚乙庚合", hasLine(he.pairs[0].stemHe, "乙庚合，合化金"), "yes");
  eq("合婚子丑合", hasLine(he.pairs[0].branchHe, "子丑合"), "yes");
  eq("合婚巳申合", hasLine(he.pairs[0].branchHe, "巳申合"), "yes");
  eq("合婚申子辰三合", hasLine(he.pairs[0].sanhe, "申子辰三合水"), "yes");
  eq("合婚巳申相刑", hasLine(he.pairs[0].branchXing, "巳申相刑"), "yes");
  eq("合婚子未相害", hasLine(he.pairs[0].branchHai, "子未相害"), "yes");
  eq("合婚五行火克金", he.pairs[0].element.text, "乙方日主火克甲方日主金。");
  eq("合婚不按生肖断", heText.indexOf("不根据生肖相同或不同判断是否适合") >= 0 ? "yes" : "no", "yes");
  eq("合婚不写适合结婚", heText.indexOf("适合结婚") >= 0 ? "yes" : "no", "no");

  var qianCast = Liuyao.cast(["老阳", "老阳", "老阳", "老阳", "老阳", "老阳"], "甲");
  eq("起卦六老阳本卦乾", qianCast.ben.name, "乾");
  eq("起卦六老阳变卦坤", qianCast.bian.name, "坤");
  eq("起卦乾卦辞元亨", qianCast.ben.guaci.indexOf("元亨") >= 0 ? "yes" : "no", "yes");
  eq("起卦乾初爻潜龙", qianCast.ben.yaos[0].text.indexOf("潜龙勿用") >= 0 ? "yes" : "no", "yes");
  eq("起卦坤卦辞牝马", qianCast.bian.guaci.indexOf("牝马") >= 0 ? "yes" : "no", "yes");
  eq("铜钱三背仍是老阳", Liuyao.fromCoins([true, true, true]), "老阳");

  return out;
}
