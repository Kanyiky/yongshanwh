/* 解释只查固定短句。句子不引用未算出的干支，也不写吉凶故事。 */
var BaziText = (function () {
  var DAY = {
    "甲": "日主甲，阳木。性格只取这一句：取直、向上、不喜屈曲。",
    "乙": "日主乙，阴木。性格只取这一句：能屈伸、随势、重持续。",
    "丙": "日主丙，阳火。性格只取这一句：外向、明快、喜表达。",
    "丁": "日主丁，阴火。性格只取这一句：内敛、精细、重持续的热度。",
    "戊": "日主戊，阳土。性格只取这一句：厚重、守成、以稳定为先。",
    "己": "日主己，阴土。性格只取这一句：含蓄、能载、重安排。",
    "庚": "日主庚，阳金。性格只取这一句：刚决、重界线、喜裁断。",
    "辛": "日主辛，阴金。性格只取这一句：精细、重辨识、不喜粗糙。",
    "壬": "日主壬，阳水。性格只取这一句：流通、善变、视野拉得开。",
    "癸": "日主癸，阴水。性格只取这一句：渗透、敏感、重积累。"
  };
  var STRENGTH = {
    "偏旺": "旺衰取偏旺。只取这一句：印与比劫的计权高于食伤、财、官。",
    "偏弱": "旺衰取偏弱。只取这一句：食伤、财、官的计权高于印与比劫。",
    "中和": "旺衰取中和。只取这一句：两边计权接近，不把命局说成极旺或极弱。"
  };
  var CAREER = {
    "正官": "事业只取这一句：职务、规则与责任。",
    "七杀": "事业只取这一句：竞争、压力与决断。",
    "正印": "事业只取这一句：文书、学习与受庇护的位置。",
    "偏印": "事业只取这一句：专门技艺与独立钻研。",
    "食神": "事业只取这一句：产出、手艺与稳定发挥。",
    "伤官": "事业只取这一句：表达、技术表现与不喜束缚。",
    "正财": "事业只取这一句：实务、经营与可计数的收入。",
    "偏财": "事业只取这一句：流转的资源与机会。",
    "比肩": "事业只取这一句：自力，不取官星当令的说法。",
    "劫财": "事业只取这一句：同辈助力与争夺，不写成官星格。"
  };

  function wealthText(bag) {
    if (bag.zheng && bag.pian) return "正财与偏财都出现。财运只取这一句：两类财星都在盘里，不写成单一财路。";
    if (bag.zheng) return "财星只见正财。财运只取这一句：收入叙述偏稳定、可重复的来源。";
    if (bag.pian) return "财星只见偏财。财运只取这一句：收入叙述偏流动与机会。";
    return "已计入的天干和藏干里没有财星。财运只取这一句：不另造财星。";
  }

  function spouseText(gender, bag) {
    var role = gender === "male" ? "财星" : "官星";
    var zheng = gender === "male" ? "正财" : "正官";
    var pian = gender === "male" ? "偏财" : "七杀";
    var who = gender === "male" ? "男命" : "女命";
    if (bag.zheng && bag.pian) return who + "配偶星看" + role + "。" + zheng + "与" + pian + "都出现。感情只取这一句：两类都在盘里，不单取一个。";
    if (bag.zheng) return who + "配偶星只见" + zheng + "。感情只取这一句：以" + zheng + "所在的柱位作为配偶信息的落点。";
    if (bag.pian) return who + "配偶星只见" + pian + "。感情只取这一句：以" + pian + "所在的柱位作为配偶信息的落点。";
    return who + "已计入的柱里没有" + role + "。感情只取这一句：不另配配偶星。";
  }

  function elementLine(elements) {
    return ["木", "火", "土", "金", "水"].map(function (name) {
      return name + elements[name];
    }).join("，");
  }

  function stemLine(variant) {
    var pillars = variant.pillars;
    var parts = ["年" + pillars.year.stemGod, "月" + pillars.month.stemGod, "日" + pillars.day.stemGod];
    if (pillars.time) parts.push("时" + pillars.time.stemGod);
    else parts.push("时柱空缺");
    return "天干十神：" + parts.join("，") + "。";
  }

  function ratioText(strength) {
    return "印与比劫计权 " + strength.support + "，食伤财官计权 " + strength.drain + "，比值 " + strength.ratio.toFixed(2) + "。偏旺阈值 0.58，偏弱阈值 0.42。";
  }

  function weightBasis(hourUnknown) {
    return "天干每个计 10，藏干本气 8、中气 4、余气 2。" + (hourUnknown ? "时柱未计入。" : "四柱都计入。");
  }

  function describe(result, variant) {
    var hourUnknown = result.hourUnknown || !variant.pillars.time;
    var placeBasis = function (bag) {
      var text = bag.places.length ? bag.places.join("、") : "无";
      if (hourUnknown) text += "。时柱未计入";
      return text + "。";
    };
    return [
      { title: "五行分布", paragraphs: [
        { text: "五行计权：" + elementLine(variant.elements) + "。", basis: weightBasis(hourUnknown) },
        { text: STRENGTH[variant.strength.label], basis: ratioText(variant.strength) }
      ] },
      { title: "十神关系", paragraphs: [
        { text: stemLine(variant), basis: "十神以日干 " + variant.pillars.day.gan + " 为基准，取 lunar-javascript 的天干十神。" }
      ] },
      { title: "命局格局", paragraphs: [
        { text: "格局取" + variant.pattern.name + "。", basis: variant.pattern.basis }
      ] },
      { title: "性格", paragraphs: [
        { text: DAY[variant.pillars.day.gan], basis: "只查日干 " + variant.pillars.day.gan + " 的固定句。" }
      ] },
      { title: "事业", paragraphs: [
        { text: CAREER[variant.pattern.god], basis: "格局是" + variant.pattern.name + "，事业句按「" + variant.pattern.god + "」查表。" }
      ] },
      { title: "财运", paragraphs: [
        { text: wealthText(variant.wealth), basis: placeBasis(variant.wealth) }
      ] },
      { title: "感情", paragraphs: [
        { text: spouseText(result.gender, variant.spouse), basis: (result.gender === "male" ? "男命配偶星看财星。" : "女命配偶星看官星。") + placeBasis(variant.spouse) }
      ] }
    ];
  }

  function pillarLines(variant) {
    var order = [["year", "年柱"], ["month", "月柱"], ["day", "日柱"], ["time", "时柱"]];
    return order.map(function (item) {
      var pillar = variant.pillars[item[0]];
      if (!pillar) return item[1] + " 未知";
      return item[1] + " " + pillar.gz + "  " + pillar.stemGod + "  藏干" + pillar.hide.join("") + "  " + pillar.nayin;
    });
  }

  function dayunLines(variant) {
    if (!variant.dayun.knownStart) {
      var lines = ["大运起运岁数依赖出生钟点。时辰未知，只列月柱顺逆推出的干支，不写岁数。"];
      lines.push((variant.dayun.forward ? "顺行" : "逆行") + "。阳年男命、阴年女命顺行，其余逆行。");
      variant.dayun.steps.forEach(function (step) { lines.push(step.gz); });
      return lines;
    }
    var lines = ["起运 " + variant.dayun.startText + "。" + (variant.dayun.forward ? "顺行。" : "逆行。") + "起运用 lunar-javascript getYun 的默认折算（三天折一年）。"];
    variant.dayun.steps.forEach(function (step) {
      lines.push(step.gz + "  " + step.startYear + "–" + step.endYear + "  " + step.startAge + "–" + step.endAge + "岁");
    });
    return lines;
  }

  function flowLines(variant, hourUnknown) {
    var lines = [hourUnknown
      ? "流年干支取该年立春之后的年柱（公历 7 月 1 日）。时辰未知，不把流年配进某步大运。只标天干十神，不写吉凶。"
      : "流年取大运列表里的干支。只标天干十神，不写吉凶。"];
    variant.flows.forEach(function (row) {
      if (row.missing) lines.push(row.year + "年  大运列表未收录");
      else if (hourUnknown) lines.push(row.year + "年  " + row.gz + "  天干十神" + row.stemGod);
      else lines.push(row.year + "年  " + row.gz + "  大运" + row.dayun + "  天干十神" + row.stemGod);
    });
    return lines;
  }

  function plain(result) {
    if (!result || !result.ok) return result && result.error ? result.error : "排盘失败。";
    var lines = ["庸善文化 · 八字报告"];
    if (result.name) lines.push("称呼：" + result.name);
    lines.push("性别：" + result.genderLabel);
    lines.push(result.calendarNote);
    if (result.trueSun && result.trueSun.note) lines.push(result.trueSun.note);
    lines.push(result.sect === 1 ? "23点起，日柱进一日。" : "23点到24点，日柱仍算当天。");
    result.warnings.forEach(function (warning) { lines.push(warning); });
    result.variants.forEach(function (variant, index) {
      if (result.variants.length > 1 || result.hourUnknown) {
        lines.push("—— " + (result.variants.length > 1 ? "时段 " + (index + 1) + " " : "") + variant.label);
      }
      lines.push(variant.lunarText);
      lines.push(variant.jieNote);
      lines.push("四柱命盘");
      pillarLines(variant).forEach(function (line) { lines.push(line); });
      describe(result, variant).forEach(function (section) {
        lines.push(section.title);
        section.paragraphs.forEach(function (paragraph) {
          lines.push(paragraph.text);
          lines.push("依据：" + paragraph.basis);
        });
      });
      lines.push("大运");
      dayunLines(variant).forEach(function (line) { lines.push(line); });
      lines.push("流年");
      flowLines(variant, result.hourUnknown || !variant.pillars.time).forEach(function (line) { lines.push(line); });
    });
    lines.push("结果属传统文化解释体系，非科学预测。");
    return lines.join("\n");
  }

  return {
    describe: describe,
    pillarLines: pillarLines,
    dayunLines: dayunLines,
    flowLines: flowLines,
    plain: plain
  };
})();
