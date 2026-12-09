/* 首页当日历法。只显示 lunar-javascript 能算出的项目，不写生肖运势。 */
(function () {
  var root = document.getElementById("today");
  if (!root || !window.Solar || !Solar.fromYmdHms) return;

  function esc(value) {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function row(label, text) {
    return '<div class="cal-row"><b>' + label + "</b><span>" + text + "</span></div>";
  }

  try {
    var fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Shanghai",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    });
    var bag = {};
    fmt.formatToParts(new Date()).forEach(function (part) {
      if (part.type !== "literal") bag[part.type] = part.value;
    });
    var solar = Solar.fromYmdHms(+bag.year, +bag.month, +bag.day, +bag.hour, +bag.minute, 0);
    var lunar = solar.getLunar();
    var ec = lunar.getEightChar();
    var animal = { "子": "鼠", "丑": "牛", "寅": "虎", "卯": "兔", "辰": "龙", "巳": "蛇", "午": "马", "未": "羊", "申": "猴", "酉": "鸡", "戌": "狗", "亥": "猪" };
    var prev = lunar.getPrevJie();
    var next = lunar.getNextJie();
    root.innerHTML = '<div class="today-board"><div><p class="today-date">' + esc(bag.year + "年" + bag.month + "月" + bag.day + "日") + '</p><p class="today-meta">星期' + esc(solar.getWeekInChinese()) + " · " + esc(bag.hour + ":" + bag.minute) + " 东八区</p><p class=\"today-meta\">" + esc(lunar.toString()) + "</p><p class=\"today-meta num\">" + esc(ec.getYear() + "  " + ec.getMonth() + "  " + ec.getDay() + "  " + ec.getTime()) + "</p></div><div class=\"today-side\"><p>" + esc(prev.getName()) + " " + esc(prev.getSolar().toYmd()) + " → " + esc(next.getName()) + " " + esc(next.getSolar().toYmd()) + "</p><p>宜 " + esc(lunar.getDayYi().join("、")) + "</p><p>忌 " + esc(lunar.getDayJi().join("、")) + "</p><p>年支" + esc(ec.getYearZhi()) + "，生肖" + esc(animal[ec.getYearZhi()]) + "。只标干支。黄历宜忌是通书条目，不是个人运势。</p></div></div>";
  } catch (error) {
    root.innerHTML = "<p>当日历法没有算出来：" + esc(error.message) + "</p>";
  }
})();
