(function () {
  var C = window.CFG, $ = function (id) { return document.getElementById(id); };
  var money = new Intl.NumberFormat(C.locale, { style: "currency", currency: C.cur, maximumFractionDigits: 0 });
  var money2 = new Intl.NumberFormat(C.locale, { style: "currency", currency: C.cur, minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var num = new Intl.NumberFormat(C.locale, { maximumFractionDigits: 0 });
  var pct = new Intl.NumberFormat(C.locale, { style: "percent", maximumFractionDigits: 0 });
  var inputs = Array.prototype.slice.call(document.querySelectorAll("#form input"));
  var v = function (id) { var x = parseFloat($(id).value); return isFinite(x) ? x : 0; };
  var show = function (id, x, f) { $(id).textContent = isFinite(x) && x > 0 ? f.format(x) : "–"; };

  function rate() {
    var tax = Math.min(v("tax"), 95) / 100, margin = v("margin") / 100;
    var profit = v("net") / (1 - tax);
    var revenue = (profit + v("exp")) * (1 + margin);
    var bh = Math.max(52 - v("off"), 0) * v("hours") * v("bill") / 100;
    var hour = bh > 0 ? revenue / bh : 0;
    show("o_hour", hour, money); show("o_day", hour * 8, money);
    show("o_month", revenue / 12, money); show("o_year", revenue, money); show("o_bh", bh, num);
    if (C.mode && $("o_unit")) {
      var u = v("unit"), x = C.mode === "per" ? (u > 0 ? hour / u : 0) : hour * u;
      show("o_unit", x, x < 100 ? money2 : money);
    }
  }

  function income() {
    var m = [], all = [];
    for (var i = 0; i < 12; i++) {
      var raw = $("m" + i).value, x = parseFloat(raw);
      all.push(raw === "" || !isFinite(x) ? null : x);
      if (raw !== "" && isFinite(x)) m.push(x);
    }
    var keep = 1 - Math.min(v("itax"), 95) / 100;
    if (!m.length) { ["o_safe","o_comf","o_avg","o_low","o_taxm","o_buf","o_vol","o_cover"].forEach(function (id) { $(id).textContent = "–"; }); $("chart").innerHTML = ""; return; }
    var avg = m.reduce(function (a, b) { return a + b; }, 0) / m.length;
    var sorted = m.slice().sort(function (a, b) { return a - b; });
    var low3 = sorted.slice(0, Math.min(3, sorted.length));
    var safe = low3.reduce(function (a, b) { return a + b; }, 0) / low3.length * keep;
    var sd = Math.sqrt(m.reduce(function (a, b) { return a + (b - avg) * (b - avg); }, 0) / m.length);
    show("o_safe", safe, money); show("o_comf", avg * keep, money); show("o_avg", avg, money);
    $("o_low").textContent = money.format(sorted[0]); show("o_taxm", avg * (1 - keep), money);
    show("o_buf", v("mexp") * 3, money); $("o_vol").textContent = avg > 0 ? pct.format(sd / avg) : "–";
    var ok = safe >= v("mexp");
    $("o_cover").textContent = v("mexp") > 0 ? (ok ? C.yes : C.no) : "–";
    $("o_cover").className = v("mexp") > 0 ? (ok ? "good" : "bad") : "";
    var max = Math.max.apply(null, m) || 1, h = "";
    all.forEach(function (x, i) {
      h += '<i title="' + (i + 1) + ': ' + (x == null ? "–" : money.format(x)) + '" style="height:' + (x == null ? 0 : Math.max(2, x / max * 100)) + '%"' + (x != null && x * keep < safe ? ' class="lo"' : '') + '></i>';
    });
    h += '<s style="bottom:' + Math.min(100, safe / keep / max * 100) + '%"></s>';
    $("chart").innerHTML = h;
  }

  var calc = C.kind === "rate" ? rate : income;
  function save() { try { var o = {}; inputs.forEach(function (el) { o[el.id] = el.value; }); localStorage.setItem(C.key, JSON.stringify(o)); } catch (e) {} }
  try { var s = JSON.parse(localStorage.getItem(C.key) || "null"); if (s) inputs.forEach(function (el) { if (el.id in s) el.value = s[el.id]; }); } catch (e) {}
  inputs.forEach(function (el) { el.addEventListener("input", function () { calc(); save(); }); });
  $("reset").addEventListener("click", function () {
    var d = C.defaults;
    inputs.forEach(function (el) {
      var m = /^m(\d+)$/.exec(el.id);
      el.value = m ? d.months[+m[1]] : (el.id === "itax" ? d.itax : d[el.id]);
    });
    try { localStorage.removeItem(C.key); } catch (e) {}
    calc();
  });
  calc();

  $("lang").addEventListener("change", function () { location.href = this.value; });

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});
  var deferred;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; $("install").hidden = false; });
  $("install").addEventListener("click", function () { if (deferred) { deferred.prompt(); deferred = null; $("install").hidden = true; } });
})();
