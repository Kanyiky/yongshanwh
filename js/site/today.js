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
    root.innerHTML = ""
      + row("公历", esc(bag.year + "-" + bag.month + "-" + bag.day + " " + bag.hour + ":" + bag.minute) + " 星期" + esc(solar.getWeekInChinese()))
      + row("农历", esc(lunar.toString()))
      + row("干支", esc(ec.getYear() + " " + ec.getMonth() + " " + ec.getDay() + " " + ec.getTime()))
      + row("年支", esc(ec.getYearZhi() + "，生肖" + animal[ec.getYearZhi()] + "。只标干支，不写运势。"))
      + row("上一节", esc(prev.getName() + " " + prev.getSolar().toYmdHms()))
      + row("下一节", esc(next.getName() + " " + next.getSolar().toYmdHms()))
      + row("黄历宜", esc(lunar.getDayYi().join("、")))
      + row("黄历忌", esc(lunar.getDayJi().join("、")))
      + '<p class="note">以上按东八区此刻，由 lunar-javascript 算出。黄历宜忌是库里的通书条目。生肖日运没有固定、可复核的规则，这里不写。</p>';
  } catch (error) {
    root.innerHTML = "<p>当日历法没有算出来：" + esc(error.message) + "</p>";
  }
})();
