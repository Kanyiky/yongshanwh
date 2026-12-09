/* 出生表单只在当前页面读取，不把资料写进网址。 */
var BirthForm = (function () {
  function field(root, name) {
    return root.querySelector('[data-field="' + name + '"]');
  }

  function sync(root) {
    var unknown = field(root, "hour-unknown").checked;
    field(root, "hour").disabled = unknown;
    field(root, "minute").disabled = unknown;
    var trueBox = field(root, "true-sun");
    var city = field(root, "city");
    trueBox.disabled = unknown;
    city.disabled = unknown;
    field(root, "lon").disabled = unknown || !trueBox.checked;
    var place = root.querySelector("[data-place]");
    if (place) place.hidden = unknown || !trueBox.checked;
    var leap = field(root, "leap");
    leap.disabled = field(root, "cal").value !== "lunar";
    if (field(root, "cal").value !== "lunar") leap.checked = false;
    if (unknown) trueBox.checked = false;
  }

  function bind(root) {
    field(root, "city").addEventListener("change", function () {
      if (field(root, "city").value) field(root, "lon").value = field(root, "city").value;
    });
    ["hour-unknown", "true-sun", "cal"].forEach(function (name) {
      field(root, name).addEventListener("change", function () { sync(root); });
    });
    sync(root);
  }

  function read(root) {
    var name = field(root, "name");
    var place = root.querySelector("[data-place]");
    if (place) {
      var usePlace = field(root, "true-sun").checked && !field(root, "hour-unknown").checked;
      place.hidden = !usePlace;
    }
    return {
      name: name ? name.value : "",
      gender: field(root, "gender").value,
      calendar: field(root, "cal").value,
      leap: field(root, "leap").checked,
      year: field(root, "year").value,
      month: field(root, "month").value,
      day: field(root, "day").value,
      hour: field(root, "hour").value,
      minute: field(root, "minute").value,
      hourUnknown: field(root, "hour-unknown").checked,
      sect: field(root, "sect").checked ? 1 : 2,
      trueSun: field(root, "true-sun").checked,
      longitude: field(root, "lon").value
    };
  }

  return { bind: bind, read: read, sync: sync };
})();
