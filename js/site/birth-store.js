/* 只存在这台浏览器的当前会话里，不进网址。 */
var BirthStore = (function () {
  var key = "yongshan-birth-v1";

  function save(input) {
    var copy = {};
    ["gender", "calendar", "leap", "year", "month", "day", "hour", "minute", "hourUnknown", "trueSun", "longitude"].forEach(function (name) {
      copy[name] = input[name];
    });
    copy.sect = input.sect === 1;
    try { sessionStorage.setItem(key, JSON.stringify(copy)); } catch (error) {}
  }

  function load() {
    try { return JSON.parse(sessionStorage.getItem(key) || "null"); } catch (error) { return null; }
  }

  function fill(root, data) {
    if (!root || !data) return;
    function set(name, value) {
      var node = root.querySelector('[data-field="' + name + '"]');
      if (!node || value === undefined || value === null) return;
      if (node.type === "checkbox") node.checked = !!value;
      else node.value = value;
    }
    set("gender", data.gender);
    set("cal", data.calendar);
    set("leap", data.leap);
    set("year", data.year);
    set("month", data.month);
    set("day", data.day);
    set("hour", data.hour);
    set("minute", data.minute);
    set("hour-unknown", data.hourUnknown);
    set("sect", data.sect);
    set("true-sun", data.trueSun);
    set("lon", data.longitude);
    if (window.BirthForm) BirthForm.sync(root);
  }

  function summary(data) {
    if (!data) return "";
    var when = (data.calendar === "lunar" ? "农历" : "公历") + data.year + "-" + data.month + "-" + data.day;
    if (data.hourUnknown) when += "，时辰未知";
    else when += " " + data.hour + ":" + data.minute;
    return when + (data.gender === "female" ? "，女" : "，男");
  }

  return { save: save, load: load, fill: fill, summary: summary };
})();

(function () {
  var data = BirthStore.load();
  document.querySelectorAll("[data-reuse]").forEach(function (root) {
    if (data) BirthStore.fill(root, data);
  });
  var note = document.getElementById("reuse-note");
  if (note) {
    note.textContent = data
      ? "这次浏览里，你核对并推演过：" + BirthStore.summary(data) + "。样例不会写到这里。可以直接改。"
      : "还没有你核对过的出生资料。公开样例只用于演示，不会记成你的档案。";
  }
  var saved = document.getElementById("saved-birth");
  if (saved) {
    saved.textContent = data
      ? "已有一份出生资料：" + BirthStore.summary(data) + "。综合页不另做总论。"
      : "还没有已确认的出生资料。这里不把几套方法合成总论。";
  }
})();
