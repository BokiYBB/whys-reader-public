// src/labs.js
var labs = ["\u6708\u4EAE\u7684\u5706\u7F3A", "\u56DB\u5B63\u4E0E\u65E5\u7167", "\u5F69\u8679\u7684\u5149\u8DEF", "\u6D6E\u529B\u4E0E\u4E0B\u6C89", "\u6760\u6746\u5E73\u8861", "\u65E5\u98DF\u4E0E\u6708\u98DF", "\u53F6\u7247\u7684\u5149\u5408\u4F5C\u7528", "\u58F0\u97F3\u4E0E\u632F\u52A8", "\u81EA\u7531\u843D\u4F53", "\u6298\u5C04\u4E0E\u5168\u53CD\u5C04", "\u52FE\u80A1\u62FC\u56FE", "\u4E8C\u8FDB\u5236\u5F00\u5173", "\u6982\u7387\u4E0E\u9891\u7387", "\u6CE2\u7684\u4F20\u64AD", "\u903C\u8FD1\u5706\u5468\u7387", "\u540C\u6B65\u81EA\u8F6C"];
var cfg = [
  ["\u6708\u4EAE\u59CB\u7EC8\u6709\u4E00\u534A\u88AB\u7167\u4EAE\uFF0C\u4E3A\u4EC0\u4E48\u4EAE\u9762\u6709\u65F6\u662F\u5F2F\u7684\uFF1F", [["\u6708\u9F84", "\u5929", 0, 29.5, 7.4, 0.1]], "\u706F\u5149\u6765\u81EA\u53F3\u4FA7\u3002\u5DE6\u56FE\u4ECE\u8F68\u9053\u4E0A\u65B9\u770B\uFF0C\u53F3\u56FE\u4ECE\u5730\u7403\u89C2\u5BDF\u3002\u5FFD\u7565\u6708\u98DF\uFF0C\u4F7F\u7528\u5E73\u5747\u6714\u671B\u6708\u3002"],
  ["\u540C\u4E00\u5929\uFF0C\u5357\u5317\u534A\u7403\u7684\u767D\u663C\u4E00\u6837\u957F\u5417\uFF1F", [["\u516C\u8F6C\u4F4D\u7F6E", "\xB0", 0, 360, 90, 1], ["\u5730\u8F74\u503E\u89D2", "\xB0", 0, 45, 23.4, 0.1], ["\u89C2\u5BDF\u7EAC\u5EA6", "\xB0", -85, 85, 31, 1]], "\u4ECE\u5317\u534A\u7403\u6625\u5206\u5F00\u59CB\u3002\u7EAC\u5EA6\u5317\u6B63\u5357\u8D1F\u3002\u7403\u5F62\u5730\u7403\u3001\u5706\u8F68\u9053\uFF0C\u5FFD\u7565\u5927\u6C14\u6298\u5C04\u548C\u592A\u9633\u89C6\u76F4\u5F84\u3002\u8BD5\u8BD5\u628A\u503E\u89D2\u8C03\u4E3A\u96F6\u3002"],
  ["\u540C\u4E00\u675F\u767D\u5149\u7ECF\u8FC7\u6C34\u6EF4\uFF0C\u4E3A\u4EC0\u4E48\u7EA2\u5149\u548C\u7D2B\u5149\u4F1A\u5206\u5F00\uFF1F", [["\u5165\u5C04\u89D2", "\xB0", 5, 86, 59, 1], ["\u8272\u5DEE\u653E\u5927", "\u500D", 1, 6, 2, 1]], "\u4E3B\u8679\u5149\u8DEF\uFF0C\u6309\u6298\u5C04\u5B9A\u5F8B\u8BA1\u7B97\uFF0C\u4E24\u6B21\u6298\u5C04\u4E0E\u4E00\u6B21\u5185\u90E8\u53CD\u5C04\u3002\u6C34\u5BF9\u7EA2\u3001\u7D2B\u5149\u7684\u6298\u5C04\u7387\u8FD1\u4F3C\u53D6 1.331\u30011.343\uFF0C\u8BFB\u6570\u59CB\u7EC8\u6309\u771F\u5B9E\u8272\u5DEE\u8BA1\u7B97\u3002"],
  ["\u540C\u4E00\u4E2A\u7269\u4F53\u653E\u8FDB\u4E0D\u540C\u6DB2\u4F53\u4F1A\u600E\u6837\uFF1F", [["\u7269\u4F53\u8D28\u91CF", "\u514B", 50, 1800, 500, 10], ["\u7269\u4F53\u4F53\u79EF", "\u6BEB\u5347", 200, 1600, 800, 10], ["\u6DB2\u4F53\u5BC6\u5EA6", "\u514B/\u6BEB\u5347", 0.6, 1.5, 1, 0.01]], "\u7269\u4F53\u4E0D\u5438\u6C34\uFF0C\u5BB9\u5668\u8DB3\u591F\u5BBD\u3002\u5B8C\u5168\u6D78\u6CA1\u65F6\u6392\u5F00\u6DB2\u4F53\u7684\u4F53\u79EF\u7B49\u4E8E\u7269\u4F53\u4F53\u79EF\u3002\u91CD\u529B\u52A0\u901F\u5EA6\u53D6 9.8 m/s\xB2\u3002"],
  ["\u7528\u66F4\u5C0F\u7684\u529B\u80FD\u5E73\u8861\u66F4\u91CD\u7684\u7269\u4F53\u5417\uFF1F", [["\u5DE6\u8FB9\u8D28\u91CF", "\u514B", 50, 600, 200, 10], ["\u53F3\u8FB9\u8D28\u91CF", "\u514B", 50, 600, 300, 10], ["\u652F\u70B9\u4F4D\u7F6E", "\u5398\u7C73", 10, 90, 60, 1]], "\u8F7B\u6746\u957F 100 \u5398\u7C73\uFF0C\u5FFD\u7565\u81EA\u91CD\u548C\u6469\u64E6\u3002\u6BD4\u8F83\u6C34\u5E73\u4F4D\u7F6E\u65F6\u4E24\u4FA7\u529B\u77E9\uFF0C\u503E\u659C\u89D2\u4E3A\u65B9\u5411\u793A\u610F\u3002"],
  ["\u4E3A\u4EC0\u4E48\u6BCF\u4E2A\u6708\u90FD\u6709\u65B0\u6708\u548C\u6EE1\u6708\uFF0C\u65E5\u98DF\u548C\u6708\u98DF\u5374\u5C11\u5F97\u591A\uFF1F", [["\u6708\u7403\u4F4D\u7F6E", "\xB0", 0, 360, 180, 1], ["\u4EA4\u70B9\u65B9\u5411", "\xB0", 0, 180, 0, 1], ["\u8F68\u9053\u503E\u89D2", "\xB0", 0, 10, 5.1, 0.1]], "\u793A\u610F\u56FE\u653E\u5927\u5929\u4F53\u548C\u8F68\u9053\u9AD8\u5EA6\uFF0C\u89D2\u5EA6\u63A5\u8FD1\u9608\u503C\u53EA\u63D0\u793A\u51E0\u4F55\u673A\u4F1A\uFF0C\u4E0D\u80FD\u9884\u62A5\u771F\u5B9E\u5929\u8C61\u3002\u5207\u52FF\u76F4\u63A5\u89C2\u5BDF\u592A\u9633\u3002"],
  ["\u5F53\u5149\u7167\u5DF2\u7ECF\u5F88\u5F3A\uFF0C\u518D\u589E\u52A0\u5149\u7167\u4E00\u5B9A\u6709\u7528\u5417\uFF1F", [["\u5149\u7167\u5F3A\u5EA6", "%", 0, 100, 55, 1], ["\u4E8C\u6C27\u5316\u78B3", "ppm", 100, 1200, 420, 10], ["\u53F6\u7247\u6E29\u5EA6", "\u2103", 0, 50, 25, 1]], "\u6559\u5B66\u5047\u8BBE\u6A21\u578B\u3002\u4E24\u79CD\u8D44\u6E90\u5404\u6709\u9971\u548C\u503C\uFF0C\u6E29\u5EA6\u54CD\u5E94\u5728 25 \u2103 \u9644\u8FD1\u6700\u9AD8\u3002\u6570\u503C\u4E0D\u4EE3\u8868\u7279\u5B9A\u4F5C\u7269\uFF0C\u672A\u8003\u8651\u6C34\u5206\u3001\u547C\u5438\u548C\u5149\u6291\u5236\u3002"],
  ["\u9891\u7387\u548C\u632F\u5E45\u5206\u522B\u6539\u53D8\u58F0\u97F3\u7684\u4EC0\u4E48\u7279\u5F81\uFF1F", [["\u9891\u7387", "Hz", 100, 1e3, 440, 5], ["\u632F\u5E45", "%", 0, 100, 35, 1]], "\u6A2A\u8F74\u4E3A 10 \u6BEB\u79D2\u3002\u9891\u7387\u51B3\u5B9A\u4E00\u79D2\u5185\u632F\u52A8\u7684\u6B21\u6570\uFF0C\u632F\u5E45\u5F71\u54CD\u54CD\u5EA6\u3002\u70B9\u8BD5\u542C\u4F1A\u64AD\u653E\u4E00\u79D2\u4F4E\u97F3\u91CF\u7684\u6B63\u5F26\u6CE2\u3002"],
  ["\u540C\u6837\u9AD8\u5EA6\uFF0C\u4ECE\u6708\u7403\u4E0A\u843D\u4E0B\u4F1A\u600E\u6837\uFF1F", [["\u9AD8\u5EA6", "\u7C73", 1, 100, 20, 1], ["\u91CD\u529B\u52A0\u901F\u5EA6", "m/s\xB2", 1, 25, 9.8, 0.1], ["\u65F6\u95F4\u8FDB\u5EA6", "%", 0, 100, 50, 1]], "\u4ECE\u9759\u6B62\u91CA\u653E\uFF0C\u5FFD\u7565\u7A7A\u6C14\u963B\u529B\uFF0C\u91CD\u529B\u52A0\u901F\u5EA6\u6052\u5B9A\u3002"],
  ["\u5149\u7EBF\u4E3A\u4EC0\u4E48\u4F1A\u62D0\u5F2F\uFF1F", [["\u5165\u5C04\u89D2", "\xB0", 0, 89, 42, 1], ["\u5165\u5C04\u4ECB\u8D28\u6298\u5C04\u7387", "", 1, 2, 1, 0.01], ["\u900F\u5C04\u4ECB\u8D28\u6298\u5C04\u7387", "", 1, 2, 1.33, 0.01]], "\u5E73\u9762\u754C\u9762\uFF0C\u5355\u8272\u5149\u3002\u7EBF\u6761\u53EA\u8868\u793A\u65B9\u5411\uFF0C\u4E0D\u4EE3\u8868\u5149\u5F3A\u3002"],
  ["\u4E24\u4E2A\u5C0F\u6B63\u65B9\u5F62\u7684\u9762\u79EF\u4E4B\u548C\u662F\u591A\u5C11\uFF1F", [["\u76F4\u89D2\u8FB9 a", "", 2, 10, 3, 1], ["\u76F4\u89D2\u8FB9 b", "", 2, 10, 4, 1]], "\u5DE6\u53F3\u56FE\u4F7F\u7528\u540C\u6837\u7684\u957F\u5EA6\u6BD4\u4F8B\u3002"],
  ["\u516B\u76CF\u706F\u53EF\u4EE5\u8868\u793A\u591A\u5C11\u4E2A\u6570\uFF1F", [["\u5341\u8FDB\u5236", "", 0, 255, 13, 1]], "\u4F7F\u7528\u65E0\u7B26\u53F7\u516B\u4F4D\u4E8C\u8FDB\u5236\u3002\u6700\u53F3\u4E00\u4F4D\u7684\u6743\u91CD\u4E3A\u4E00\u3002"],
  ["\u6B21\u6570\u589E\u52A0\u65F6\uFF0C\u9891\u7387\u600E\u6837\u53D8\u5316\uFF1F", [["\u547D\u4E2D\u6982\u7387", "%", 0, 100, 50, 1], ["\u6B21\u6570", "", 10, 3e3, 200, 10], ["\u968F\u673A\u79CD\u5B50", "", 1, 1e3, 18, 1]], "\u4F7F\u7528\u53EF\u91CD\u590D\u7684\u4F2A\u968F\u673A\u6570\u3002\u6B21\u6570\u589E\u52A0\u4E0D\u4FDD\u8BC1\u6BCF\u4E00\u6B65\u90FD\u66F4\u63A5\u8FD1\u7406\u8BBA\u6982\u7387\u3002"],
  ["\u6CE2\u901F\u548C\u9891\u7387\u600E\u6837\u51B3\u5B9A\u6CE2\u957F\uFF1F", [["\u9891\u7387", "Hz", 100, 1e3, 440, 5], ["\u6CE2\u901F", "\u7C73/\u79D2", 300, 1600, 343, 1], ["\u65F6\u95F4", "\u5398\u79D2", 0, 1, 0, 0.01]], "\u6B63\u5F26\u884C\u6CE2\u793A\u610F\uFF0C\u4E0D\u8BA1\u8870\u51CF\u3002"],
  ["\u7528\u76F4\u7EBF\u600E\u6837\u91CF\u5706\uFF1F", [["\u591A\u8FB9\u5F62\u8FB9\u6570", "", 3, 200, 6, 1]], "\u6BD4\u8F83\u6B63\u591A\u8FB9\u5F62\u5468\u957F\u4E0E\u5706\u76F4\u5F84\u4E4B\u6BD4\uFF0C\u56FE\u4E0A\u7ED8\u5236\u5185\u63A5\u591A\u8FB9\u5F62\u3002"],
  ["\u4E3A\u4EC0\u4E48\u603B\u80FD\u770B\u5230\u6708\u7403\u7684\u540C\u4E00\u9762\uFF1F", [["\u516C\u8F6C\u4F4D\u7F6E", "\xB0", 0, 360, 45, 1], ["\u8F6C\u901F\u6BD4", "", 0, 3, 1, 0.25]], "\u4FEF\u89C6\u5706\u8F68\u9053\uFF0C\u5FFD\u7565\u5929\u5E73\u52A8\u3002\u5929\u4F53\u5C3A\u5BF8\u4E0E\u8DDD\u79BB\u4E0D\u6309\u6BD4\u4F8B\u3002"]
];
var rad = (a) => a * Math.PI / 180;
var deg = (a) => a * 180 / Math.PI;
var clip = (x) => Math.max(-1, Math.min(1, x));
function experiment(el, id) {
  const [q, rows, desc] = cfg[id];
  el.innerHTML = "<p>" + q + '</p><canvas class="lab" width="1280" height="640" role="img" aria-label="' + labs[id] + '\u793A\u610F\u56FE"></canvas><div class="panel labval" aria-live="polite"></div><div class="sliders">' + rows.map(([l, u, min, max, v, step], i) => "<label><span>" + l + '</span><input aria-label="' + l + '" type="range" min="' + min + '" max="' + max + '" value="' + v + '" step="' + step + '"><output></output></label>').join("") + '</div><div class="flex"><button id="compareLab" class="main">\u8BB0\u4E0B\u8FD9\u7EC4\u6570</button><button id="resetLab">\u6062\u590D\u521D\u59CB\u6761\u4EF6</button>' + (id === 7 ? '<button id="tone">\u8BD5\u542C\u4E00\u79D2</button>' : "") + '</div><p class="hint">' + desc + "</p>";
  const records = document.createElement("div");
  records.className = "readings";
  el.append(records);
  const challenges = ["\u627E\u5230\u4EAE\u9762\u76F8\u8FD1\u3001\u671D\u5411\u76F8\u53CD\u7684\u4E24\u4E2A\u6708\u76F8\u3002", "\u4FDD\u6301\u65E5\u671F\u4E0D\u53D8\uFF0C\u628A\u7EAC\u5EA6\u4ECE\u5317\u7EAC 30\xB0 \u6539\u5230\u5357\u7EAC 30\xB0\u3002", "\u4FDD\u6301\u8272\u5DEE\u500D\u6570\u4E0D\u53D8\uFF0C\u627E\u627E\u7EA2\u5149\u7684\u89D2\u5EA6\u5728\u4EC0\u4E48\u5730\u65B9\u8F6C\u5411\u3002", "\u53EA\u6539\u53D8\u8D28\u91CF\uFF0C\u8BD5\u7740\u8BA9\u7269\u4F53\u521A\u597D\u60AC\u6D6E\u3002", "\u6539\u53D8\u4E00\u8FB9\u7684\u8D28\u91CF\uFF0C\u518D\u79FB\u52A8\u652F\u70B9\u6062\u590D\u5E73\u8861\u3002", "\u628A\u8F68\u9053\u503E\u89D2\u8C03\u5230\u96F6\uFF0C\u6BD4\u8F83\u65B0\u6708\u548C\u6EE1\u6708\u9644\u8FD1\u7684\u7ED3\u679C\u3002", "\u5148\u589E\u52A0\u5149\u7167\uFF0C\u518D\u589E\u52A0\u4E8C\u6C27\u5316\u78B3\uFF0C\u89C2\u5BDF\u54EA\u4E00\u6B65\u53D8\u5316\u5927\u3002", "\u4FDD\u6301\u9891\u7387\u4E0D\u53D8\uFF0C\u53EA\u6539\u53D8\u632F\u5E45\uFF0C\u770B\u770B\u6CE2\u5CF0\u7684\u95F4\u8DDD\u3002"];
  const tip = document.createElement("p");
  tip.className = "warm";
  tip.textContent = id < 8 ? challenges[id] : "\u8BB0\u4E0B\u4E00\u7EC4\u8BFB\u6570\uFF0C\u53EA\u6539\u53D8\u4E00\u4E2A\u6761\u4EF6\uFF0C\u7136\u540E\u4E0E\u539F\u6765\u7684\u8BFB\u6570\u6BD4\u8F83\u3002";
  el.insertBefore(tip, records);
  const c = el.querySelector("canvas").getContext("2d"), inputs = [...el.querySelectorAll("input")];
  const gold = "#ffce74", light = "#e5f2dc", aqua = "#6dd0bb", brown = "#f1936d", bg = "#122e35";
  const line = (x, y, z, w, color = light, l = 2) => {
    c.strokeStyle = color;
    c.lineWidth = l;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(z, w);
    c.stroke();
  };
  const circle = (x, y, r, color, outline = false) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    if (outline) {
      c.strokeStyle = color;
      c.lineWidth = 2;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  };
  const text = (x, y, s, color = light) => {
    c.fillStyle = color;
    c.font = "19px sans-serif";
    c.textAlign = "center";
    c.fillText(s, x, y);
  };
  c.scale(2, 2);
  function redraw() {
    const v = inputs.map((e, i) => {
      e.nextElementSibling.value = e.value + " " + rows[i][1];
      return +e.value;
    });
    const [a, b, d] = v;
    c.fillStyle = bg;
    c.fillRect(0, 0, 640, 320);
    let answer;
    if (id === 0) {
      const t = 2 * Math.PI * a / 29.53, x = 170 + 111 * Math.cos(t), y = 155 - 111 * Math.sin(t);
      circle(170, 155, 111, "#568081", true);
      circle(170, 155, 21, "#5899d1");
      text(170, 199, "\u5730\u7403");
      circle(x, y, 15, "#435454");
      c.beginPath();
      c.arc(x, y, 15, -Math.PI / 2, Math.PI / 2);
      c.fillStyle = gold;
      c.fill();
      for (let i = 75; i < 260; i += 40) {
        line(387, i, 314, i, gold);
        line(314, i, 324, i - 6, gold);
        line(314, i, 324, i + 6, gold);
      }
      text(350, 55, "\u9633\u5149", gold);
      circle(510, 151, 86, "#374a4d");
      for (let dy = -85; dy <= 85; dy++) {
        const w = Math.sqrt(86 ** 2 - dy ** 2), dir = t <= Math.PI ? 1 : -1;
        line(510 + dir * w * Math.cos(t), 151 + dy, 510 + dir * w, 151 + dy, light, 1.5);
      }
      text(510, 277, "\u4ECE\u5730\u7403\u770B");
      text(170, 302, "\u4ECE\u8F68\u9053\u4E0A\u65B9\u770B");
      const names = ["\u65B0\u6708", "\u86FE\u7709\u6708", "\u4E0A\u5F26\u6708", "\u76C8\u51F8\u6708", "\u6EE1\u6708", "\u4E8F\u51F8\u6708", "\u4E0B\u5F26\u6708", "\u6B8B\u6708"];
      answer = names[Math.round(a / 29.53 * 8) % 8] + "\u9644\u8FD1\uFF0C\u6708\u9762\u7167\u4EAE\u6BD4\u4F8B\u7EA6 " + ((1 - Math.cos(t)) * 50).toFixed(1) + "%\u3002";
    } else if (id === 1) {
      const decl = Math.asin(Math.sin(rad(b)) * Math.sin(rad(a))), t = rad(d), h = 24 / Math.PI * Math.acos(clip(-Math.tan(t) * Math.tan(decl)));
      circle(83, 137, 46, gold);
      text(83, 210, "\u592A\u9633", gold);
      for (let k = 75; k <= 230; k += 26) line(145, k, 330, k, gold);
      circle(423, 149, 100, "#264d6b");
      c.beginPath();
      c.arc(423, 149, 100, Math.PI / 2, Math.PI * 1.5);
      c.fillStyle = aqua;
      c.fill();
      c.save();
      c.translate(423, 149);
      c.rotate(-decl);
      line(0, -125, 0, 125);
      text(0, -131, "\u5317");
      line(-100, 0, 100, 0, "#f1d5b3");
      line(-100 * Math.cos(t), -100 * Math.sin(t), 100 * Math.cos(t), -100 * Math.sin(t), brown, 5);
      c.restore();
      c.fillStyle = "#466473";
      c.fillRect(60, 279, 520, 12);
      c.fillStyle = gold;
      c.fillRect(60, 279, 520 * h / 24, 12);
      text(320, 310, "\u767D\u663C\u3000/\u3000\u9ED1\u591C");
      answer = "\u592A\u9633\u76F4\u5C04\u7EAC\u5EA6 " + deg(decl).toFixed(1) + "\xB0\uFF0C\u8FD9\u91CC\u7684\u767D\u663C\u7EA6 " + h.toFixed(1) + " \u5C0F\u65F6\u3002";
    } else if (id === 2) {
      const x = 330, y = 153, R = 119, I = rad(a), colors = ["#ff7e68", "#ffac57", "#ffdf76", "#94e884", "#73d2ef", "#8aafff", "#ca94ff"];
      circle(x, y, R, "#234959");
      circle(x, y, R, "#aad7df", true);
      const pt = (t) => [x + R * Math.cos(t), y + R * Math.sin(t)];
      const begin = Math.PI + I, P = pt(begin);
      line(10, P[1], ...P, light, 4);
      colors.forEach((color, i) => {
        const r = Math.asin(Math.sin(I) / (1.331 + 2e-3 * i * b)), Q = pt(begin + Math.PI - 2 * r), S = pt(begin + 2 * (Math.PI - 2 * r)), ang = Math.PI + 2 * I - 4 * r;
        line(...P, ...Q, color);
        line(...Q, ...S, color);
        line(...S, S[0] + 340 * Math.cos(ang), S[1] + 340 * Math.sin(ang), color);
      });
      text(535, 40, "\u6C34\u6EF4");
      const theta = (n) => deg(4 * Math.asin(Math.sin(I) / n) - 2 * I);
      answer = "\u4E0E\u53CD\u5411\u5165\u5C04\u5149\u7684\u5939\u89D2\uFF0C\u7EA2\u5149 " + theta(1.331).toFixed(1) + "\xB0\uFF0C\u7D2B\u5149 " + theta(1.343).toFixed(1) + "\xB0\u3002";
    } else if (id === 3) {
      c.fillStyle = "#17577c";
      c.fillRect(65, 105, 510, 186);
      line(65, 105, 575, 105, aqua);
      const rho = a / b, f = Math.min(1, rho / d), size = 104 * Math.cbrt(b / 800), y = rho > d ? 290 - size : rho === d ? 140 : 105 - size * (1 - f);
      c.fillStyle = gold;
      c.fillRect(320 - size / 2, y, size, size);
      text(320, y + size / 2 + 6, a + " g", bg);
      for (let i = 0; i < 4; i++) circle(135 + i * 13, 255 - i * 32, 6, aqua, true);
      text(491, 88, "\u6DB2\u9762");
      text(148, 41, "\u7269\u4F53\u5BC6\u5EA6 " + rho.toFixed(2));
      answer = (rho > d ? "\u4E0B\u6C89\u5230\u5E95" : rho === d ? "\u53EF\u5728\u6DB2\u4F53\u4E2D\u60AC\u6D6E" : "\u6F02\u6D6E") + "\uFF0C\u6D78\u6CA1\u7EA6 " + (f * 100).toFixed(0) + "%\uFF0C\u6D6E\u529B\u7EA6 " + (f * b * d * 98e-4).toFixed(2) + " N\u3002";
    } else if (id === 4) {
      const x = 65 + 5.1 * d, diff = a * d - b * (100 - d), t = -clip(diff / 18e3) * 0.22;
      c.fillStyle = aqua;
      c.beginPath();
      c.moveTo(x, 145);
      c.lineTo(x - 33, 259);
      c.lineTo(x + 33, 259);
      c.fill();
      c.save();
      c.translate(x, 145);
      c.rotate(t);
      line(-5.1 * d, 0, 5.1 * (100 - d), 0, light, 8);
      for (let i = 0; i <= 10; i++) line(51 * i - 5.1 * d, 0, 51 * i - 5.1 * d, -10, light);
      for (const [x2, m] of [[-5.1 * d, a], [5.1 * (100 - d), b]]) {
        line(x2, 0, x2, 34, gold);
        circle(x2, 47, 8 + Math.sqrt(m) * 0.65, gold);
        text(x2, -22, m + " g");
      }
      c.restore();
      text(x, 291, "\u652F\u70B9");
      answer = "\u5DE6 " + a + " \xD7 " + d + "\u3000" + (diff > 0 ? "\uFF1E" : diff < 0 ? "\uFF1C" : "\uFF1D") + "\u3000\u53F3 " + b + " \xD7 " + (100 - d) + "\uFF0C" + (diff > 0 ? "\u5DE6\u4F4E" : diff < 0 ? "\u53F3\u4F4E" : "\u6070\u597D\u5E73\u8861") + "\u3002";
    } else if (id === 5) {
      const x = 365 + 175 * Math.cos(rad(a)), y = 151 - 80 * Math.sin(rad(a - b)) * d / 10;
      circle(64, 151, 48, gold);
      line(118, 151, 612, 151, "#638685");
      c.fillStyle = "#061b23";
      c.fillRect(365, 129, 212, 44);
      circle(365, 151, 28, "#4793bf");
      circle(x, y, 12, light);
      text(64, 229, "\u592A\u9633");
      text(365, 229, "\u5730\u7403");
      text(x, y - 25, "\u6708\u7403");
      text(320, 288, "\u4FA7\u5411\u6295\u5F71\u793A\u610F \xB7 \u5C3A\u5EA6\u4E0D\u6309\u6BD4\u4F8B");
      answer = Math.abs(Math.sin(rad(a))) < 0.09 && Math.abs(y - 151) < 13 ? x < 365 ? "\u65B0\u6708\u9644\u8FD1\uFF0C\u53EF\u80FD\u51FA\u73B0\u65E5\u98DF\u3002" : "\u6EE1\u6708\u9644\u8FD1\uFF0C\u53EF\u80FD\u51FA\u73B0\u6708\u98DF\u3002" : "\u5C1A\u672A\u5BF9\u9F50\u3002\u5148\u8BD5\u8BD5 0\xB0 \u548C 180\xB0\uFF0C\u518D\u6539\u53D8\u4EA4\u70B9\u65B9\u5411\u3002";
    } else if (id === 6) {
      const factors = [a / (a + 24), b / (b + 290), Math.exp(-((d - 25) ** 2) / 250)], rate = factors.reduce((x, y) => x * y, 1) * 100;
      factors.forEach((f, i) => {
        c.fillStyle = "#284c50";
        c.fillRect(150, 52 + i * 58, 420, 22);
        c.fillStyle = [gold, aqua, brown][i];
        c.fillRect(150, 52 + i * 58, 420 * f, 22);
        text(74, 70 + i * 58, rows[i][0]);
      });
      line(40, 228, 600, 228, light);
      text(309, 275, "\u6A21\u62DF\u76F8\u5BF9\u901F\u7387\u3000" + rate.toFixed(1), aqua);
      answer = "\u6A21\u578B\u4E2D\u5F53\u524D\u7CFB\u6570\u6700\u5C0F\u7684\u662F" + rows[factors.indexOf(Math.min(...factors))][0] + "\u3002\u628A\u5B83\u8C03\u9AD8\u6216\u8C03\u4F4E\uFF0C\u770B\u901F\u7387\u5982\u4F55\u53D8\u5316\u3002";
    } else if (id === 7) {
      for (let k = 0; k <= 10; k++) {
        line(43 + k * 55, 42, 43 + k * 55, 270, "#284d51");
        text(43 + k * 55, 293, String(k));
      }
      line(43, 155, 593, 155, light);
      for (let x = 0; x < 550; x++) {
        const f = (x2) => 155 - b * Math.sin(x2 / 550 * 0.01 * Math.PI * 2 * a);
        line(43 + x, f(x), 44 + x, f(x + 1), gold, 3);
      }
      text(320, 28, "\u65F6\u95F4\uFF08\u6BEB\u79D2\uFF09");
      answer = "10 \u6BEB\u79D2\u5185\u632F\u52A8 " + (a / 100).toFixed(2) + " \u6B21\u3002\u5E38\u6E29\u7A7A\u6C14\u4E2D\uFF0C\u6CE2\u957F\u7EA6 " + (343 / a).toFixed(2) + " \u7C73\u3002";
    } else if (id === 8) {
      const t = Math.sqrt(2 * a / b), dt = t * d / 100;
      line(220, 32, 220, 277, gold);
      line(72, 277, 580, 277, aqua, 4);
      for (let k = 0; k <= 10; k++) {
        const y = 32 + 245 * (k / 10) ** 2;
        circle(260, y, 4, "#82b6a5");
      }
      circle(260, 32 + 245 * (d / 100) ** 2, 11, gold);
      text(122, 150, a + " m");
      text(449, 106, "\u7ECF\u8FC7 " + dt.toFixed(2) + " \u79D2");
      text(449, 166, "\u901F\u5EA6 " + (b * dt).toFixed(2) + " m/s", aqua);
      answer = "\u843D\u5730\u9700\u8981 " + t.toFixed(2) + " \u79D2\uFF0C\u5DF2\u7ECF\u4E0B\u964D " + (a * (d / 100) ** 2).toFixed(2) + " \u7C73\u3002\u5C0F\u70B9\u8868\u793A\u76F8\u7B49\u65F6\u95F4\u95F4\u9694\u7684\u4F4D\u7F6E\u3002";
    } else if (id === 9) {
      const sinOut = b * Math.sin(rad(a)) / d;
      c.fillStyle = "#214954";
      c.fillRect(0, 160, 640, 160);
      line(0, 160, 640, 160, aqua);
      line(320, 16, 320, 304, "#90a39f");
      const ray = (i, k, color) => line(320, 160, 320 + 135 * Math.sin(i), 160 + k * 135 * Math.cos(i), color, 4);
      ray(-rad(a), -1, gold);
      ray(rad(a), -1, "#9b9386");
      if (sinOut <= 1) ray(Math.asin(sinOut), 1, aqua);
      text(84, 50, "\u5165\u5C04 n\u2081 = " + b, gold);
      text(100, 270, "\u900F\u5C04 n\u2082 = " + d, aqua);
      answer = sinOut > 1 ? "\u53D1\u751F\u5168\u53CD\u5C04\u3002\u5149\u4ECE\u9AD8\u6298\u5C04\u7387\u4ECB\u8D28\u5C04\u5411\u4F4E\u6298\u5C04\u7387\u4ECB\u8D28\uFF0C\u4E14\u5165\u5C04\u89D2\u8D85\u8FC7\u4E34\u754C\u89D2\u3002" : "\u6298\u5C04\u89D2 " + deg(Math.asin(sinOut)).toFixed(2) + "\xB0\u3002\u89D2\u5EA6\u4EE5\u7AD6\u76F4\u6CD5\u7EBF\u4E3A\u57FA\u51C6\uFF0Cn\u2081 sin \u03B8\u2081 = n\u2082 sin \u03B8\u2082\u3002";
    } else if (id === 10) {
      const size = 260 / (a + b), x = 48, y = 30, z = Math.hypot(a, b);
      const draw = (pts, color) => {
        c.beginPath();
        for (const [u, v2] of pts) c.lineTo(x + u * size, y + v2 * size);
        c.closePath();
        c.fillStyle = color;
        c.fill();
        c.strokeStyle = bg;
        c.stroke();
      };
      draw([[0, 0], [a, 0], [a, a + b], [0, a + b]], "#36695e");
      draw([[a, 0], [a + b, 0], [a + b, a + b], [a, a + b]], "#36695e");
      draw([[a, 0], [a + b, a], [b, a + b], [0, b]], gold);
      text(x + 130, 160, "c\xB2", "#1a3935");
      const x2 = 350;
      c.fillStyle = aqua;
      c.fillRect(x2, y, a * size, a * size);
      c.fillStyle = brown;
      c.fillRect(x2 + a * size, y + a * size, b * size, b * size);
      text(x2 + a * size / 2, y + a * size / 2 + 5, "a\xB2", bg);
      text(x2 + (a + b / 2) * size, y + (a + b / 2) * size + 5, "b\xB2", bg);
      answer = a + "\xB2 + " + b + "\xB2 = " + (a * a + b * b) + "\uFF0C\u659C\u8FB9 c \u2248 " + z.toFixed(3) + "\u3002\u4ECE\u8FB9\u957F a+b \u7684\u6B63\u65B9\u5F62\u6263\u9664\u56DB\u4E2A\u76F8\u540C\u7684\u76F4\u89D2\u4E09\u89D2\u5F62\uFF0C\u5269\u4F59\u9762\u79EF\u4E3A c\xB2\u3002";
    } else if (id === 11) {
      const binary = a.toString(2).padStart(8, "0");
      for (let i = 0; i < 8; i++) {
        const x = 61 + i * 74, on = binary[i] === "1";
        text(x, 77, String(2 ** (7 - i)));
        circle(x, 149, 26, on ? gold : "#345359");
        text(x, 156, binary[i], on ? bg : light);
      }
      text(320, 249, "\u4E8C\u8FDB\u5236  " + binary + "    =    \u5341\u8FDB\u5236  " + a);
      answer = "\u4EAE\u8D77\u7684\u4F4D\u7F6E\u5206\u522B\u8D21\u732E " + ([...binary].flatMap((v2, i) => v2 === "1" ? [2 ** (7 - i)] : []).join(" + ") || "0") + "\u3002\u70B9\u51FB\u5706\u70B9\u4E5F\u53EF\u4EE5\u5207\u6362\u8BE5\u4F4D\u3002";
    } else if (id === 12) {
      let seed = d, count = 0;
      line(42, 24, 42, 278);
      line(42, 278, 613, 278);
      line(42, 278 - 245 * a / 100, 613, 278 - 245 * a / 100, gold);
      c.beginPath();
      for (let i = 1; i <= b; i++) {
        seed = 1664525 * seed + 1013904223 >>> 0;
        if (seed / 4294967296 < a / 100) count++;
        c.lineTo(42 + i / b * 570, 278 - 245 * count / i);
      }
      c.strokeStyle = aqua;
      c.lineWidth = 2;
      c.stroke();
      text(320, 305, "\u8BD5\u9A8C\u6B21\u6570 \u2192");
      text(179, 23, "\u9EC4\u7EBF\u4E3A\u8BBE\u5B9A\u6982\u7387", gold);
      answer = "\u6A21\u62DF " + b + " \u6B21\uFF0C\u547D\u4E2D " + count + " \u6B21\uFF0C\u76F8\u5BF9\u9891\u7387 " + (100 * count / b).toFixed(2) + "%\u3002\u6539\u53D8\u968F\u673A\u79CD\u5B50\u53EF\u91CD\u590D\u53E6\u4E00\u7EC4\u8BD5\u9A8C\u3002";
    } else if (id === 13) {
      const speed = b, w = speed / a;
      line(35, 166, 605, 166, "#547286");
      c.beginPath();
      for (let i = 0; i <= 560; i++) c.lineTo(40 + i, 166 - 76 * Math.sin((i * 6 / 560 - d / 100) * Math.PI * 2 / w));
      c.strokeStyle = aqua;
      c.lineWidth = 3;
      c.stroke();
      text(320, 49, "\u516D\u7C73\u4E2D\u7684\u6CE2\u5F62 \xB7 \u56FA\u5B9A\u65F6\u523B");
      for (let i = 0; i < 7; i++) text(40 + i * 560 / 6, 285, i + " m");
      answer = "\u6CE2\u957F = \u6CE2\u901F \xF7 \u9891\u7387 \u2248 " + w.toFixed(3) + " \u7C73\u3002\u56FE\u4E2D\u6A2A\u8F74\u4E3A\u7A7A\u95F4\u8DDD\u79BB\uFF0C\u65F6\u95F4\u6ED1\u5757\u5355\u4F4D\u4E3A\u767E\u5206\u4E4B\u4E00\u79D2\u3002";
    } else if (id === 14) {
      circle(186, 160, 124, "#638b8a", true);
      c.beginPath();
      for (let i = 0; i <= a; i++) c.lineTo(186 + 124 * Math.cos(2 * i * Math.PI / a), 160 + 124 * Math.sin(2 * i * Math.PI / a));
      c.strokeStyle = gold;
      c.lineWidth = 3;
      c.stroke();
      const lo = a * Math.sin(Math.PI / a), hi = a * Math.tan(Math.PI / a);
      text(474, 111, "\u5185\u63A5  " + lo.toFixed(6), gold);
      text(474, 161, "\u03C0  " + Math.PI.toFixed(6));
      text(474, 211, "\u5916\u5207  " + hi.toFixed(6), aqua);
      answer = "\u8FB9\u6570 " + a + "\uFF0C\u5185\u63A5\u6B63\u591A\u8FB9\u5F62\u548C\u5916\u5207\u6B63\u591A\u8FB9\u5F62\u7ED9\u51FA\u7684\u4E0A\u4E0B\u754C\u76F8\u5DEE " + (hi - lo).toFixed(6) + "\u3002";
    } else if (id === 15) {
      const phase = rad(a), radius = 110, x = 174 + radius * Math.cos(phase), y = 155 - radius * Math.sin(phase);
      circle(174, 155, radius, "#567d83", true);
      circle(174, 155, 27, "#4799cc");
      circle(x, y, 16, light);
      const point = phase * b + Math.PI;
      circle(x + 13 * Math.cos(point), y - 13 * Math.sin(point), 5, brown);
      line(174, 155, x, y, "#74aba2");
      text(454, 105, "\u7EA2\u70B9\u4EE3\u8868\u6708\u9762\u5730\u6807", brown);
      text(454, 153, "\u81EA\u8F6C / \u516C\u8F6C = " + b);
      const angle = deg(Math.acos(clip(Math.cos(point - phase - Math.PI))));
      text(454, 210, "\u504F\u79BB\u6B63\u5BF9\u65B9\u5411 " + angle.toFixed(0) + "\xB0");
      answer = b === 1 ? "\u540C\u6B65\u81EA\u8F6C\u3002\u7ED5\u5730\u7403\u4E00\u5468\u4E5F\u81EA\u8F6C\u4E00\u5468\uFF0C\u6240\u4EE5\u6807\u8BB0\u59CB\u7EC8\u9762\u5411\u5730\u7403\u3002" : "\u8C03\u6574\u516C\u8F6C\u4F4D\u7F6E\uFF0C\u770B\u6807\u8BB0\u80FD\u5426\u4E00\u76F4\u671D\u5411\u5730\u7403\u3002";
    }
    el.querySelector(".labval").textContent = answer;
  }
  el.querySelector("#compareLab").onclick = () => {
    const values = inputs.map((i) => i.value), card2 = document.createElement("section");
    card2.className = "panel";
    const text2 = document.createElement("p");
    text2.textContent = rows.map(([n, u], i) => n + " " + values[i] + u).join(" \xB7 ");
    const val = document.createElement("p");
    val.textContent = el.querySelector(".labval").textContent;
    const recall = document.createElement("button");
    recall.textContent = "\u8FD8\u539F\u8FD9\u4E00\u7EC4";
    recall.onclick = () => {
      inputs.forEach((input, i) => input.value = values[i]);
      redraw();
      el.querySelector("canvas").scrollIntoView({ block: "center" });
    };
    const remove = document.createElement("button");
    remove.textContent = "\u79FB\u9664";
    remove.onclick = () => card2.remove();
    card2.append(text2, val, recall, remove);
    records.prepend(card2);
    card2.scrollIntoView({ block: "nearest" });
  };
  inputs.forEach((i) => i.oninput = redraw);
  el.querySelector("#resetLab").onclick = () => {
    inputs.forEach((inp, i) => inp.value = rows[i][4]);
    redraw();
  };
  if (id === 7) el.querySelector("#tone").onclick = async () => {
    const ac = new AudioContext(), o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = +inputs[0].value;
    g.gain.setValueAtTime(0, ac.currentTime);
    g.gain.linearRampToValueAtTime(+inputs[1].value * 6e-4, ac.currentTime + 0.04);
    g.gain.linearRampToValueAtTime(0, ac.currentTime + 1);
    o.connect(g).connect(ac.destination);
    o.onended = () => ac.close();
    o.start();
    o.stop(ac.currentTime + 1);
  };
  if (id === 11) c.canvas.onclick = (e) => {
    const x = e.offsetX * 640 / c.canvas.clientWidth, y = e.offsetY * 320 / c.canvas.clientHeight, i = Math.round((x - 61) / 74);
    if (i >= 0 && i < 8 && Math.hypot(x - 61 - i * 74, y - 149) < 30) {
      inputs[0].value = Number(inputs[0].value) ^ 1 << 7 - i;
      redraw();
    }
  };
  if ([0, 1, 5, 8, 13, 15].includes(id)) {
    let frame = function(t) {
      if (!active2 || !el.isConnected) return;
      field.value = +field.min + (t - start) % 9e3 / 9e3 * (field.max - field.min);
      redraw();
      requestAnimationFrame(frame);
    };
    const play = document.createElement("button");
    play.textContent = "\u64AD\u653E\u53D8\u5316";
    el.querySelector("#resetLab").after(play);
    let active2 = false, start;
    const field = inputs[[8, 13].includes(id) ? 2 : 0];
    play.onclick = () => {
      active2 = !active2;
      play.textContent = active2 ? "\u6682\u505C" : "\u64AD\u653E\u53D8\u5316";
      if (active2) {
        start = performance.now() - 9e3 * (field.value - field.min) / (field.max - field.min);
        requestAnimationFrame(frame);
      }
    };
    el.oninput = () => {
      if (active2) play.click();
    };
    el.querySelector("#resetLab").addEventListener("click", () => {
      if (active2) play.click();
    });
  }
  redraw();
}

// src/records.js
var collections = [
  "settings",
  "memos",
  "drafts",
  "errata",
  "favs",
  "concepts",
  "words",
  "learned",
  "history",
  "progress",
  "anchors"
];
var writing = /* @__PURE__ */ new Set(["memos", "drafts", "errata"]);
var equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
var keys = (a, b) => /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)]);
function prepare(s) {
  var _a;
  s.clocks ?? (s.clocks = {});
  s.versions ?? (s.versions = {});
  s.lastTime ?? (s.lastTime = s.time);
  for (const field of collections) {
    const records = s[field] ?? (s[field] = {});
    const times = (_a = s.clocks)[field] ?? (_a[field] = {});
    for (const k of Object.keys(records)) times[k] ?? (times[k] = s.time);
  }
  return s;
}
function keep(s, field, key2, value, time) {
  if (!writing.has(field) || !value) return;
  const id = JSON.stringify([field, key2, time, value]);
  s.versions[id] = { field, key: key2, value, time };
}
function assign(s, field, k, value, time) {
  if (value === void 0) delete s[field][k];
  else s[field][k] = value;
  s.clocks[field][k] = time;
}
function commit(local, base, remote) {
  const now = Math.max(Date.now(), base.time + 1, remote.time + 1);
  const out = structuredClone(remote);
  for (const field of collections) {
    for (const k of keys(base[field], local[field])) {
      const value = local[field][k];
      if (equal(base[field][k], value)) continue;
      if (!equal(base[field][k], remote[field][k]) && !equal(value, remote[field][k]))
        keep(out, field, k, remote[field][k], remote.clocks[field][k]);
      assign(out, field, k, value, now);
    }
  }
  if (local.last !== base.last) {
    out.last = local.last;
    out.lastTime = now;
  }
  out.time = now;
  Object.assign(local, out);
}
function combine(local, source) {
  const result = structuredClone(local);
  Object.assign(result.versions, source.versions);
  let added = 0, changed = 0, conflicts = 0, removed = 0;
  for (const field of collections) {
    for (const [k, t] of Object.entries(source.clocks[field])) {
      const current = local.clocks[field][k] ?? -1;
      const a = local[field][k], b = source[field][k];
      const incoming = t > current || t === current && b === void 0;
      if (!equal(a, b) && writing.has(field) && a && b) {
        keep(result, field, k, incoming ? a : b, incoming ? current : t);
        conflicts++;
      }
      if (!incoming) continue;
      if (!equal(a, b)) {
        if (b === void 0) removed++;
        else if (a === void 0) added++;
        else changed++;
      }
      assign(result, field, k, b, t);
    }
  }
  if (source.lastTime > local.lastTime || !source.lastTime && !local.lastTime && source.last !== "") {
    result.last = source.last;
    result.lastTime = source.lastTime;
  }
  result.time = Math.max(local.time, source.time);
  return {
    result,
    summary: "\u65B0\u589E " + added + " \u9879\uFF0C\u66F4\u65B0 " + changed + " \u9879\uFF0C\u5220\u9664 " + removed + " \u9879\uFF0C\u4FDD\u7559\u51B2\u7A81\u526F\u672C " + conflicts + " \u4EFD"
  };
}

// src/backup.js
var MAX_BACKUP_BYTES = 16 * 1024 * 1024;
var MAX_BACKUP_MB = 16;
var ENVELOPE_FORMAT = "why1980-v1";
var PAYLOAD_VERSION = 2;
var PAYLOAD_KIND = "why1980-backup";
var TOKEN_FIELD = "resetToken";
var MAX_TEXT = 2e6;
var MAX_KEY = 300;
var MAX_ENTRIES = 2e5;
var encoder = new TextEncoder();
var isPlain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
var own = (obj, key2) => Object.prototype.hasOwnProperty.call(obj, key2);
var fail = (message) => {
  throw Error(message);
};
var textBytes = (text) => encoder.encode(text).byteLength;
var BOOL_SETTINGS = ["guide", "terms", "correction", "science", "history", "related", "night", "classic", "printNotes"];
var NUM_SETTINGS = { size: [12, 60, true], line: [1, 4, false], zoom: [60, 215, true], pinyin: [0, 3, true], notes: [0, 2, true] };
var LAYOUTS = ["flow", "page", "compare"];
var COLLECTIONS = ["settings", "memos", "drafts", "errata", "favs", "concepts", "words", "learned", "history", "progress", "anchors"];
var WRITING = ["memos", "drafts", "errata"];
function fromB64(text, what) {
  if (typeof text !== "string" || !text || text.length % 4 !== 0 || text.length > MAX_BACKUP_BYTES * 2)
    fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548\uFF08" + what + "\u7F16\u7801\uFF09");
  const pad = text.endsWith("==") ? 2 : text.endsWith("=") ? 1 : 0;
  const bodyLen = text.length - pad;
  for (let i = 0; i < bodyLen; i++) {
    const c = text.charCodeAt(i);
    const ok = c >= 65 && c <= 90 || c >= 97 && c <= 122 || c >= 48 && c <= 57 || c === 43 || c === 47;
    if (!ok) fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548\uFF08" + what + "\u7F16\u7801\uFF09");
  }
  try {
    const bin = atob(text);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548\uFF08" + what + "\u7F16\u7801\uFF09");
  }
}
function parseEnvelope(text) {
  if (typeof text !== "string" || !text) fail("\u5907\u4EFD\u6587\u4EF6\u5185\u5BB9\u4E3A\u7A7A");
  if (textBytes(text) > MAX_BACKUP_BYTES) fail("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
  let box;
  try {
    box = JSON.parse(text);
  } catch {
    fail("\u5907\u4EFD\u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 JSON");
  }
  if (!isPlain(box)) fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548");
  for (const key2 of Object.keys(box))
    if (!["format", "iv", "salt", "cipher"].includes(key2)) fail("\u5907\u4EFD\u6587\u4EF6\u5305\u542B\u672A\u77E5\u5B57\u6BB5\uFF1A" + key2.slice(0, 30));
  if (box.format !== ENVELOPE_FORMAT) fail("\u6587\u4EF6\u683C\u5F0F\u4E0D\u5339\u914D");
  const iv = fromB64(box.iv, "iv");
  const salt = fromB64(box.salt, "salt");
  const cipher = fromB64(box.cipher, "\u5BC6\u6587");
  if (iv.length !== 12) fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548\uFF08iv \u957F\u5EA6\uFF09");
  if (salt.length !== 16) fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548\uFF08salt \u957F\u5EA6\uFF09");
  if (cipher.length < 17) fail("\u5907\u4EFD\u6587\u4EF6\u683C\u5F0F\u65E0\u6548\uFF08\u5BC6\u6587\u957F\u5EA6\uFF09");
  return { iv, salt, cipher };
}
function makeBudget() {
  let total = 0;
  return (count) => {
    total += count;
    if (total > MAX_ENTRIES) fail("\u5907\u4EFD\u6761\u76EE\u6570\u91CF\u8D85\u51FA\u4E0A\u9650");
  };
}
function validKey(key2, where) {
  if (typeof key2 !== "string" || !key2 || key2.length > MAX_KEY || /[\u0000-\u001f]/.test(key2))
    fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u952E\u540D\u65E0\u6548");
  return key2;
}
function validateSettings(value) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u8BBE\u7F6E\u683C\u5F0F\u65E0\u6548");
  const out = {};
  for (const key2 of Object.keys(value)) {
    const v = value[key2];
    if (BOOL_SETTINGS.includes(key2)) {
      if (typeof v !== "boolean") fail('\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u8BBE\u7F6E "' + key2 + '" \u5E94\u4E3A\u5E03\u5C14\u503C');
      out[key2] = v;
    } else if (key2 === "layout") {
      if (typeof v !== "string" || !LAYOUTS.includes(v)) fail("\u5907\u4EFD\u4E2D\u7684\u7248\u5F0F\u8BBE\u7F6E\u65E0\u6548");
      out[key2] = v;
    } else if (own(NUM_SETTINGS, key2)) {
      const [min, max, int] = NUM_SETTINGS[key2];
      if (typeof v !== "number" || !Number.isFinite(v) || int && !Number.isInteger(v) || v < min || v > max)
        fail('\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u8BBE\u7F6E "' + key2 + '" \u6570\u503C\u65E0\u6548\u6216\u8D85\u51FA\u8303\u56F4');
      out[key2] = v;
    } else fail("\u5907\u4EFD\u5305\u542B\u672A\u77E5\u7684\u9605\u8BFB\u8BBE\u7F6E\u9879\uFF1A" + String(key2).slice(0, 30));
  }
  return out;
}
function validRange(value, where) {
  if (value === void 0 || value === null) return null;
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u8303\u56F4\u683C\u5F0F\u65E0\u6548");
  for (const key2 of Object.keys(value))
    if (!["start", "end"].includes(key2)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u8303\u56F4\u5305\u542B\u672A\u77E5\u5B57\u6BB5");
  const { start, end } = value;
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end < start || end > MAX_TEXT)
    fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u8303\u56F4\u65E0\u6548");
  return { start, end };
}
function validateRecord(value, where) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u683C\u5F0F\u65E0\u6548");
  for (const key2 of Object.keys(value))
    if (!["text", "quote", "range"].includes(key2)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u5305\u542B\u672A\u77E5\u5B57\u6BB5");
  if (typeof value.text !== "string" || value.text.length > MAX_TEXT) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u6587\u5B57\u5185\u5BB9\u65E0\u6548\u6216\u8FC7\u957F");
  if (typeof value.quote !== "string" || value.quote.length > MAX_TEXT) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u5F15\u6587\u5185\u5BB9\u65E0\u6548\u6216\u8FC7\u957F");
  const out = { text: value.text, quote: value.quote };
  const range = validRange(value.range, where);
  if (range) out.range = range;
  else if (own(value, "range")) out.range = null;
  return out;
}
function mapTimestamps(value, where, budget) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u683C\u5F0F\u65E0\u6548");
  const entries = Object.entries(value);
  budget(entries.length);
  const out = {};
  for (const [key2, v] of entries) {
    validKey(key2, where);
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > Number.MAX_SAFE_INTEGER)
      fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u8BB0\u5F55\u503C\u65E0\u6548");
    out[key2] = v;
  }
  return out;
}
function mapText(value, where, budget) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u683C\u5F0F\u65E0\u6548");
  const entries = Object.entries(value);
  budget(entries.length);
  const out = {};
  for (const [key2, v] of entries) {
    validKey(key2, where);
    if (typeof v !== "string" || v.length > 1e3) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u8BB0\u5F55\u503C\u65E0\u6548");
    out[key2] = v;
  }
  return out;
}
function mapRecords(value, where, budget) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u683C\u5F0F\u65E0\u6548");
  const entries = Object.entries(value);
  budget(entries.length);
  const out = {};
  for (const [key2, v] of entries) {
    validKey(key2, where);
    if (!key2.includes("/")) fail("\u5907\u4EFD\u4E2D\u7684" + where + "\u952E\u540D\u65E0\u6548");
    out[key2] = validateRecord(v, where);
  }
  return out;
}
function mapAnchors(value, budget) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u683C\u5F0F\u65E0\u6548");
  const entries = Object.entries(value);
  budget(entries.length);
  const out = {};
  for (const [key2, v] of entries) {
    validKey(key2, "\u9605\u8BFB\u4F4D\u7F6E");
    if (!isPlain(v)) fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u683C\u5F0F\u65E0\u6548");
    for (const field of Object.keys(v))
      if (!["y", "layout", "node", "offset"].includes(field)) fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u5305\u542B\u672A\u77E5\u5B57\u6BB5");
    const { y, layout, node: node2, offset } = v;
    if (typeof y !== "number" || !Number.isFinite(y) || y < 0) fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u6570\u503C\u65E0\u6548");
    if (layout !== void 0 && (typeof layout !== "string" || !LAYOUTS.includes(layout)))
      fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u7248\u5F0F\u65E0\u6548");
    if (node2 !== void 0 && node2 !== null && (typeof node2 !== "string" || node2.length > 2e3))
      fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u8282\u70B9\u65E0\u6548");
    if (offset !== void 0 && (typeof offset !== "number" || !Number.isFinite(offset)))
      fail("\u5907\u4EFD\u4E2D\u7684\u9605\u8BFB\u4F4D\u7F6E\u504F\u79FB\u65E0\u6548");
    const item = { y };
    if (layout !== void 0) item.layout = layout;
    if (node2 !== void 0) item.node = node2;
    if (offset !== void 0) item.offset = offset;
    out[key2] = item;
  }
  return out;
}
function mapVersions(value, budget) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u683C\u5F0F\u65E0\u6548");
  const entries = Object.entries(value);
  budget(entries.length);
  const out = {};
  for (const [id, v] of entries) {
    if (typeof id !== "string" || !id || id.length > MAX_TEXT + 1e3) fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u952E\u540D\u65E0\u6548");
    if (!isPlain(v)) fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u683C\u5F0F\u65E0\u6548");
    for (const field of Object.keys(v))
      if (!["field", "key", "value", "time"].includes(field)) fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u5305\u542B\u672A\u77E5\u5B57\u6BB5");
    if (!WRITING.includes(v.field)) fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u7C7B\u578B\u65E0\u6548");
    validKey(v.key, "\u51B2\u7A81\u526F\u672C");
    if (!v.key.includes("/")) fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u952E\u540D\u65E0\u6548");
    if (typeof v.time !== "number" || !Number.isFinite(v.time) || v.time < 0)
      fail("\u5907\u4EFD\u4E2D\u7684\u51B2\u7A81\u526F\u672C\u65F6\u95F4\u65E0\u6548");
    out[id] = { field: v.field, key: v.key, value: validateRecord(v.value, "\u51B2\u7A81\u526F\u672C"), time: v.time };
  }
  return out;
}
function mapClocks(value, budget) {
  if (!isPlain(value)) fail("\u5907\u4EFD\u4E2D\u7684\u4FEE\u6539\u65F6\u95F4\u683C\u5F0F\u65E0\u6548");
  const out = {};
  for (const field of Object.keys(value)) {
    if (!COLLECTIONS.includes(field)) fail("\u5907\u4EFD\u4E2D\u7684\u4FEE\u6539\u65F6\u95F4\u5305\u542B\u672A\u77E5\u96C6\u5408");
    out[field] = mapTimestamps(value[field], "\u4FEE\u6539\u65F6\u95F4", budget);
  }
  return out;
}
function validateState(input, { ids, checkLast = true, allowToken = false, strict = false } = {}) {
  if (!isPlain(input)) fail("\u5907\u4EFD\u4E2D\u7684\u4E66\u623F\u72B6\u6001\u683C\u5F0F\u65E0\u6548");
  const allowed = [
    "settings",
    "favs",
    "words",
    "memos",
    "drafts",
    "errata",
    "concepts",
    "learned",
    "history",
    "progress",
    "anchors",
    "versions",
    "clocks",
    "last",
    "time",
    "lastTime"
  ];
  for (const key2 of Object.keys(input)) {
    if (key2 === TOKEN_FIELD && allowToken) {
      if (typeof input[key2] !== "string") fail("\u5907\u4EFD\u4E2D\u7684\u6E05\u9664\u4EE4\u724C\u683C\u5F0F\u65E0\u6548");
      continue;
    }
    if (!allowed.includes(key2)) fail("\u5907\u4EFD\u4E2D\u7684\u4E66\u623F\u72B6\u6001\u5305\u542B\u672A\u77E5\u5B57\u6BB5\uFF1A" + String(key2).slice(0, 30));
  }
  const required = ["settings", "favs", "words", "memos", "history", "last", "time"];
  if (strict) required.push("drafts", "errata", "concepts", "learned", "progress", "anchors", "versions", "clocks", "lastTime");
  for (const key2 of required) if (!own(input, key2)) fail("\u5907\u4EFD\u5185\u5BB9\u4E0D\u5B8C\u6574\uFF1A\u7F3A\u5C11 " + key2);
  if (typeof input.time !== "number" || !Number.isFinite(input.time) || input.time < 0 || input.time > Number.MAX_SAFE_INTEGER)
    fail("\u5907\u4EFD\u4E2D\u7684\u8BB0\u5F55\u65F6\u95F4\u65E0\u6548");
  const lastTime = input.lastTime === void 0 ? input.time : input.lastTime;
  if (typeof lastTime !== "number" || !Number.isFinite(lastTime) || lastTime < 0 || lastTime > Number.MAX_SAFE_INTEGER)
    fail("\u5907\u4EFD\u4E2D\u7684\u8BB0\u5F55\u65F6\u95F4\u65E0\u6548");
  if (typeof input.last !== "string" || input.last.length > MAX_KEY) fail("\u5907\u4EFD\u4E2D\u7684\u7EED\u8BFB\u4F4D\u7F6E\u683C\u5F0F\u65E0\u6548");
  if (checkLast && input.last && ids && !ids.has(input.last)) fail("\u5907\u4EFD\u4E2D\u7684\u7EED\u8BFB\u4F4D\u7F6E\u6307\u5411\u4E0D\u5B58\u5728\u7684\u7BC7\u76EE");
  const budget = makeBudget();
  const state2 = {
    settings: validateSettings(input.settings),
    favs: mapTimestamps(input.favs, "\u6536\u85CF", budget),
    words: mapText(input.words, "\u751F\u5B57\u672C", budget),
    memos: mapRecords(input.memos, "\u7B14\u8BB0", budget),
    drafts: input.drafts === void 0 ? {} : mapRecords(input.drafts, "\u8349\u7A3F", budget),
    errata: input.errata === void 0 ? {} : mapRecords(input.errata, "\u52D8\u8BEF", budget),
    concepts: input.concepts === void 0 ? {} : mapTimestamps(input.concepts, "\u6536\u85CF\u6982\u5FF5", budget),
    learned: input.learned === void 0 ? {} : mapText(input.learned, "\u8BC6\u5B57\u8BB0\u5F55", budget),
    history: mapTimestamps(input.history, "\u9605\u8BFB\u8DB3\u8FF9", budget),
    progress: input.progress === void 0 ? {} : mapTimestamps(input.progress, "\u9605\u8BFB\u8FDB\u5EA6", budget),
    anchors: input.anchors === void 0 ? {} : mapAnchors(input.anchors, budget),
    versions: input.versions === void 0 ? {} : mapVersions(input.versions, budget),
    clocks: input.clocks === void 0 ? {} : mapClocks(input.clocks, budget),
    last: input.last,
    time: input.time,
    lastTime
  };
  return prepare(state2);
}
function validatePayload(obj, { ids } = {}) {
  if (!isPlain(obj)) fail("\u5907\u4EFD\u5185\u5BB9\u7ED3\u6784\u65E0\u6548");
  let version = 1;
  if (own(obj, "version")) {
    if (obj.version !== PAYLOAD_VERSION) fail("\u5907\u4EFD\u7248\u672C\u4E0D\u53D7\u652F\u6301");
    version = PAYLOAD_VERSION;
  }
  const allowed = version === 2 ? ["version", "kind", "exportedAt", "user", "state"] : ["user", "state"];
  for (const key2 of Object.keys(obj))
    if (!allowed.includes(key2)) fail("\u5907\u4EFD\u5185\u5BB9\u5305\u542B\u672A\u77E5\u5B57\u6BB5\uFF1A" + String(key2).slice(0, 30));
  if (version === 2) {
    if (obj.kind !== PAYLOAD_KIND) fail("\u5907\u4EFD\u5185\u5BB9\u683C\u5F0F\u65E0\u6548");
    if (typeof obj.exportedAt !== "string" || obj.exportedAt.length > 40) fail("\u5907\u4EFD\u5BFC\u51FA\u65F6\u95F4\u65E0\u6548");
  }
  if (typeof obj.user !== "string" || !obj.user.trim() || obj.user.length > 80) fail("\u5907\u4EFD\u4E2D\u7684\u4E66\u623F\u540D\u79F0\u65E0\u6548");
  if (!isPlain(obj.state)) fail("\u5907\u4EFD\u4E2D\u7684\u4E66\u623F\u72B6\u6001\u683C\u5F0F\u65E0\u6548");
  if (version === 2 && own(obj.state, TOKEN_FIELD)) fail("\u5907\u4EFD\u5185\u5BB9\u5305\u542B\u672C\u673A\u6E05\u9664\u4EE4\u724C");
  const state2 = validateState(obj.state, {
    ids,
    allowToken: version === 1,
    strict: version === 2,
    checkLast: true
  });
  return { version, user: obj.user, state: state2 };
}
function buildPayload(user2, state2) {
  if (typeof user2 !== "string" || !user2.trim() || user2.length > 80) fail("\u4E66\u623F\u540D\u79F0\u65E0\u6548");
  if (!isPlain(state2)) fail("\u4E66\u623F\u72B6\u6001\u65E0\u6548");
  const clean = structuredClone(state2);
  delete clean[TOKEN_FIELD];
  return {
    version: PAYLOAD_VERSION,
    kind: PAYLOAD_KIND,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    user: user2,
    state: clean
  };
}

// src/sync.js
var $ = (id) => document.getElementById(id);
var en = new TextEncoder();
var de = new TextDecoder();
var b64 = (a) => {
  let s = "";
  for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.slice(i, i + 8192));
  return btoa(s);
};
async function key(pass, salt) {
  if (pass.length < 10) throw Error("\u8BF7\u8BBE\u7F6E\u81F3\u5C11 10 \u4E2A\u5B57\u7B26\u7684\u5907\u4EFD\u53E3\u4EE4");
  const raw = await crypto.subtle.importKey("raw", en.encode(pass), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: 6e5, salt },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
async function vault(payload, pass, read = false, options = {}) {
  if (read) {
    const box = parseEnvelope(payload);
    if (pass.length < 10) throw Error("\u8BF7\u8BBE\u7F6E\u81F3\u5C11 10 \u4E2A\u5B57\u7B26\u7684\u5907\u4EFD\u53E3\u4EE4");
    let buf;
    try {
      buf = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: box.iv },
        await key(pass, box.salt),
        box.cipher
      );
    } catch {
      throw Error("\u53E3\u4EE4\u9519\u8BEF\uFF0C\u6216\u5907\u4EFD\u6587\u4EF6\u5DF2\u635F\u574F");
    }
    if (buf.byteLength > MAX_BACKUP_BYTES) throw Error("\u5907\u4EFD\u5185\u5BB9\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
    let text;
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch {
      throw Error("\u5907\u4EFD\u5185\u5BB9\u7F16\u7801\u65E0\u6548");
    }
    let obj;
    try {
      obj = JSON.parse(text);
    } catch {
      throw Error("\u5907\u4EFD\u5185\u5BB9\u4E0D\u662F\u6709\u6548\u7684 JSON");
    }
    return validatePayload(obj, options);
  }
  const iv = crypto.getRandomValues(new Uint8Array(12)), salt = crypto.getRandomValues(new Uint8Array(16));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await key(pass, salt),
    en.encode(JSON.stringify(payload))
  );
  return JSON.stringify({
    format: "why1980-v1",
    iv: b64(iv),
    salt: b64(salt),
    cipher: b64(new Uint8Array(cipher))
  });
}
async function readLimitedText(resp) {
  const len = resp.headers.get("content-length");
  if (len && Number(len) > MAX_BACKUP_BYTES) {
    try {
      await resp.body?.cancel();
    } catch {
    }
    throw Error("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
  }
  if (!resp.body) {
    const text2 = await resp.text();
    if (textBytes(text2) > MAX_BACKUP_BYTES) throw Error("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
    return text2;
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BACKUP_BYTES) {
        try {
          await reader.cancel();
        } catch {
        }
        throw Error("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
      }
      chunks.push(value);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
    }
  }
  const merged = new Uint8Array(total);
  let at = 0;
  for (const chunk of chunks) {
    merged.set(chunk, at);
    at += chunk.byteLength;
  }
  const text = de.decode(merged);
  if (textBytes(text) > MAX_BACKUP_BYTES) throw Error("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
  return text;
}
function settingsSync({ modal: modal2, state: state2, user: user2, toast: toast2, esc: esc2, restore, save: save2, readSnapshot: readSnapshot2, ids }) {
  modal2(
    "\u540C\u6B65\u4E0E\u5907\u4EFD",
    '<h3>\u4E2A\u4EBA\u9605\u8BFB\u8BB0\u5F55</h3><p>\u4F7F\u7528\u76F8\u540C\u7684\u5907\u4EFD\u53E3\u4EE4\uFF0C\u5728\u53E6\u4E00\u53F0\u8BBE\u5907\u4E0A\u6062\u590D\u6536\u85CF\u3001\u7B14\u8BB0\u548C\u9605\u8BFB\u8BB0\u5F55\u3002\u4E66\u7684\u6B63\u6587\u4E0D\u8FDB\u5165\u5907\u4EFD\u3002</p><p class="hint">\u52A0\u5BC6\u53EA\u7528\u4E8E\u5BFC\u51FA\u7684\u5907\u4EFD\u6587\u4EF6\uFF1B\u672C\u673A\u4E66\u623F\u8BB0\u5F55\u4E0E\u6062\u590D\u524D\u5FEB\u7167\u4ECD\u662F\u660E\u6587\uFF0C\u6E05\u9664\u4E2A\u4EBA\u6570\u636E\u8BF7\u7528\u300C\u6211\u7684\u4E66\u623F \u2192 \u6570\u636E\u4E0E\u9690\u79C1 \u2192 \u6E05\u9664\u6211\u7684\u4E66\u623F\u300D\u3002</p><label>\u8BFB\u53D6\u65B9\u5F0F<select id="restoreMode"><option value="merge">\u5408\u5E76\u8BB0\u5F55\uFF0C\u9010\u9879\u53D6\u8F83\u65B0\u7248\u672C</option><option value="replace">\u5B8C\u6574\u6062\u590D\uFF0C\u66FF\u6362\u5F53\u524D\u4E66\u623F</option></select></label><p class="hint">\u8BFB\u53D6\u524D\u81EA\u52A8\u4FDD\u7559\u4E00\u4EFD\u672C\u673A\u5FEB\u7167\u3002\u5408\u5E76\u4FDD\u7559\u5220\u9664\u8BB0\u5F55\uFF0C\u65E7\u7248\u5907\u4EFD\u6CA1\u6709\u9010\u6761\u65F6\u95F4\uFF0C\u51B2\u7A81\u7684\u6587\u5B57\u53EF\u5728\u4E0B\u65B9\u67E5\u770B\u3002</p><label>\u53E3\u4EE4<input class="grow" type="password" autocomplete="off" id="secret" placeholder="\u81F3\u5C11 10 \u4E2A\u5B57\u7B26\uFF0C\u8BF7\u59A5\u5584\u4FDD\u7BA1"></label><div class="flex"><button id="backup" class="main">\u4FDD\u5B58\u52A0\u5BC6\u6587\u4EF6</button><label class="btn">\u8BFB\u53D6\u5907\u4EFD<input type="file" id="restore" accept=".json" hidden></label></div><p class="hint">\u5907\u4EFD\u6587\u4EF6\u4F7F\u7528\u53E3\u4EE4\u52A0\u5BC6\uFF0C\u5927\u5C0F\u4E0A\u9650 ' + MAX_BACKUP_MB + ' MB\u3002\u8BFB\u53D6\u65F6\u4F1A\u6821\u9A8C\u683C\u5F0F\u3001\u5B57\u6BB5\u7C7B\u578B\u4E0E\u7EED\u8BFB\u4F4D\u7F6E\uFF1B\u53E3\u4EE4\u9519\u8BEF\u3001\u6821\u9A8C\u5931\u8D25\u6216\u5199\u5165\u5931\u8D25\u90FD\u4E0D\u4F1A\u6539\u52A8\u5F53\u524D\u4E66\u623F\u4E0E\u6062\u590D\u524D\u5FEB\u7167\u3002</p><button id="undoRestore">\u64A4\u9500\u4E0A\u6B21\u6062\u590D</button><details id="copies"><summary>\u67E5\u770B\u51B2\u7A81\u526F\u672C</summary></details><h3>\u81EA\u6709 WebDAV \u540C\u6B65</h3><p class="hint">\u53EF\u9009\u3002\u586B\u5199\u5141\u8BB8\u672C\u7F51\u7AD9\u8DE8\u57DF GET / PUT \u7684 HTTPS \u6587\u4EF6\u5730\u5740\u3002\u4EC5\u5728\u70B9\u51FB\u65F6\u4F20\u8F93\u52A0\u5BC6\u6570\u636E\uFF0C\u5BC6\u94A5\u548C\u767B\u5F55\u4FE1\u606F\u4E0D\u4F1A\u4FDD\u5B58\u3002</p><label>\u6587\u4EF6<input class="grow" id="cloud" type="url" placeholder="https://\u2026/reading.json"></label><label>\u7528\u6237<input class="grow" id="login" autocomplete="off"></label><label>\u5E94\u7528\u5BC6\u7801<input class="grow" id="pass" type="password" autocomplete="off"></label><div class="flex"><button id="pull">\u8BFB\u53D6\u8FDC\u7AEF</button><button id="push">\u4E0A\u4F20\u5F53\u524D\u8BB0\u5F55</button></div><div id="syncstatus" class="note"></div>'
  );
  const fail2 = (err) => {
    const msg = err && err.message ? err.message : String(err);
    if ($("syncstatus")) $("syncstatus").textContent = "\u8BFB\u53D6\u5931\u8D25\uFF1A" + msg;
    return msg;
  };
  const pass = () => $("secret").value;
  const undo = $("undoRestore");
  undo.disabled = !readSnapshot2();
  undo.onclick = async () => {
    try {
      const snap = readSnapshot2();
      if (snap && confirm("\u6062\u590D\u5230\u4E0A\u6B21\u5BFC\u5165\u524D\u7684\u672C\u673A\u5FEB\u7167\uFF1F\u5F53\u524D\u8BB0\u5F55\u5C06\u4FDD\u5B58\u4E3A\u65B0\u7684\u5FEB\u7167\u3002")) {
        await restore(snap);
        if ($("syncstatus")) $("syncstatus").textContent = "\u5DF2\u6062\u590D\u5230\u4E0A\u6B21\u5BFC\u5165\u524D\u7684\u5FEB\u7167";
      } else undo.disabled = !snap;
    } catch (err) {
      fail2(err);
    }
  };
  const copies = $("copies");
  const entries = Object.values(state2.versions);
  copies.hidden = !entries.length;
  for (const { field, key: key2, value, time } of entries) {
    const block = document.createElement("section");
    block.className = "panel";
    block.innerHTML = "<small>" + { drafts: "\u8349\u7A3F", memos: "\u7B14\u8BB0", errata: "\u52D8\u8BEF" }[field] + " \xB7 " + esc2(key2.split("/")[0]) + " \xB7 " + new Date(time).toLocaleString() + "</small><p>" + esc2(value.quote) + '</p><textarea readonly aria-label="\u53EF\u590D\u5236\u7684\u6587\u5B57">' + esc2(value.text) + "</textarea>";
    copies.append(block);
  }
  const exportJSON = () => {
    save2();
    return vault(buildPayload(user2, state2), pass());
  };
  const merge = async (file) => {
    const selector = $("restoreMode"), replace = selector.value === "replace";
    if ($("syncstatus")) $("syncstatus").textContent = "\u6B63\u5728\u6821\u9A8C\u5907\u4EFD\u2026";
    const src = await vault(file, pass(), true, { ids });
    if (selector !== $("restoreMode")) {
      if ($("syncstatus")) $("syncstatus").textContent = "";
      return;
    }
    save2();
    const source = src.state;
    const combined = replace ? null : combine(state2, source);
    if (combined && combined.result.last && ids && !ids.has(combined.result.last))
      throw Error("\u5907\u4EFD\u4E2D\u7684\u7EED\u8BFB\u4F4D\u7F6E\u6307\u5411\u4E0D\u5B58\u5728\u7684\u7BC7\u76EE");
    const result = replace ? source : combined.result;
    const summary = replace ? "\u5B8C\u6574\u66FF\u6362\u5F53\u524D\u4E66\u623F\uFF0C\u5305\u62EC\u8BBE\u7F6E\u3001\u7B14\u8BB0\u4E0E\u7EED\u8BFB\u4F4D\u7F6E" : combined.summary;
    if (!confirm("\u8BFB\u53D6\u300C" + src.user + "\u300D\u7684\u5907\u4EFD\uFF1F\n" + summary + "\u3002\n\u5DF2\u81EA\u52A8\u9884\u7559\u64A4\u9500\u9009\u9879\u3002")) {
      if ($("syncstatus")) $("syncstatus").textContent = "";
      return;
    }
    await restore(result);
    toast2(replace ? "\u5DF2\u5B8C\u6574\u6062\u590D\u4E66\u623F" : summary);
    if ($("syncstatus")) $("syncstatus").textContent = replace ? "\u5DF2\u5B8C\u6574\u6062\u590D\u4E66\u623F" : "\u5DF2\u5408\u5E76\u6062\u590D\uFF1A" + summary;
  };
  $("backup").onclick = async () => {
    try {
      const s = await exportJSON(), url2 = URL.createObjectURL(new Blob([s], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url2;
      a.download = "\u9605\u8BFB\u5907\u4EFD-" + user2 + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url2), 2500);
      if ($("syncstatus")) $("syncstatus").textContent = "\u5DF2\u751F\u6210\u52A0\u5BC6\u5907\u4EFD\uFF08" + user2 + "\uFF09";
    } catch (err) {
      fail2(err);
    }
  };
  $("restore").onchange = async (ev) => {
    const f = ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    if (f.size > MAX_BACKUP_BYTES) {
      fail2(Error("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650"));
      return;
    }
    try {
      const text = await f.text();
      if (textBytes(text) > MAX_BACKUP_BYTES) throw Error("\u5907\u4EFD\u6587\u4EF6\u8D85\u8FC7 " + MAX_BACKUP_MB + " MB \u4E0A\u9650");
      await merge(text);
    } catch (err) {
      fail2(err);
    }
  };
  for (const name of ["push", "pull"])
    $(name).onclick = async () => {
      try {
        const u = new URL($("cloud").value);
        if (u.protocol !== "https:" || u.username || u.password)
          throw Error("\u8BF7\u4F7F\u7528\u4E0D\u542B\u767B\u5F55\u51ED\u636E\u7684 HTTPS \u6587\u4EF6\u5730\u5740");
        const headers = {};
        if ($("login").value)
          headers.Authorization = "Basic " + b64(en.encode($("login").value + ":" + $("pass").value));
        const req = {
          method: "GET",
          headers,
          credentials: "omit",
          referrerPolicy: "no-referrer",
          redirect: "error",
          cache: "no-store"
        };
        if (name === "push") {
          if (!confirm("\u5C06\u5F53\u524D\u8BB0\u5F55\u52A0\u5BC6\u5199\u5165 " + u.host + "\uFF1F\u5DF2\u6709\u5907\u4EFD\u5C06\u88AB\u672C\u6B21\u4E0A\u4F20\u66FF\u6362\u3002")) return;
          req.method = "PUT";
          req.body = await exportJSON();
        }
        const resp = await fetch(u, req);
        if (!resp.ok) throw Error("\u540C\u6B65\u5931\u8D25\uFF0CHTTP " + resp.status);
        if (name === "pull") await merge(await readLimitedText(resp));
        else $("syncstatus").textContent = "\u4E0A\u4F20\u5B8C\u6210\u3000" + (/* @__PURE__ */ new Date()).toLocaleString();
      } catch (err) {
        fail2(err);
      }
    };
}

// src/graph.js
var cut = (s, l) => s.length > l ? s.slice(0, l) + "\u2026" : s;
function graph(center2, book2, terms2, cur2) {
  const a = typeof center2 === "string" && terms2[center2] ? center2 : null;
  const subjects = ["\u52A8\u7269", "\u690D\u7269", "\u7269\u7406", "\u5316\u5B66", "\u533B\u5B66", "\u6570\u5B66", "\u5929\u6587", "\u6C14\u8C61", "\u5730\u5B66"];
  const global = center2 === "all", discipline = String(center2).startsWith("cat-");
  const subject = discipline ? center2.slice(4) : "";
  const hub = global ? "\u4E5D\u5927\u5B66\u79D1" : discipline ? subject : a || "\u672C\u7BC7\u77E5\u8BC6";
  let related = [], leaf = [];
  if (global) related = subjects.map((s) => [s, "graph", "cat-" + s]);
  else if (discipline) {
    const subset = book2.filter((r) => r.volume === subject);
    const count = {};
    for (const r of subset) for (const w of r.tags) count[w] = (count[w] || 0) + 1;
    related = Object.keys(count).sort((x, y) => count[y] - count[x]).slice(0, 9).map((w) => [w, "graph", w]);
  } else if (a) {
    const counts = {};
    for (const n of terms2[a][2]) for (const w of book2[n].tags) if (w !== a) counts[w] = (counts[w] || 0) + 1;
    related = Object.keys(counts).sort((x, y) => counts[y] - counts[x]).slice(0, 6).map((w) => [w, "graph", w]);
    leaf = terms2[a][2].slice(0, 3).map((n) => [book2[n].volume + " " + (book2[n].k + 1), "go", book2[n].id]);
  } else {
    related = cur2.tags.map((w) => [w, "graph", w]);
    leaf = cur2.related.slice(0, 4).map(([n]) => [book2[n].volume + " " + (book2[n].k + 1), "go", book2[n].id]);
  }
  const items = [...related, ...leaf];
  const nodes = items.map(([w, action, value], i) => {
    const t = Math.PI * 2 * i / items.length - Math.PI / 2;
    const x = 270 + 193 * Math.cos(t), y = 205 + 165 * Math.sin(t);
    return ['<line stroke="#98b2a4" x1="270" y1="205" x2="' + x + '" y2="' + y + '"/>', '<g data-act="' + action + '" tabindex="0" role="button" data-val="' + value + '" transform="translate(' + x + "," + y + ')"><rect x="-59" y="-19" width="118" height="38" rx="19" fill="' + (i < related.length ? "var(--paper)" : "var(--warm)") + '" stroke="#99b7a7"/><text text-anchor="middle" dy="5">' + cut(w, 7) + "</text></g>"];
  });
  return '<svg class="map" id="map" viewBox="0 0 540 410" aria-label="\u53EF\u5E73\u79FB\u7684\u77E5\u8BC6\u5173\u8054\u56FE">' + nodes.map((x) => x[0]).join("") + nodes.map((x) => x[1]).join("") + '<g class="core" data-act="' + (a ? "term" : "graph") + '" data-val="' + (a || "all") + '"><rect x="204" y="180" width="132" height="50" rx="25" fill="#165e50"/><text x="270" y="210" text-anchor="middle">' + cut(hub, 8) + "</text></g></svg>";
}
function pan(svg) {
  let pos = [0, 0, 540, 410], origin = null;
  const set = () => svg.setAttribute("viewBox", pos.join(" "));
  const zoom2 = (f) => {
    if (pos[2] * f < 130 || pos[2] * f > 1200) return;
    pos = [pos[0] + pos[2] * (1 - f) / 2, pos[1] + pos[3] * (1 - f) / 2, pos[2] * f, pos[3] * f];
    set();
  };
  svg.onwheel = (ev) => {
    ev.preventDefault();
    zoom2(ev.deltaY > 0 ? 1.12 : 0.89);
  };
  svg.onpointerdown = (ev) => {
    if (ev.target.closest("g")) return;
    origin = [ev.clientX, ev.clientY, ...pos];
    svg.setPointerCapture(ev.pointerId);
  };
  svg.onpointermove = (ev) => {
    if (!origin) return;
    pos[0] = origin[2] - (ev.clientX - origin[0]) * pos[2] / svg.clientWidth;
    pos[1] = origin[3] - (ev.clientY - origin[1]) * pos[3] / svg.clientHeight;
    set();
  };
  svg.onlostpointercapture = () => origin = null;
  document.getElementById("zin").onclick = () => zoom2(0.8);
  document.getElementById("zout").onclick = () => zoom2(1.25);
}

// site/ai/integrity.js
var CHUNK_BYTES = 4 * 1024 * 1024;
var NATIVE_LIMIT = 8 * 1024 * 1024;
var HEX64 = /^[0-9a-f]{64}$/;
var K = new Int32Array([
  1116352408,
  1899447441,
  3049323471,
  3921009573,
  961987163,
  1508970993,
  2453635748,
  2870763221,
  3624381080,
  310598401,
  607225278,
  1426881987,
  1925078388,
  2162078206,
  2614888103,
  3248222580,
  3835390401,
  4022224774,
  264347078,
  604807628,
  770255983,
  1249150122,
  1555081692,
  1996064986,
  2554220882,
  2821834349,
  2952996808,
  3210313671,
  3336571891,
  3584528711,
  113926993,
  338241895,
  666307205,
  773529912,
  1294757372,
  1396182291,
  1695183700,
  1986661051,
  2177026350,
  2456956037,
  2730485921,
  2820302411,
  3259730800,
  3345764771,
  3516065817,
  3600352804,
  4094571909,
  275423344,
  430227734,
  506948616,
  659060556,
  883997877,
  958139571,
  1322822218,
  1537002063,
  1747873779,
  1955562222,
  2024104815,
  2227730452,
  2361852424,
  2428436474,
  2756734187,
  3204031479,
  3329325298
]);
function createSha256() {
  const H = new Int32Array([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);
  const w = new Int32Array(64);
  const buffer = new Uint8Array(64);
  let buffered = 0;
  let total = 0;
  function block(bytes, offset) {
    for (let i = 0; i < 16; i++, offset += 4)
      w[i] = bytes[offset] << 24 | bytes[offset + 1] << 16 | bytes[offset + 2] << 8 | bytes[offset + 3];
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      const s0 = (x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3;
      const s1 = (y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10;
      w[i] = w[i - 16] + s0 + w[i - 7] + s1 | 0;
    }
    let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (let i = 0; i < 64; i++) {
      const S1 = (e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7);
      const ch = e & f ^ ~e & g;
      const t1 = h + S1 + ch + K[i] + w[i] | 0;
      const S0 = (a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10);
      const maj = a & b ^ a & c ^ b & c;
      const t2 = S0 + maj | 0;
      h = g;
      g = f;
      f = e;
      e = d + t1 | 0;
      d = c;
      c = b;
      b = a;
      a = t1 + t2 | 0;
    }
    H[0] = H[0] + a | 0;
    H[1] = H[1] + b | 0;
    H[2] = H[2] + c | 0;
    H[3] = H[3] + d | 0;
    H[4] = H[4] + e | 0;
    H[5] = H[5] + f | 0;
    H[6] = H[6] + g | 0;
    H[7] = H[7] + h | 0;
  }
  return {
    update(chunk) {
      let pos = 0;
      const len = chunk.length;
      total += len;
      if (buffered) {
        const take = Math.min(64 - buffered, len);
        buffer.set(chunk.subarray(0, take), buffered);
        buffered += take;
        pos += take;
        if (buffered === 64) {
          block(buffer, 0);
          buffered = 0;
        }
      }
      while (pos + 64 <= len) {
        block(chunk, pos);
        pos += 64;
      }
      if (pos < len) {
        buffer.set(chunk.subarray(pos), 0);
        buffered = len - pos;
      }
    },
    hex() {
      const hi = Math.floor(total / 536870912);
      const lo = total % 536870912 * 8 >>> 0;
      const tail = new Uint8Array(buffered < 56 ? 64 : 128);
      tail.set(buffer.subarray(0, buffered));
      tail[buffered] = 128;
      const view2 = new DataView(tail.buffer);
      view2.setUint32(tail.length - 8, hi >>> 0, false);
      view2.setUint32(tail.length - 4, lo, false);
      block(tail, 0);
      if (tail.length === 128) block(tail, 64);
      let out = "";
      for (let i = 0; i < 8; i++) out += (H[i] >>> 0).toString(16).padStart(8, "0");
      return out;
    }
  };
}
function hasTrustedDigest(spec) {
  return !!spec && Number.isSafeInteger(spec.size) && spec.size >= 0 && typeof spec.sha256 === "string" && HEX64.test(spec.sha256);
}
function abortError() {
  const e = new Error("\u5DF2\u53D6\u6D88");
  e.name = "AbortError";
  return e;
}
var nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));
async function sha256Blob(blob, options = {}) {
  const { signal, onProgress, chunkSize = CHUNK_BYTES } = options;
  if (!blob || typeof blob.size !== "number") throw new TypeError("\u7F3A\u5C11\u53EF\u6821\u9A8C\u7684\u6587\u4EF6\u6570\u636E");
  if (signal?.aborted) throw abortError();
  if (blob.size <= NATIVE_LIMIT && globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
    if (signal?.aborted) throw abortError();
    onProgress?.(blob.size, blob.size);
    return Array.from(new Uint8Array(digest), (x) => x.toString(16).padStart(2, "0")).join("");
  }
  const hash = createSha256();
  for (let offset = 0; offset < blob.size; offset += chunkSize) {
    if (signal?.aborted) throw abortError();
    const end = Math.min(blob.size, offset + chunkSize);
    const bytes = new Uint8Array(await blob.slice(offset, end).arrayBuffer());
    if (signal?.aborted) throw abortError();
    hash.update(bytes);
    onProgress?.(end, blob.size);
    if (end < blob.size) await nextTick();
  }
  if (signal?.aborted) throw abortError();
  return hash.hex();
}
async function verifyBlob(blob, spec, options = {}) {
  if (!hasTrustedDigest(spec))
    throw Object.assign(
      new Error(options.missingMessage || "\u6821\u9A8C\u6E05\u5355\u7F3A\u5C11\u53EF\u4FE1\u7684 SHA-256 \u6458\u8981\uFF0C\u65E0\u6CD5\u786E\u8BA4\u6587\u4EF6\u5B8C\u6574\u6027\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C python src/assets.py \u5237\u65B0\u8D44\u6E90\u6E05\u5355\u3002"),
      { code: "SPEC" }
    );
  if (blob.size !== spec.size)
    throw Object.assign(new Error("\u6587\u4EF6\u5927\u5C0F\u4E0D\u7B26\uFF1A\u5E94\u4E3A " + spec.size + " \u5B57\u8282\uFF0C\u5B9E\u9645\u4E3A " + blob.size + " \u5B57\u8282\u3002"), { code: "SIZE" });
  const digest = await sha256Blob(blob, options);
  if (digest !== spec.sha256)
    throw Object.assign(
      new Error(
        "SHA-256 \u6458\u8981\u4E0D\u7B26\uFF08\u6587\u4EF6\u957F\u5EA6\u6B63\u786E\u4F46\u5185\u5BB9\u5DF2\u635F\u574F\u6216\u88AB\u66FF\u6362\uFF09\uFF1A\u5E94\u4E3A " + spec.sha256.slice(0, 16) + "\u2026\uFF0C\u5B9E\u9645\u4E3A " + digest.slice(0, 16) + "\u2026\u3002"
      ),
      { code: "DIGEST", actual: digest }
    );
  return digest;
}
async function verifyResponseBody(response, spec, options = {}) {
  const { signal, collect = false, type = response.headers?.get("content-type") || "", missingMessage } = options;
  if (!hasTrustedDigest(spec))
    throw Object.assign(
      new Error(missingMessage || "\u6821\u9A8C\u6E05\u5355\u7F3A\u5C11\u53EF\u4FE1\u7684 SHA-256 \u6458\u8981\uFF0C\u65E0\u6CD5\u786E\u8BA4\u6587\u4EF6\u5B8C\u6574\u6027\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C python src/assets.py \u5237\u65B0\u8D44\u6E90\u6E05\u5355\u3002"),
      { code: "SPEC" }
    );
  if (!response.body) {
    const blob = await response.blob();
    await verifyBlob(blob, spec, options);
    return collect ? new Blob([blob], { type }) : true;
  }
  if (signal?.aborted) throw abortError();
  const reader = response.body.getReader();
  const parts = [];
  const hash = createSha256();
  let total = 0, reported = 0, cancelled = false;
  try {
    for (; ; ) {
      if (signal?.aborted) {
        cancelled = true;
        await reader.cancel().catch(() => {
        });
        throw abortError();
      }
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || !value.byteLength) continue;
      total += value.byteLength;
      if (total > spec.size) {
        cancelled = true;
        await reader.cancel().catch(() => {
        });
        parts.length = 0;
        throw Object.assign(new Error("\u6587\u4EF6\u5927\u5C0F\u4E0D\u7B26\uFF1A\u5E94\u4E3A " + spec.size + " \u5B57\u8282\uFF0C\u5B9E\u9645\u5DF2\u8D85\u8FC7 " + spec.size + " \u5B57\u8282\u3002"), { code: "SIZE" });
      }
      hash.update(value);
      if (collect) parts.push(value);
      if (total - reported >= CHUNK_BYTES) {
        reported = total;
        options.onProgress?.(total, Math.max(total, spec.size));
        await nextTick();
      }
    }
  } catch (e) {
    parts.length = 0;
    if (!cancelled) await reader.cancel().catch(() => {
    });
    throw e;
  } finally {
    try {
      reader.releaseLock();
    } catch {
    }
  }
  if (signal?.aborted) throw abortError();
  if (total !== spec.size) {
    parts.length = 0;
    throw Object.assign(new Error("\u6587\u4EF6\u5927\u5C0F\u4E0D\u7B26\uFF1A\u5E94\u4E3A " + spec.size + " \u5B57\u8282\uFF0C\u5B9E\u9645\u4E3A " + total + " \u5B57\u8282\u3002"), { code: "SIZE" });
  }
  const digest = hash.hex();
  if (digest !== spec.sha256) {
    parts.length = 0;
    throw Object.assign(
      new Error(
        "SHA-256 \u6458\u8981\u4E0D\u7B26\uFF08\u6587\u4EF6\u957F\u5EA6\u6B63\u786E\u4F46\u5185\u5BB9\u5DF2\u635F\u574F\u6216\u88AB\u66FF\u6362\uFF09\uFF1A\u5E94\u4E3A " + spec.sha256.slice(0, 16) + "\u2026\uFF0C\u5B9E\u9645\u4E3A " + digest.slice(0, 16) + "\u2026\u3002"
      ),
      { code: "DIGEST", actual: digest }
    );
  }
  options.onProgress?.(total, total);
  return collect ? new Blob(parts, { type }) : true;
}

// src/offline.js
var $2 = (id) => document.getElementById(id);
var cacheName = "why1980-reader-20261215-r8";
var space = (n) => (n / 1048576).toFixed(1) + " MB";
var url = (path) => new URL(path, location.href).href;
var active = null;
var skipModelVerify = false;
var modelPath = "ai/reader.gguf";
function usableResponse(response, path) {
  return !!(response?.ok && !response.redirected && !(response.headers.get("content-type")?.includes("text/html") && !path.endsWith(".html")));
}
async function verifyBlobFor(path, blob, checks, onProgress) {
  if (!checks[path]) {
    if (path === modelPath) throw Error("\u6821\u9A8C\u6E05\u5355\u7F3A\u5C11 ai/reader.gguf \u6761\u76EE\uFF0C\u65E0\u6CD5\u786E\u8BA4\u6A21\u578B\u5B8C\u6574\u6027\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C python src/assets.py --edition ai \u5237\u65B0\u6E05\u5355\u3002");
    return true;
  }
  const [size, sha256] = checks[path];
  if (!hasTrustedDigest({ size, sha256 })) {
    if (path === modelPath)
      throw Error("\u6821\u9A8C\u6E05\u5355\u7F3A\u5C11\u6A21\u578B\u7684\u53EF\u4FE1 SHA-256 \u6458\u8981\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u6027\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C python src/assets.py --edition ai \u5237\u65B0\u6E05\u5355\u3002");
    return blob.size === size;
  }
  try {
    await verifyBlob(blob, { size, sha256 }, { onProgress });
    return true;
  } catch (e) {
    if (path !== modelPath) return false;
    if (e.code === "SIZE") throw Error("\u6A21\u578B\u6587\u4EF6\u4E0D\u5B8C\u6574\u6216\u5DF2\u635F\u574F\uFF1A" + e.message + " \u8BF7\u91CD\u65B0\u4E0B\u8F7D\u5B8C\u6574\u6A21\u578B\u3002");
    if (e.code === "DIGEST") throw Error("\u6A21\u578B\u6587\u4EF6\u5DF2\u635F\u574F\u6216\u88AB\u66FF\u6362\uFF1A" + e.message + " \u8BF7\u91CD\u65B0\u4E0B\u8F7D\u5B8C\u6574\u6A21\u578B\u3002");
    throw e;
  }
}
function modelIntegrityError(e) {
  if (e && e.code === "SIZE") return Error("\u6A21\u578B\u6587\u4EF6\u4E0D\u5B8C\u6574\u6216\u5DF2\u635F\u574F\uFF1A" + e.message + " \u8BF7\u91CD\u65B0\u4E0B\u8F7D\u5B8C\u6574\u6A21\u578B\u3002");
  if (e && e.code === "DIGEST") return Error("\u6A21\u578B\u6587\u4EF6\u5DF2\u635F\u574F\u6216\u88AB\u66FF\u6362\uFF1A" + e.message + " \u8BF7\u91CD\u65B0\u4E0B\u8F7D\u5B8C\u6574\u6A21\u578B\u3002");
  return e;
}
function modelSpec(checks) {
  const entry2 = checks[modelPath];
  const size = entry2?.[0], sha256 = entry2?.[1];
  if (!hasTrustedDigest({ size, sha256 }))
    throw Error("\u6821\u9A8C\u6E05\u5355\u7F3A\u5C11\u6A21\u578B\u7684\u53EF\u4FE1 SHA-256 \u6458\u8981\uFF0C\u65E0\u6CD5\u786E\u8BA4\u5B8C\u6574\u6027\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C python src/assets.py --edition ai \u5237\u65B0\u6E05\u5355\u3002");
  return { size, sha256 };
}
async function verifyModelResponse(response, checks, { collect = false, onProgress } = {}) {
  const spec = modelSpec(checks);
  try {
    return await verifyResponseBody(response, spec, { collect, type: "application/octet-stream", onProgress });
  } catch (e) {
    throw modelIntegrityError(e);
  }
}
async function verifiedResponseBlob(response, path, checks, onProgress) {
  if (!usableResponse(response, path)) return null;
  const blob = await response.blob();
  return await verifyBlobFor(path, blob, checks, onProgress) ? blob : null;
}
function cachedResponse(blob, response) {
  return new Response(blob, {
    status: 200,
    statusText: "OK",
    headers: { "content-type": response?.headers.get("content-type") || blob.type || "application/octet-stream" }
  });
}
async function offline({ modal: modal2, books: books2, cur: cur2, fmt: fmt2, toast: toast2 }) {
  const options = books2.map((_, i) => '<option value="' + i + '">' + fmt2(i) + "</option>").join("");
  modal2(
    "\u79BB\u7EBF\u7BA1\u7406",
    `
    <p>\u5404\u518C\u5171\u7528\u6B63\u6587\u3002\u539F\u4E66\u9875\u3001PDF \u548C EPUB \u53EF\u5206\u522B\u4E0B\u8F7D\u3002\u8BF7\u5728\u5916\u51FA\u524D\u7528\u540C\u4E00\u6D4F\u89C8\u5668\u68C0\u67E5\u3002</p>
    <div class="warm hint">\u672C\u673A\u526F\u672C\u5728\u9000\u51FA\u767B\u5F55\u540E\u4ECD\u4F1A\u4FDD\u7559\u3002\u5171\u4EAB\u8BBE\u5907\u8BF7\u52FF\u4E0B\u8F7D\u3002iPhone \u53EF\u5148\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55\uFF0C\u518D\u5728\u5E94\u7528\u5185\u4E0B\u8F7D\u3002</div>
    <select id="pack" aria-label="\u9009\u62E9\u8D44\u6E90">${options}<option value="all">\u5168\u5957 ${books2.length} \u518C</option><option value="core">\u4EC5\u5168\u4E66\u6B63\u6587</option><option value="semantic">\u8BED\u4E49\u68C0\u7D22\u6A21\u578B</option></select>
    <div id="formats" class="flex"><label><input type="checkbox" value="pages" checked>\u539F\u4E66\u9875\u548C\u63D2\u56FE</label><label><input type="checkbox" value="pdf">PDF</label><label><input type="checkbox" value="epub">EPUB</label></div>
    <p id="usage" class="hint"></p>
    <div class="flex"><button class="main" id="install" disabled>\u4E0B\u8F7D\u6216\u8865\u9F50</button><button id="verify" disabled>\u6821\u9A8C\u5E76\u4FEE\u590D</button><button id="pause" disabled>\u6682\u505C</button></div>
    <progress id="pct" style="width:100%" value="0"></progress>
    <div role="status" id="storage" class="hint">\u6B63\u5728\u68C0\u67E5\u672C\u673A\u6587\u4EF6\u2026</div>
    <div id="inventory"></div>
    <p class="hint">\u6821\u9A8C\u4F1A\u9010\u9879\u6838\u5BF9\u6587\u4EF6\u5E76\u91CD\u65B0\u4E0B\u8F7D\u635F\u574F\u9879\u3002\u672C\u673A AI \u6A21\u578B\u4F1A\u6309 SHA-256 \u6458\u8981\u6838\u5BF9\uFF0C\u957F\u5EA6\u76F8\u540C\u4F46\u5185\u5BB9\u4E0D\u540C\u7684\u526F\u672C\u4E0D\u4F1A\u88AB\u4F7F\u7528\u3002</p>
    <div class="flex"><button id="removeOne" disabled>\u79FB\u9664\u6240\u9009\u8D44\u6E90</button><button id="erase" disabled>\u6E05\u9664\u5168\u90E8\u79BB\u7EBF\u8D44\u6E90</button></div>`
  );
  const pack = $2("pack"), formats = $2("formats"), stage = $2("storage"), progress = $2("pct"), usage = $2("usage"), inventory = $2("inventory");
  const inputs = [...formats.querySelectorAll("input")];
  pack.value = active?.pack ?? String(cur2.v);
  if (active) for (const input of inputs) input.checked = active.formats.includes(input.value);
  const buttons = ["install", "verify", "removeOne", "erase"].map($2);
  const pause = $2("pause");
  const volume2 = () => !["core", "semantic", "ai"].includes(pack.value);
  function lock(busy) {
    for (const el of [pack, ...inputs, ...buttons]) el.disabled = busy;
    pause.disabled = !busy;
    buttons[2].disabled = busy || pack.value === "core";
  }
  lock(true);
  pause.disabled = true;
  pause.onclick = () => {
    if (active) {
      active.stop = true;
      stage.textContent = "\u6B63\u5728\u6682\u505C\u2026";
    }
  };
  const [files, sizes, checks] = await Promise.all(
    ["assets", "sizes", "checks"].map(async (name) => {
      const r = await fetch(name + ".json?rev=9");
      if (!r.ok || r.redirected) throw Error("\u8BF7\u8054\u7F51\u5E76\u767B\u5F55\u540E\u8BFB\u53D6\u79BB\u7EBF\u6E05\u5355");
      return r.json();
    })
  );
  const hasAI = Array.isArray(files.ai) && files.ai.includes(modelPath);
  if (hasAI) {
    const aiOption = document.createElement("option");
    aiOption.value = "ai";
    aiOption.textContent = "\u672C\u673A AI \u8BB2\u89E3";
    pack.appendChild(aiOption);
    if (active?.pack === "ai") pack.value = "ai";
  }
  const selected = () => inputs.filter((x) => x.checked).map((x) => x.value);
  function groups() {
    if (!volume2()) return pack.value === "core" ? [] : [pack.value];
    const ids = pack.value === "all" ? books2.map((_, i) => i) : [pack.value];
    return ids.flatMap((i) => selected().map((t) => t === "pages" ? String(i) : t + i));
  }
  let present;
  const count = (k) => files[k].filter((p) => present.has(url(p))).length;
  function show() {
    formats.hidden = !volume2();
    const keys2 = ["core", ...groups()];
    const missing = keys2.reduce((n, k) => n + files[k].length - count(k), 0);
    usage.textContent = "\u6240\u9009\u5408\u8BA1 " + space(keys2.reduce((n, k) => n + sizes[k], 0)) + "\uFF0C\u7F3A\u5C11 " + missing + " \u4E2A\u6587\u4EF6";
    lock(!!active);
    if (volume2() && !selected().length) buttons[0].disabled = buttons[1].disabled = buttons[2].disabled = true;
  }
  async function scan() {
    const cache = await caches.open(cacheName);
    present = new Set((await cache.keys()).map((r) => r.url));
    let modelRejected = false;
    if (hasAI && present.has(url(modelPath)) && !skipModelVerify) {
      stage.textContent = "\u6B63\u5728\u6821\u9A8C\u672C\u673A\u6A21\u578B\u6458\u8981\u2026";
      let savedOk = false, reason = "";
      try {
        const saved = await cache.match(url(modelPath));
        await verifyModelResponse(saved, checks, {
          onProgress: (n, total) => {
            stage.textContent = "\u6B63\u5728\u6821\u9A8C\u672C\u673A\u6A21\u578B\u6458\u8981\u2026 " + Math.floor(n * 100 / total) + "%";
          }
        });
        savedOk = true;
      } catch (e) {
        reason = e && e.message || "\u672C\u673A\u6A21\u578B\u6821\u9A8C\u5931\u8D25";
      }
      if (!savedOk) {
        await cache.delete(url(modelPath));
        present.delete(url(modelPath));
        modelRejected = true;
        stage.textContent = (reason || "\u672C\u673A\u6A21\u578B\u6821\u9A8C\u5931\u8D25") + "\uFF0C\u5DF2\u4ECE\u79BB\u7EBF\u7F13\u5B58\u79FB\u9664\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D\u3002";
      }
    }
    skipModelVerify = false;
    const label = (k) => ({ core: "\u5171\u7528\u6B63\u6587", semantic: "\u8BED\u4E49\u68C0\u7D22", ai: "\u8BB2\u89E3\u6A21\u578B" })[k] || fmt2(Number(k.replace(/^pdf|^epub/, ""))) + " " + (k.startsWith("pdf") ? "PDF" : k.startsWith("epub") ? "EPUB" : "\u539F\u4E66\u9875");
    const lines = [];
    let used = 0;
    for (const [k, paths] of Object.entries(files)) {
      const n = count(k);
      if (!n) continue;
      for (const path of paths) if (present.has(url(path))) used += checks[path]?.[0] ?? 0;
      lines.push(label(k) + " \xB7 " + (n === paths.length ? "\u9F50\u5168" : "\u7F3A " + (paths.length - n) + " \u9879"));
    }
    const estimate = await navigator.storage?.estimate();
    const free = estimate ? "\uFF0C\u53EF\u7528\u7EA6 " + space(estimate.quota - estimate.usage) : "";
    inventory.innerHTML = lines.length ? "<details open><summary>\u672C\u673A\u8D44\u6E90\u7EA6 " + space(used) + free + "</summary>" + lines.join("<br>") + "</details>" : "\u6682\u65E0\u79BB\u7EBF\u8D44\u6E90" + free;
    show();
    return modelRejected;
  }
  function update(job) {
    progress.max = job.total;
    progress.value = job.done;
    stage.textContent = job.message;
  }
  const view2 = { scan, update };
  if (active) {
    active.view = view2;
    update(active);
  }
  const rejectedOnOpen = await scan();
  if (!active)
    stage.textContent = rejectedOnOpen ? "\u672C\u673A\u6A21\u578B\u6458\u8981\u4E0D\u7B26\u6216\u5DF2\u635F\u574F\uFF0C\u5DF2\u4ECE\u79BB\u7EBF\u7F13\u5B58\u79FB\u9664\uFF0C\u8BF7\u91CD\u65B0\u4E0B\u8F7D\u3002" : "\u5DF2\u6309\u672C\u673A\u7F13\u5B58\u6838\u5BF9\u6587\u4EF6\u6570\u91CF";
  pack.onchange = formats.onchange = show;
  buttons[2].onclick = async () => {
    if (active || !confirm("\u79FB\u9664\u6240\u9009\u8D44\u6E90\uFF1F\u5171\u7528\u6B63\u6587\u4E0E\u9605\u8BFB\u8BB0\u5F55\u4FDD\u7559\u3002")) return;
    lock(true);
    pause.disabled = true;
    const cache = await caches.open(cacheName);
    for (const k of groups()) for (const path of files[k]) await cache.delete(url(path));
    await scan();
    stage.textContent = "\u5DF2\u79FB\u9664\u6240\u9009\u8D44\u6E90";
  };
  buttons[3].onclick = async () => {
    if (active || !confirm(
      "\u6E05\u9664\u5168\u90E8\u79BB\u7EBF\u8D44\u6E90\uFF1F\n\u53EA\u5220\u9664\u79BB\u7EBF\u7F13\u5B58\uFF08\u4E66\u7C4D\u3001\u4E66\u9875\u3001\u6A21\u578B\u7B49\uFF09\u4E0E\u79BB\u7EBF\u6807\u8BB0\uFF1B\u7B14\u8BB0\u3001\u8349\u7A3F\u3001\u51B2\u7A81\u526F\u672C\u548C\u6062\u590D\u524D\u5FEB\u7167\u4F1A\u4FDD\u7559\u3002\n\u4E66\u623F\u4E2A\u4EBA\u6570\u636E\u8BF7\u5728\u300C\u6211\u7684\u4E66\u623F \u2192 \u6570\u636E\u4E0E\u9690\u79C1\u300D\u4E2D\u5355\u72EC\u5BFC\u51FA\u6216\u6E05\u9664\u3002"
    ))
      return;
    lock(true);
    pause.disabled = true;
    for (const name of await caches.keys()) if (name.startsWith("why1980-reader-")) await caches.delete(name);
    for (const k of Object.keys(localStorage))
      if (k.startsWith("why1980.offline-v")) localStorage.removeItem(k);
    await scan();
    stage.textContent = "\u5DF2\u6E05\u9664\u79BB\u7EBF\u8D44\u6E90\uFF08\u4E66\u623F\u8BB0\u5F55\u4E0E\u5FEB\u7167\u4ECD\u4FDD\u7559\uFF0C\u53EF\u5728\u300C\u6570\u636E\u4E0E\u9690\u79C1\u300D\u4E2D\u6E05\u9664\uFF09";
  };
  async function install(verify) {
    if (active) return toast2("\u5DF2\u6709\u4EFB\u52A1\u5728\u8FD0\u884C");
    if (!navigator.serviceWorker) throw Error("\u8BF7\u5728 HTTPS \u73AF\u5883\u4E2D\u4E0B\u8F7D");
    const paths = ["core", ...groups()].flatMap((k) => files[k]);
    const job = active = {
      view: view2,
      pack: pack.value,
      formats: selected(),
      done: 0,
      total: paths.length,
      message: "\u51C6\u5907\u4E0B\u8F7D\u2026",
      stop: false
    };
    lock(true);
    update(job);
    let index2 = 0, downloaded = 0, finished = false, failed = false;
    try {
      await navigator.serviceWorker.ready;
      const cache = await caches.open(cacheName);
      present = new Set((await cache.keys()).map((r) => r.url));
      async function runner() {
        while (index2 < paths.length && !job.stop) {
          const path = paths[index2++], u = url(path);
          try {
            let needFetch = true;
            if (present.has(u) && !verify) needFetch = false;
            else if (present.has(u) && verify) {
              const saved = await cache.match(u);
              let savedOk = false;
              try {
                if (path === modelPath) {
                  await verifyModelResponse(saved, checks, {
                    onProgress: (n, total) => {
                      stage.textContent = "\u6B63\u5728\u6821\u9A8C\u5DF2\u7F13\u5B58\u6A21\u578B\u2026 " + Math.floor(n * 100 / total) + "%";
                    }
                  });
                  savedOk = true;
                } else {
                  savedOk = !!await verifiedResponseBlob(saved, path, checks);
                }
              } catch (e) {
                savedOk = false;
              }
              if (savedOk) needFetch = false;
              else {
                await cache.delete(u);
                present.delete(u);
              }
            }
            if (needFetch) {
              if (path === modelPath) stage.textContent = "\u6B63\u5728\u4E0B\u8F7D\u6A21\u578B\u2026";
              const r = await fetch(u + "?pack=9", { cache: "no-store", redirect: "error" });
              if (path === modelPath && r.status === 404)
                throw Error("\u6A21\u578B\u6587\u4EF6\u7F3A\u5931\uFF08ai/reader.gguf\uFF09\uFF1A\u5B8C\u6574\u7248\u9700\u8981\u8BE5\u6587\u4EF6\u3002\u8BF7\u4E0B\u8F7D\u6A21\u578B\u5230 site/ai/reader.gguf\uFF0C\u5E76\u91CD\u65B0\u8FD0\u884C python src/assets.py --edition ai \u5237\u65B0\u6E05\u5355\u3002");
              if (!usableResponse(r, path)) {
                await cache.delete(u);
                present.delete(u);
                if (path === modelPath)
                  throw Error("\u6A21\u578B\u6587\u4EF6\u4E0D\u53EF\u7528\uFF08ai/reader.gguf\uFF09\uFF1A\u8BF7\u6C42\u8FD4\u56DE HTTP " + r.status + " \u6216\u975E\u6A21\u578B\u5185\u5BB9\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC/\u767B\u5F55\u5E76\u91CD\u65B0\u8FD0\u884C python src/assets.py --edition ai \u5237\u65B0\u6E05\u5355\u3002");
                throw Error("\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u8054\u7F51\u91CD\u8BD5\u3002" + path);
              }
              let fresh = null;
              try {
                if (path === modelPath) {
                  fresh = await verifyModelResponse(r, checks, {
                    collect: true,
                    onProgress: (n, total) => {
                      stage.textContent = "\u6B63\u5728\u6821\u9A8C\u6A21\u578B\u5B8C\u6574\u6027\u2026 " + Math.floor(n * 100 / total) + "%";
                    }
                  });
                } else {
                  const blob = await r.blob();
                  fresh = await verifyBlobFor(path, blob, checks) ? blob : null;
                }
              } catch (e) {
                fresh = null;
                await cache.delete(u);
                present.delete(u);
                throw e;
              }
              if (!fresh) {
                await cache.delete(u);
                present.delete(u);
                throw Error("\u6587\u4EF6\u6821\u9A8C\u5931\u8D25\uFF0C\u8BF7\u8054\u7F51\u91CD\u8BD5\u3002" + path);
              }
              await cache.put(u, cachedResponse(fresh, r));
              present.add(u);
              downloaded++;
            }
            job.done++;
            job.message = (verify ? "\u6821\u9A8C" : "\u4E0B\u8F7D") + "\u4E2D " + job.done + " / " + paths.length;
            job.view.update(job);
          } catch (e) {
            await cache.delete(u);
            present.delete(u);
            throw e;
          }
        }
      }
      const settled = await Promise.allSettled(Array.from({ length: 4 }, runner));
      const bad = settled.find((r) => r.status === "rejected");
      if (bad) {
        failed = true;
        job.message = bad.reason && bad.reason.message || "\u4E0B\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002";
        toast2(job.message);
        return;
      }
      job.message = job.stop ? "\u5DF2\u6682\u505C\uFF0C\u91CD\u65B0\u9009\u62E9\u76F8\u540C\u8D44\u6E90\u53EF\u7EE7\u7EED" : (verify ? "\u6821\u9A8C\u5B8C\u6210" : "\u4E0B\u8F7D\u5B8C\u6210") + "\uFF0C\u65B0\u5199\u5165 " + downloaded + " \u9879";
      finished = true;
      if (hasAI && present.has(url(modelPath))) skipModelVerify = true;
      if (!$2("pack")) toast2(job.message);
    } finally {
      active = null;
      if (!finished && !failed) job.message = "\u4E0B\u8F7D\u4E2D\u65AD\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u548C\u5269\u4F59\u7A7A\u95F4\u540E\u7EE7\u7EED";
      await job.view.scan();
      job.view.update(job);
    }
  }
  buttons[0].onclick = () => install(false);
  buttons[1].onclick = () => install(true);
}

// src/privacy.js
var APP_KEY = "why1980.v3";
var GUARD_KEY = "why1980.guard";
var TOKEN_FIELD2 = "resetToken";
var SNAPSHOT_PREFIX = APP_KEY + ".snapshot.";
var newToken = () => Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6);
var isPersonalKey = (key2) => key2 === APP_KEY || key2.startsWith(APP_KEY + ".");
function personalKeys(storage = localStorage) {
  return Object.keys(storage).filter(isPersonalKey);
}
var parseObject = (raw) => {
  try {
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : null;
  } catch {
    return null;
  }
};
var isDataKey = (key2) => key2.startsWith(APP_KEY + ".") && key2 !== APP_KEY + ".user";
function initGuard(storage = localStorage) {
  const existing = storage.getItem(GUARD_KEY);
  const keys2 = Object.keys(storage).filter(isDataKey);
  const dropped = [];
  if (existing) {
    for (const key2 of keys2) {
      const obj = parseObject(storage.getItem(key2));
      if (!obj) continue;
      if (obj[TOKEN_FIELD2] !== existing) {
        storage.removeItem(key2);
        dropped.push(key2);
      }
    }
    return { token: existing, dropped, migrated: [] };
  }
  let token = "";
  const objects = [];
  for (const key2 of keys2) {
    const obj = parseObject(storage.getItem(key2));
    if (!obj) continue;
    objects.push([key2, obj]);
    if (!token && typeof obj[TOKEN_FIELD2] === "string" && obj[TOKEN_FIELD2]) token = obj[TOKEN_FIELD2];
  }
  token = token || newToken();
  const migrated = [];
  for (const [key2, obj] of objects) {
    obj[TOKEN_FIELD2] = token;
    storage.setItem(key2, JSON.stringify(obj));
    migrated.push(key2);
  }
  storage.setItem(GUARD_KEY, token);
  return { token, dropped, migrated };
}
function stripToken(value) {
  if (!value || typeof value !== "object") return value;
  const copy = structuredClone(value);
  delete copy[TOKEN_FIELD2];
  return copy;
}
function clearPersonal(storage = localStorage) {
  const token = newToken();
  storage.setItem(GUARD_KEY, token);
  for (const key2 of personalKeys(storage)) storage.removeItem(key2);
  return token;
}

// src/app.js
var $3 = (id) => document.getElementById(id);
var esc = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
var option = (s, i, on) => '<option value="' + esc(i) + '" ' + (on ? "selected" : "") + ">" + esc(s) + "</option>";
var btn = (name, label, val = "", cls = "") => '<button class="' + cls + '" data-act="' + name + '" data-val="' + esc(val) + '">' + esc(label) + "</button>";
var icon = (act2, label) => '<button class="action" data-act="operations" data-val="' + act2 + '" aria-label="' + esc(label) + '">\xB7\xB7\xB7</button>';
var hint = (s) => '<p class="hint">' + esc(s) + "</p>";
var flex = (s) => '<div class="flex">' + s + "</div>";
var external = (url2, text) => '<a target="_blank" rel="noopener noreferrer" href="' + esc(url2) + '">' + esc(text) + " \u2197</a>";
var termSourceType = (w) => {
  const t = terms[w];
  if (!Array.isArray(t)) return "occurrence";
  if (t[4]) return t[4];
  return t[0] ? t[1] ? "wikipedia" : "editorial" : "occurrence";
};
var wikiEntryUrl = (id) => (termSources.wikipedia?.entry_url_template || "https://zh.wikipedia.org/?curid={page}").replace("{page}", String(id));
var wikiHistoryUrl = (id) => (termSources.wikipedia?.history_url_template || "https://zh.wikipedia.org/w/index.php?curid={page}&action=history").replace(
  "{page}",
  String(id)
);
var wikiLicenseUrl = () => termSources.wikipedia?.license_url || "https://creativecommons.org/licenses/by-sa/4.0/";
var editorialLicenseUrl = () => termSources.editorial?.license_url || "https://opensource.org/license/mit";
var sourceBadge = (w) => {
  const type = termSourceType(w);
  if (type === "wikipedia") return ' <small class="hint">\uFF08\u7EF4\u57FA\u767E\u79D1 \xB7 CC BY-SA 4.0\uFF09</small>';
  if (type === "editorial") return ' <small class="hint">\uFF08\u672C\u4E66\u7F16\u8F91\u91CA\u4E49 \xB7 MIT\uFF09</small>';
  return "";
};
var sourceNote = (w) => {
  const type = termSourceType(w);
  if (type === "wikipedia" && terms[w][1]) {
    const id = terms[w][1];
    return ' <small class="hint">\u6765\u6E90\uFF1A' + external(wikiEntryUrl(id), "\u4E2D\u6587\u7EF4\u57FA\u767E\u79D1") + " \xB7 " + external(wikiHistoryUrl(id), "\u8D21\u732E\u5386\u53F2") + " \xB7 2023-11 \u5FEB\u7167 \xB7 \u8282\u9009\u4E0E\u7E41\u7B80\u8F6C\u6362 \xB7 " + external(wikiLicenseUrl(), "CC BY-SA 4.0") + "</small>";
  }
  if (type === "editorial")
    return ' <small class="hint">\u6765\u6E90\uFF1A\u672C\u4E66\u7F16\u8F91\u91CA\u4E49\uFF08\u9879\u76EE\u6574\u7406\uFF09\xB7 ' + external(editorialLicenseUrl(), "MIT") + " \xB7 \u4E0D\u9002\u7528 CC BY-SA 4.0</small>";
  return "";
};
async function get(file) {
  const r = await fetch(file + "?rev=9");
  if (!r.ok || r.redirected || r.headers.get("content-type")?.includes("text/html"))
    throw Error("\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u5237\u65B0\u767B\u5F55\u540E\u91CD\u8BD5\u3002\u79BB\u7EBF\u65F6\u8BF7\u5148\u4E0B\u8F7D\u9700\u8981\u7684\u5206\u518C\u3002");
  return r.json();
}
var appKey = "why1980.v3";
var user = localStorage.getItem(appKey + ".user") || "\u6211\u7684\u4E66\u623F";
var defaults = {
  size: innerWidth < 710 ? 20 : 23,
  line: 1.95,
  layout: "flow",
  pinyin: 0,
  notes: 1,
  guide: true,
  terms: true,
  correction: true,
  science: true,
  history: true,
  related: true,
  night: false,
  classic: true,
  printNotes: true
};
var initial = () => ({
  settings: { ...defaults },
  favs: {},
  words: {},
  memos: {},
  history: {},
  progress: {},
  learned: {},
  last: "",
  time: 0
});
var storageKey = appKey + "." + user;
var snapshotKey = appKey + ".snapshot." + user;
var { token: guard } = initGuard();
var wiped = false;
var readUser = (value) => prepare(value ? JSON.parse(value) : initial());
var readRecord = () => {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw);
    if (obj && typeof obj === "object" && obj[TOKEN_FIELD2] === guard) return obj;
  } catch {
  }
  return null;
};
var savedRecord = (() => {
  const rec = readRecord();
  return rec ? JSON.stringify(rec) : null;
})();
var state = readUser(savedRecord);
state[TOKEN_FIELD2] = guard;
var pref = { ...defaults, zoom: 100, ...state.settings };
var previousPref = { ...pref };
function guardAlive() {
  return !wiped && localStorage.getItem(GUARD_KEY) === guard;
}
function stall() {
  if (wiped) return false;
  wiped = true;
  clearTimeout(scrollTimer);
  clearTimeout(toastTimer);
  location.reload();
  return false;
}
function ensureGuard() {
  return guardAlive() ? true : stall();
}
function persist(next) {
  if (!ensureGuard()) return false;
  next[TOKEN_FIELD2] = guard;
  const encoded = JSON.stringify(next);
  localStorage.setItem(storageKey, encoded);
  savedRecord = encoded;
  return true;
}
function save() {
  if (!ensureGuard()) return false;
  const remote = readRecord();
  for (const [key2, value] of Object.entries(pref))
    if (previousPref[key2] !== value && !(key2 === "layout" && temporaryPage)) state.settings[key2] = value;
  commit(state, readUser(savedRecord), readUser(remote ? JSON.stringify(remote) : null));
  if (!savedRecord) state.lastTime = 0;
  if (!persist(state)) return false;
  previousPref = { ...pref };
  return true;
}
function readSnapshot() {
  if (!ensureGuard()) return null;
  const raw = localStorage.getItem(snapshotKey);
  if (!raw) return null;
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch {
    localStorage.removeItem(snapshotKey);
    return null;
  }
  if (!obj || typeof obj !== "object" || Array.isArray(obj) || obj[TOKEN_FIELD2] !== guard) {
    localStorage.removeItem(snapshotKey);
    return null;
  }
  try {
    return validateState(obj, { allowToken: true, checkLast: false });
  } catch {
    return null;
  }
}
function storageFailure(err, message) {
  const quota = err && (err.name === "QuotaExceededError" || err.name === "NS_ERROR_DOM_QUOTA_REACHED" || err.code === 22);
  if (quota) return Error(message || "\u672C\u673A\u5B58\u50A8\u7A7A\u95F4\u4E0D\u8DB3\uFF0C\u672A\u80FD\u5B8C\u6210\u6062\u590D\uFF1B\u539F\u4E66\u623F\u4E0E\u5FEB\u7167\u4FDD\u6301\u4E0D\u53D8");
  return err instanceof Error ? err : Error(String(err));
}
window.addEventListener("storage", (ev) => {
  if ((ev.key === null || ev.key === GUARD_KEY) && localStorage.getItem(GUARD_KEY) !== guard) stall();
});
var temporaryPage = false;
var clips;
var book;
var books;
var terms;
var termSources = {};
var termSnapshot = {};
var cards;
var coverage;
var assets;
var aiReady = false;
var cur;
var entry;
var seq = 0;
var zoom = pref.zoom;
var paraTexts = [];
var searchQuery = "";
var index;
var semantic;
var toastTimer;
var docs = /* @__PURE__ */ new Map();
var byId = /* @__PURE__ */ new Map();
var levels = ["\u7B80\u77ED", "\u4E00\u822C", "\u8F83\u957F\u6216\u542B\u516C\u5F0F"];
var firstValid = () => book.find((r) => byId.has(r.id)) || null;
var lastValid = () => state.last && byId.has(state.last) ? byId.get(state.last) : null;
var fmt = (i) => books[i][0].replace(/([1234])$/, " $1");
var title = (x) => x.title + (/[！？。]$/.test(x.title) ? "" : "\uFF1F");
var rank = (r) => String(r.k + 1).padStart(3, "0");
var compact = (s) => String(s).toLowerCase().replace(/[\s，、？。?！,.“”'·《》]/g, "");
var bookref = (x) => fmt(x.v) + " \xB7 " + (x.k + 1) + " \u7BC7 \xB7 \u7B2C " + x.printPage + " \u9875";
var loc = (id, p = "") => "#" + id.replace("-", "/") + (p !== "" ? "/" + p : "");
function address(id, p = "") {
  const r = byId.get(id), u = new URL(location.pathname, location.origin);
  u.searchParams.set("v", r.v);
  u.searchParams.set("a", r.k);
  if (p !== "") u.searchParams.set("p", p);
  u.hash = loc(id, p);
  return u.href;
}
function toast(message) {
  let n = $3("popup").open ? $3("dtitle") : $3("toast");
  clearTimeout(toastTimer);
  if (n.id === "dtitle") {
    const b = node("div", message);
    b.className = "panel";
    $3("content").prepend(b);
    $3("popup").scrollTop = 0;
    setTimeout(() => b.remove(), 5200);
    return;
  }
  n.textContent = message;
  n.hidden = false;
  toastTimer = setTimeout(() => n.hidden = true, 3800);
}
function node(tag, text) {
  const a = document.createElement(tag);
  a.textContent = text;
  return a;
}
var showError = (err) => {
  toast(err.message);
  console.error(err);
};
window.addEventListener("unhandledrejection", (e) => showError(e.reason));
var link = (r, desc = "", p = "") => '<a class="link" href="' + loc(r.id, p) + '"><span><b>' + esc(title(r)) + "</b><small>" + esc(fmt(r.v) + (r.excerpt ? " \xB7 \u8282\u9009" : "") + " \xB7 " + (desc || levels[r.level])) + "</small></span><i>\u2197</i></a>";
var badge = (tag) => btn("term", tag, tag, "tag");
var chips = (tags) => flex(tags.map(badge).join(""));
async function volume(i) {
  if (!docs.has(i)) docs.set(i, await get("vol/" + i + ".json"));
  return docs.get(i);
}
var clip2 = (s, n = 90) => s.length <= n ? s : s.slice(0, n) + "\u2026";
var stack = [];
var view = "article";
var ready = false;
var scrollTimer;
var selection;
var editing;
var isArticle = () => view === "article" && ready;
function modal(name, html) {
  const dlg = $3("popup"), body = $3("content");
  if (!dlg.open) {
    stack = [];
    if (!history.state?.panel) {
      const place = isArticle() ? position() : null;
      history.replaceState({ ...history.state, place }, "", location.href);
      history.pushState({ panel: true, place }, "", location.href);
    }
    dlg.showModal();
  } else {
    saveSearch();
    stack.push({
      name: $3("dtitle").textContent,
      children: [...body.childNodes],
      scroll: dlg.scrollTop,
      change: body.onchange,
      query: structuredClone(query),
      wide: dlg.className,
      editing
    });
    body.replaceChildren();
  }
  dlg.className = /地图|实验室|两篇文章|大图|放大|原页节选/.test(name) ? "wideDialog" : "drawer";
  body.onchange = null;
  $3("dback").hidden = !stack.length;
  $3("dtitle").textContent = name;
  body.innerHTML = html;
  dlg.scrollTop = 0;
}
function panelBack() {
  const prev = stack.pop();
  if (!prev) {
    close();
    return;
  }
  $3("content").replaceChildren(...prev.children);
  $3("content").onchange = prev.change;
  $3("popup").className = prev.wide;
  $3("dtitle").textContent = prev.name;
  $3("dback").hidden = !stack.length;
  $3("popup").scrollTop = prev.scroll;
  editing = prev.editing;
  if ($3("find")) query = prev.query;
}
var closingPanel = false;
function close(unwind = true) {
  if (unwind && history.state?.panel && !closingPanel) {
    closingPanel = true;
    history.back();
  }
  if ($3("popup").open) {
    saveSearch();
    $3("popup").close();
  }
  stack = [];
  document.body.classList.remove("opened");
  $3("selectionMark").hidden = true;
}
function toggleMenu() {
  document.body.classList.toggle(matchMedia("(max-width:920px)").matches ? "opened" : "wide");
  center();
}
function center() {
  const active2 = $3("list").querySelector(".active");
  if (active2)
    $3("list").scrollTop += active2.getBoundingClientRect().top - $3("list").getBoundingClientRect().top - $3("list").clientHeight * 0.33;
}
function chooseVolume(v) {
  $3("volume").value = v;
  $3("lookup").value = "";
  toc();
  document.body.classList.remove("wide");
  if (matchMedia("(max-width:920px)").matches) document.body.classList.add("opened");
  $3("list").scrollTop = 0;
  center();
}
function toc() {
  const q = compact($3("lookup").value), v = +$3("volume").value;
  const results = book.filter(
    (x) => x.v === v && compact(x.title + x.author + x.py + x.initials + x.tags.join("")).includes(q)
  );
  const last = results.filter((x) => state.history[x.id]).sort((a, b) => state.history[b.id] - state.history[a.id])[0];
  $3("list").innerHTML = results.map(
    (x) => '<a class="' + (isArticle() && x === cur ? "active" : "") + '" href="' + loc(x.id) + '"><small>' + rank(x) + "</small><span>" + esc(x.title) + (x.excerpt ? "\u3014\u8282\u9009\u3015" : "") + (last === x ? " <em>\u4E0A\u6B21</em>" : "") + "</span><i>" + x.printPage + "</i></a>"
  ).join("") || "<p>\u672C\u518C\u6CA1\u6709\u5339\u914D\u7BC7\u540D\u3002" + btn("search", "\u641C\u5168\u4E66") + "</p>";
  $3("count").textContent = results.length + " \u7BC7";
  $3("cover").href = "#" + v + "/-1";
}
function apply() {
  const st = document.body.style;
  st.setProperty("--text", pref.size + "px");
  st.setProperty("--space", pref.line);
  st.setProperty("--zoom", zoom + "%");
  st.setProperty("--serif", pref.classic ? "Wen,KaiTi,STKaiti,serif" : "system-ui,sans-serif");
  document.body.classList.toggle("night", pref.night);
  $3("page").classList.toggle("printNotes", pref.printNotes);
}
function pdfLink(r) {
  const href = r.excerpt ? "clips/" + r.id + ".pdf" : "books/" + encodeURIComponent(books[r.v][0]) + ".pdf#page=" + r.start;
  const name = r.excerpt ? "\u8282\u9009 PDF" : book.some((x) => x.v === r.v && x.excerpt) ? "\u672C\u518C PDF\uFF08\u542B\u8282\u9009\uFF09" : "\u672C\u518C PDF";
  return '<a id="openPDF" class="btn" aria-label="' + name + '" title="' + name + '" target="_blank" rel="noopener" href="' + href + '">' + (r.excerpt ? "\u8282\u9009 PDF" : "PDF") + " \u2197</a>";
}
function tools() {
  const menu = btn("toc", "\u2630 \u76EE\u5F55");
  if (!isArticle()) {
    $3("tools").innerHTML = menu + (view === "front" ? btn("next", "\u5F00\u59CB\u9605\u8BFB", 0) : btn("random", "\u968F\u673A\u8BFB\u4E00\u7BC7")) + btn("settings", "Aa \u8BBE\u7F6E", "", "push");
    return;
  }
  $3("tools").innerHTML = menu + '<select id="lay" aria-label="\u9605\u8BFB\u6A21\u5F0F">' + [
    ["\u6587\u5B57", "flow"],
    [cur.excerpt ? "\u539F\u9875\u8282\u9009" : "\u539F\u9875", "page"],
    ["\u5DE6\u53F3\u5BF9\u7167", "compare"]
  ].map(([s, v]) => option(s, v, pref.layout === v)).join("") + "</select>" + pdfLink(cur) + btn("settings", "Aa", "", "push") + btn("fav", state.favs[cur.id] ? "\u2605" : "\u2606") + btn("ask", "\u8FFD\u95EE", "", "main");
  const fav = $3("tools").querySelector("[data-act=fav]");
  fav.setAttribute("aria-label", state.favs[cur.id] ? "\u53D6\u6D88\u6536\u85CF" : "\u6536\u85CF\u672C\u7BC7");
  fav.setAttribute("aria-pressed", !!state.favs[cur.id]);
  const settingsButton = $3("tools").querySelector("[data-act=settings]");
  settingsButton.title = "\u9605\u8BFB\u8BBE\u7F6E";
  settingsButton.setAttribute("aria-label", "\u9605\u8BFB\u8BBE\u7F6E");
  $3("lay").onchange = () => {
    temporaryPage = false;
    pref.layout = $3("lay").value;
    modeChanged();
  };
}
function modeChanged() {
  const top = Array.from(document.querySelectorAll(".para")).find(
    (el) => el.getBoundingClientRect().bottom > $3("tools").offsetHeight
  );
  const y = top?.getBoundingClientRect().top;
  const page = top && entry.blocks.filter((b) => b[0] === "p")[+top.id.slice(1)][1];
  const before = [...document.querySelectorAll(".plate img")].findIndex(
    (x) => x.getBoundingClientRect().bottom > $3("tools").offsetHeight
  );
  save();
  apply();
  tools();
  if (!isArticle()) return;
  const expanded = $3("modern")?.open;
  article();
  if (expanded && $3("modern")) $3("modern").open = true;
  if (top && $3(top.id)) scrollBy(0, $3(top.id).getBoundingClientRect().top - y);
  else if (scrollY > 150 && top && pref.layout === "page") goPage(page);
  else if (scrollY > 150 && before >= 0) {
    const n = cur.excerpt ? clips[cur.id].findIndex((row) => row.includes(clips[cur.id].flat()[before])) : entry.blocks.filter((b) => b[0] === "p").findIndex((b) => b[1] >= cur.start + before);
    $3("p" + n)?.scrollIntoView();
  }
}
var common = new Set(
  "\u7684\u4E00\u662F\u4E0D\u4E86\u5728\u4EBA\u6709\u6211\u4ED6\u8FD9\u4E3A\u4E4B\u6765\u4F60\u548C\u8BF4\u65F6\u8981\u5C31\u51FA\u4F1A\u53EF\u4E5F\u80FD\u4E0B\u53BB\u4EEC\u5230\u90A3\u5927\u5B50\u5730\u4E0A\u7528\u4E2D\u5929\u770B\u591A\u957F\u597D\u5C0F\u6C34\u65E5\u6708\u5C71\u77F3\u5934\u5DE6\u53F3\u53E3\u624B\u8DB3\u8033\u76EE\u5FC3\u98CE\u96E8\u9E1F\u9C7C\u866B\u706B\u571F\u6728\u91D1\u5F00\u5173\u8F66\u9A6C\u725B\u7F8A\u82B1\u8349\u53F6\u6811\u95E8\u7535\u767D\u7EA2\u9ED1\u9EC4\u84DD\u592A\u9633\u4ECE\u4EC0\u4E48\u4E3A\u4EC0\u4E48\u4E2A\u53EA\u5F97\u8FD8\u6709\u5B83\u90FD\u91CC\u628A\u4F60\u5F88\u54EA\u513F\u51E0\u56DE\u8FC7\u8D77\u6765\u4E2A\u6709\u4E5F\u7740\u4F1A\u5417\u53C8\u6CA1\u51FA\u597D\u5403\u8D70\u7A7A\u70B9\u5149\u9AD8\u4F4E\u5E74\u5927\u5C0F\u4E1C\u897F\u5357\u5317\u65E9\u665A\u7238\u5988\u7238\u7238\u5988\u5988\u58F0\u97F3\u5206\u4E07\u5341\u767E\u5343\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u51E0\u7247\u98DE\u751F\u5C11\u8001\u5BB6\u8EAB\u89C1\u9762\u6BDB\u5148\u540E\u524D\u5FEB\u6162\u8FB9\u91CC\u5916\u662F\u5230\u5C31\u89C1\u591A\u5C11\u6761\u56E0\u6240\u4EE5\u600E\u4E48\u4E3A\u4EC0\u4E48\u5728\u628A\u7528\u529B\u5F97\u65F6\u80FD\u8BA9\u7ED9\u505A\u627E\u4E24\u79CD\u4E0D\u5927"
);
var pinyin = (s) => pinyinPro.pinyin(s, { type: "array", toneSandhi: false, nonZh: "spaced" });
function paint(s, words = [], highlights = []) {
  const rt = pref.pinyin ? pinyin(s) : [], han = [...s], termsAt = /* @__PURE__ */ new Map();
  if (pref.terms && pref.notes)
    for (const w of words) {
      const term = terms[w];
      if (!term) continue;
      for (const alias of [w, ...term[3] || []]) {
        const start = s.indexOf(alias);
        if (start >= 0 && ![...termsAt].some(([k, [l]]) => start < k + l && start + alias.length > k))
          termsAt.set(start, [alias.length, w]);
      }
    }
  let out = "", end = -1, ix = 0;
  for (let i = 0; i < han.length; i++) {
    const c = han[i], ch = /[㐀-鿿]/.test(c);
    if (ix === end) out += "</span>";
    if (termsAt.has(ix)) {
      const [len, w] = termsAt.get(ix);
      end = ix + len;
      out += '<span role="button" tabindex="0" class="term" data-act="term" data-val="' + esc(w) + '">';
    }
    const ann = ch && (pref.pinyin === 1 || pref.pinyin === 2 && !common.has(c) && !state.learned[c]);
    const str = ann ? "<ruby>" + c + "<rt>" + esc(rt[i] || "") + "</rt></ruby>" : esc(c);
    const glyph = pref.pinyin && ch ? '<span class="han" data-act="word" data-val="' + c + "|" + esc(rt[i] || "") + '">' + str + "</span>" : str;
    out += highlights.some((range) => ix >= range.start && ix < range.end) ? "<mark>" + glyph + "</mark>" : glyph;
    ix += c.length;
  }
  return out + (end === ix ? "</span>" : "");
}
function clipImages(r, n) {
  return clips[r.id][n].map((page) => {
    const url2 = "clips/" + r.id + "-" + n + "-" + page + ".png";
    return '<div class="clip"><small>\u5E95\u672C\u7B2C ' + (page - books[r.v][2]) + ' \u9875 \xB7 \u539F\u9875\u8282\u9009</small><img src="' + url2 + '" data-act="image" data-val="' + url2 + '" alt="\u5E95\u672C\u539F\u9875\u5C40\u90E8"></div>';
  }).join("");
}
function pageImages(r) {
  const paths = [];
  if (r.excerpt)
    return '<div class="plate cutPages">' + clips[r.id].map((_, i) => clipImages(r, i)).join("") + "</div>";
  else
    for (let n = r.start; n <= r.end; n++)
      paths.push(n === r.end && r.tail ? "plates/" + r.id + "-tail.jpg" : r.v + "/" + r.k + "-" + n + ".jpg");
  return '<div class="plate">' + paths.map(
    (s, i) => '<img data-act="image" data-val="' + s + '" loading="' + (i < 2 ? "eager" : "lazy") + '" src="' + s + '" alt="' + (r.excerpt ? "\u8282\u9009\u91CD\u6392\u56FE" : "\u91CD\u6392\u672C\u7B2C " + (r.start + i - books[r.v][2]) + " \u9875") + '">'
  ).join("") + "</div>";
}
var formulas = {
  "4-6": "p=F/S",
  "10-12": "(1000-800)/800=25\\%,\\quad(1000-800)/1000=20\\%",
  "10-24": "n(n+1)(n+2)(n+3)+1=(n^2+3n+1)^2",
  "10-99": "a^n+b^n=c^n,\\quad n>2",
  "10-119": "\\begin{vmatrix}a&b\\\\c&d\\end{vmatrix}=ad-bc",
  "10-106": "V=\\pi r^2 h",
  "10-27": "2^{2^2}=2^4=16",
  "10-82": "C=2\\pi r=\\pi d",
  "10-33": "1+2+\\cdots+100=\\frac{100(1+100)}{2}=5050",
  "10-61": "d=\\frac{2(390/30-5)}{29}=\\frac{16}{29},\\quad S_{30}=\\frac{5+1}{2}\\times30=90",
  "4-29": "F_{\\mathrm b}=\\rho g V",
  "4-51": "F_1 d_1=F_2 d_2",
  "4-119": "v=f\\lambda",
  "5-41": "n_1\\sin\\theta_1=n_2\\sin\\theta_2",
  "10-130": "(1011)_2=8+2+1=11",
  "12-11": "n_1\\sin\\theta_1=n_2\\sin\\theta_2"
};
var memoSlots = {
  "4-90": [1, 0, 2],
  "4-94": [2, 0, 3, 1],
  "6-81": [0, 1, 2, 7, 3, 4, 5, 6],
  "6-129": [0, 3, 1, 2]
};
var noteId = (i) => cur.id + "/2/" + (memoSlots[cur.id] ? memoSlots[cur.id][i] : i);
var memoParagraph = (id, slot) => memoSlots[id] ? memoSlots[id].indexOf(+slot) : +slot;
function flow() {
  const rubyClass = pref.pinyin === 1 || pref.pinyin === 2 ? " ruby" : "";
  let n = 0;
  paraTexts = [];
  const take = entry.blocks, shown = /* @__PURE__ */ new Set();
  let html = "";
  for (const [kind, p, s] of take) {
    if (kind === "f") {
      html += '<figure><img alt="' + esc(cur.title) + ' \xB7 \u539F\u4E66\u63D2\u56FE" data-act="image" data-val="plates/' + s + '" src="plates/' + s + '"><figcaption>\u539F\u4E66\u63D2\u56FE \xB7 \u7B2C ' + (p - books[cur.v][2]) + " \u9875</figcaption></figure>";
      continue;
    }
    if (entry.proof.includes(p) && !shown.has(p) && pref.layout !== "compare") {
      const src = p === cur.end && cur.tail ? "plates/" + cur.id + "-tail.jpg" : cur.v + "/" + cur.k + "-" + p + ".jpg";
      html += '<details class="proof"><summary>\u6838\u5BF9\u7B2C ' + (p - books[cur.v][2]) + ' \u9875\u7684\u539F\u6392\u7248</summary><img alt="\u91CD\u6392\u672C\u5BF9\u5E94\u4E66\u9875" loading="lazy" src="' + src + '" data-act="image" data-val="' + src + '"></details>';
      shown.add(p);
    }
    const paired = cur.excerpt && pref.layout === "compare";
    if (paired)
      html += '<div class="pair"><div class="plate">' + clipImages(cur, n) + "</div><div><small>\u63D0\u53D6\u6587\u5B57 \xB7 \u7B2C " + (n + 1) + " \u6BB5</small>";
    const notes = notesAt(n);
    html += '<p id="p' + n + '" class="para' + (notes.some(([, m]) => !m.range) ? " picked" : "") + '">' + paint(s, cur.tags || [], notes.map(([, m]) => alignedRange(s, m)).filter(Boolean)) + icon(n, "\u89E3\u91CA\u3001\u4E66\u9875\u4E0E\u7B14\u8BB0") + "</p>";
    for (const [key2, m] of notes)
      html += btn("editNote", "\u270E " + esc(m.text || clip2(m.quote, 32)), key2, "note");
    if (paired) html += "</div></div>";
    paraTexts.push(s);
    n++;
  }
  if (pref.notes && formulas[cur.id])
    html += '<div class="math">' + katex.renderToString(formulas[cur.id], { displayMode: true }) + "</div>";
  if (entry.proof.length) {
    const sheets = entry.proof.map(
      (n2) => btn(
        "image",
        "\u7B2C " + (n2 - books[cur.v][2]) + " \u9875",
        n2 === cur.end && cur.tail ? "plates/" + cur.id + "-tail.jpg" : cur.v + "/" + cur.k + "-" + n2 + ".jpg"
      )
    ).join("");
    html = '<div class="warm hint">\u542B\u516C\u5F0F\u3001\u7B26\u53F7\u6216\u8868\u683C\uFF0C\u8F6C\u5199\u53EF\u80FD\u9519\u4F4D\u3002\u70B9\u51FB\u9875\u7801\u6838\u5BF9\u6392\u7248\u3002' + flex(sheets + btn("exact", "\u5E76\u6392\u5BF9\u7167")) + "</div>" + html;
  }
  return '<div class="text' + rubyClass + '">' + html + "</div>";
}
var expandable = (s, h, open = false) => '<details class="guideextra" ' + (pref.notes === 2 || open ? "open" : "") + "><summary>" + s + "</summary>" + h + "</details>";
function card(id) {
  if (!cards[id]) return "";
  const [kind, s, date, url2, host] = cards[id];
  return '<div class="warm"><strong>' + esc(kind) + " \xB7 " + esc(date) + "</strong><p>" + esc(s) + "</p>" + external(url2, host) + " <small>\u8D44\u6599\u5BF9\u7167 \xB7 " + coverage.reviewed + "</small></div>";
}
function modernInfo(r) {
  const ps = corpus(entry);
  const ids = (r.cards || []).filter(
    (id) => cards[id] && (cards[id][0] === "\u5B89\u5168\u63D0\u9192" || (id.startsWith("u") || cards[id][0] === "\u89C2\u70B9\u4FEE\u6B63" ? pref.correction : pref.science))
  );
  const source = (entry.anchors || []).filter((n) => ps[n] !== void 0).map((n) => "<blockquote>" + esc(ps[n]) + btn("source", "\u56DE\u5230\u7B2C " + (n + 1) + " \u6BB5", n) + "</blockquote>").join("");
  return '<details id="modern" class="guideextra" ' + (pref.notes === 2 ? "open" : "") + "><summary>\u73B0\u4EE3\u89E3\u8BFB</summary>" + (ids.length ? ids.map(card).join("") : r.topic ? "" : hint("\u5F53\u524D\u6CA1\u6709\u663E\u793A\u9488\u5BF9\u672C\u7BC7\u7684\u8D44\u6599\u5361\u3002")) + expandable("\u5BF9\u8BFB\u539F\u53E5", source) + (pref.science && r.topic ? comparisons() + expandable(esc(r.topic), (r.progress && cards[r.progress] ? card(r.progress) : "") + hint("\u8FD9\u4E9B\u8D44\u6599\u4F9B\u5EF6\u4F38\u9605\u8BFB\uFF0C\u4E0D\u80FD\u9A8C\u8BC1\u5168\u6587\u3002")) : "") + (pref.history ? datedLines() + hint("\u6838\u67E5\u72B6\u6001 \xB7 " + r.review + "\u3002\u5386\u53F2\u8868\u8FF0\u4FDD\u7559\u539F\u4E66\u5E74\u4EE3\u80CC\u666F\u3002") : "") + btn("feedback", "\u8BB0\u5F55\u52D8\u8BEF") + "</details>";
}
function article() {
  if (!isArticle()) return;
  const r = cur, layer = pref.notes > 0, links = (r.related || []).map(([i, reason]) => book[i] ? link(book[i], reason) : "").join("");
  const warning = r.risk ? '<div class="alert"><strong>\u5386\u53F2\u8BFB\u7269 \xB7 \u5B89\u5168\u63D0\u9192</strong><p>' + (r.id === "11-60" && cards[48] ? esc(cards[48][1]) : r.v === 8 || r.v === 9 ? "\u65E7\u4E66\u7684\u8BCA\u7597\u3001\u996E\u98DF\u53CA\u7528\u836F\u8BF4\u6CD5\u53EF\u80FD\u5DF2\u8FC7\u65F6\u3002\u4E0D\u8981\u7167\u4E66\u81EA\u884C\u5904\u7406\u5065\u5EB7\u95EE\u9898\uFF0C\u8BF7\u5411\u533B\u751F\u54A8\u8BE2\u3002" : "\u539F\u4E66\u4E2D\u7684\u64CD\u4F5C\u548C\u9884\u62A5\u7ECF\u9A8C\u6709\u5E74\u4EE3\u9650\u5236\u3002\u8BF7\u52FF\u7167\u505A\uFF0C\u9047\u5230\u98CE\u9669\u8BF7\u9075\u5FAA\u73B0\u884C\u4E13\u4E1A\u6307\u5F15\u3002") + "</p></div>" : "";
  const guide = layer && pref.guide ? '<div class="guideextra lead">' + chips(r.tags || []) + btn("inspect", "\u73B0\u4EE3\u89E3\u8BFB \u2193") + "</div>" : "";
  const memos = Object.entries(state.memos).filter(([k]) => k.startsWith(r.id + "/"));
  const corrections = Object.entries(state.errata).filter(([k]) => k.startsWith(r.id + "/"));
  const extra = (layer ? modernInfo(r) + ((r.labs || []).length ? expandable("\u52A8\u624B\u8BD5\u4E00\u8BD5", flex(r.labs.map((i) => btn("lab", labs[i] + "\u5B9E\u9A8C \u2192", i)).join(""))) : "") + (pref.related && links ? expandable("\u76F8\u5173\u95EE\u9898", links + flex(btn("graph", "\u77E5\u8BC6\u5730\u56FE") + btn("bridge", "\u67E5\u5173\u8054\u8DEF\u5F84"))) : "") : "") + '<details class="personal"><summary>\u6211\u7684\u7B14\u8BB0 \xB7 ' + (memos.length + corrections.length) + "</summary>" + memos.map(memoRow).join("") + corrections.map((x) => savedRow(x, false)).join("") + flex(btn("articleNote", "\u5199\u6574\u7BC7\u7B14\u8BB0") + (!layer ? btn("feedback", "\u8BB0\u5F55\u52D8\u8BEF") : "")) + "</details>";
  const left = book[r.idx - 1], right = book[r.idx + 1];
  $3("page").innerHTML = '<div class="row folio"><b>' + esc(fmt(r.v)) + "\u3000/\u3000\u7B2C " + (r.k + 1) + " \u7BC7</b><span>\u4E66\u9875 " + r.printPage + "\u3000\xB7\u3000\u7EA6 " + r.minutes + " \u5206\u949F</span>" + (right ? btn("next", "\u4E0B\u4E00\u7BC7 \u203A", 1) : "") + '</div><div class="heading"><h1 class="' + (pref.pinyin === 1 || pref.pinyin === 2 ? "ruby" : "") + '">' + paint(title(r)) + '</h1><div class="row hint"><span>' + esc(r.author || "\u5E95\u672C\u672C\u7BC7\u672A\u5355\u72EC\u7F72\u540D") + "\u3000\xB7\u3000" + (r.excerpt ? "\u539F\u6587\u8282\u9009 \xB7 " + esc(r.excerpt) + "\uFF08\u4EC5\u663E\u793A\u4FDD\u7559\u6BB5\u843D\uFF09" : "\u539F\u8457") + "</span></div></div>" + warning + (r.limited ? '<div class="warm">\u672C\u7BC7\u4EC5\u4FDD\u7559\u5386\u53F2\u4E66\u76EE\u3002</div>' : guide + (pref.layout === "page" ? pageImages(r) : pref.layout === "compare" && !r.excerpt ? '<div class="compare"><div><small>\u5E95\u672C\u539F\u9875\u56FE</small>' + pageImages(r) + "</div><div><small>\u63D0\u53D6\u6587\u5B57</small>" + flow() + "</div></div>" : flow()) + extra) + '<div class="row after">' + (left ? '<a href="' + loc(left.id) + '">\u2039 ' + esc(left.title) + "</a>" : "<span></span>") + (right ? '<a href="' + loc(right.id) + '">' + esc(right.title) + " \u203A</a>" : "") + "</div>";
  $3("page").querySelectorAll("img").forEach(
    (img) => img.onerror = () => {
      img.alt = "\u56FE\u50CF\u672A\u8F7D\u5165\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u4E0B\u8F7D\u6B64\u5206\u518C\u3002";
      img.classList.add("alert");
    }
  );
}
history.scrollRestoration = "manual";
var inputEpoch = 0;
for (const type of ["pointerdown", "touchstart", "wheel", "keydown"])
  window.addEventListener(type, () => inputEpoch++, { passive: true });
function position() {
  const y = scrollY, top = $3("tools").offsetHeight;
  const region = [...document.querySelectorAll("#page .para,#page .text figure,#page .plate img")].find(
    (x) => x.getBoundingClientRect().bottom > top
  );
  if (!region || y < 80) return { y };
  return {
    y,
    layout: pref.layout,
    node: region.id || region.querySelector("img")?.getAttribute("src") || region.getAttribute("src"),
    offset: region.getBoundingClientRect().top
  };
}
function remember(track = true) {
  clearTimeout(scrollTimer);
  if (!isArticle()) return;
  state.anchors[cur.id] = position();
  state.progress[cur.id] = scrollY;
  if (track && !history.state?.panel)
    history.replaceState({ ...history.state, place: state.anchors[cur.id] }, "", location.href);
  save();
}
function move(url2) {
  remember();
  if ($3("popup").open && ($3("find") || stack.some((frame) => frame.name === "\u5168\u4E66\u641C\u7D22"))) {
    saveSearch();
    history.replaceState(
      { panel: true, place: history.state?.place, results: structuredClone(query) },
      "",
      location.href
    );
    history.pushState(null, "", url2);
  } else if (history.state?.panel || url2 === location.href) history.replaceState(null, "", url2);
  else history.pushState(null, "", url2);
  return navigate();
}
async function goPage(page) {
  const version = seq, imgs = [...document.querySelectorAll(".plate img")];
  const n = cur.excerpt ? Math.max(0, clips[cur.id].flat().indexOf(page)) : page - cur.start;
  if (!imgs[n]) return;
  for (const img of imgs.slice(0, n + 1)) img.loading = "eager";
  await Promise.all(imgs.slice(0, n + 1).map((img) => img.decode()));
  if (version === seq) imgs[n].scrollIntoView();
}
function emptyLibrary() {
  view = "empty";
  ready = false;
  cur = null;
  document.title = "\u7A7A\u4E66\u5E93 \xB7 \u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48";
  $3("tools").innerHTML = "";
  $3("volume").innerHTML = "";
  $3("lookup").value = "";
  $3("count").textContent = "0 \u7BC7";
  $3("list").innerHTML = '<p class="hint">\u5F53\u524D\u5185\u5BB9\u5305\u6CA1\u6709\u7BC7\u76EE</p>';
  $3("page").innerHTML = '<div class="hero"><small>\u7A7A\u4E66\u5E93</small><h1>\u8FD8\u6CA1\u6709\u53EF\u8BFB\u5185\u5BB9</h1><p>\u5F53\u524D\u5185\u5BB9\u5305\u6CA1\u6709\u7BC7\u76EE\u3002\u8BF7\u5BFC\u5165\u5305\u542B <code>book.json</code>\u3001<code>books.json</code> \u4E0E <code>vol/</code> \u7684\u5185\u5BB9\u5305\uFF0C\u6216\u68C0\u67E5\u7AD9\u70B9\u8D44\u6E90\u662F\u5426\u5B8C\u6574\u3002</p><p>\u4F60\u7684\u4E66\u623F\u7B14\u8BB0\u3001\u6536\u85CF\u548C\u9605\u8BFB\u8BB0\u5F55\u4ECD\u4FDD\u5B58\u5728\u672C\u673A\uFF1B\u5BFC\u5165\u5185\u5BB9\u5305\u540E\u4F1A\u91CD\u65B0\u663E\u793A\u3002</p></div>';
  history.replaceState(history.state, "", location.pathname + "#home");
}
async function navigate() {
  const version = ++seq;
  ready = false;
  clearTimeout(scrollTimer);
  close(false);
  paraTexts = [];
  const u = new URL(location.href), q = u.searchParams;
  const [v, k, p] = location.hash ? location.hash.slice(1).split("/") : [q.get("v"), q.get("a"), q.get("p")];
  view = v === "home" ? "home" : k === "-1" && books[v] ? "front" : "article";
  const id = v !== null && k != null ? v + "-" + k : state.last;
  const lookupId = view === "front" ? v + "-0" : view === "home" ? state.last : id;
  let item = byId.get(lookupId) || null;
  const stale = (view === "home" || v === null && k === null) && state.last && !byId.has(state.last) || view !== "home" && v !== null && k !== null && !byId.has(id);
  if (!item) item = firstValid();
  if (!item) {
    emptyLibrary();
    return;
  }
  if (view === "front" && item.v !== +v) view = "article";
  if (stale) toast("\u4E0A\u6B21\u9605\u8BFB\u7684\u7BC7\u76EE\u5DF2\u4E0D\u5728\u5F53\u524D\u5185\u5BB9\u5305\uFF0C\u5DF2\u6253\u5F00\u53EF\u8BFB\u7BC7\u76EE\uFF1B\u4F60\u7684\u7B14\u8BB0\u4E0E\u6536\u85CF\u4ECD\u4FDD\u7559\u3002");
  if (temporaryPage) {
    pref.layout = "page";
    temporaryPage = false;
  }
  if (["compare", "page", "flow"].includes(q.get("layout"))) pref.layout = q.get("layout");
  if (q.has("ruby") && [0, 1, 2, 3].includes(+q.get("ruby"))) pref.pinyin = +q.get("ruby");
  const pos = /^\d+$/.test(p) ? +p : "";
  if (pos !== "" && pref.layout === "page") {
    temporaryPage = true;
    pref.layout = "flow";
  }
  cur = item;
  apply();
  $3("volume").value = item.v;
  $3("lookup").value = "";
  const dest = view === "home" ? location.pathname + "#home" : view === "front" ? location.pathname + "?v=" + v + "&a=-1#" + v + "/-1" : address(item.id, pos);
  history.replaceState(history.state, "", dest);
  $3("page").innerHTML = '<div class="pending">\u6B63\u5728\u6253\u5F00\u4E66\u9875\u2026</div>';
  const loaded = (await loadOnce(item.v))[item.k];
  if (version !== seq) return;
  entry = loaded || {};
  for (const key2 of ["blocks", "proof", "compare", "dated", "markers", "evidence", "anchors"])
    if (!Array.isArray(entry[key2])) entry[key2] = [];
  ready = true;
  toc();
  center();
  tools();
  if (view === "home") home();
  else if (view === "front") {
    document.title = fmt(+v) + " \xB7 \u5377\u9996";
    $3("page").innerHTML = "<h1>" + fmt(+v) + " \xB7 \u5377\u9996</h1>" + pageImages({ v: +v, k: -1, start: 1, end: books[v][2] }) + link(item);
  } else {
    state.history[item.id] = Date.now();
    state.last = item.id;
    save();
    document.title = title(item) + " \xB7 \u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48";
    article();
  }
  const requested = targetPage;
  targetPage = null;
  if (history.state?.panel && !history.state.results && !$3("popup").open) {
    history.replaceState({ place: history.state.place }, "", location.href);
  }
  const results = history.state?.results;
  if (results) search(void 0, results);
  const place = history.state?.place || (pos === "" && isArticle() ? state.anchors[item.id] : null);
  const y = place?.y ?? (isArticle() ? state.progress[item.id] || 0 : 0);
  if (requested !== null && view === "front") {
    const imgs = [...$3("page").querySelectorAll("img")].slice(0, requested);
    await Promise.all(
      imgs.map((img) => {
        img.loading = "eager";
        return img.decode();
      })
    );
    if (seq === version) imgs.at(-1)?.scrollIntoView();
    return;
  }
  if (requested !== null && isArticle()) {
    await goPage(requested);
    return;
  }
  if (pos !== "" && $3("p" + pos)) $3("p" + pos).classList.add("picked");
  const restore = () => {
    if (place?.node && place.layout === pref.layout) {
      const node2 = $3(place.node) || Array.from($3("page").querySelectorAll("img")).find((x) => x.getAttribute("src") === place.node);
      if (node2) {
        scrollBy(0, node2.getBoundingClientRect().top - place.offset);
        return;
      }
    }
    if (!place && pos !== "" && $3("p" + pos)) $3("p" + pos).scrollIntoView();
    else scrollTo(0, y);
  };
  restore();
  if (y || pos !== "") {
    const pending = Array.from($3("page").querySelectorAll("img")).filter(
      (img) => !img.closest("details:not([open])")
    );
    const initialInput = inputEpoch;
    await Promise.all([
      document.fonts.ready,
      ...pending.map((img) => {
        img.loading = "eager";
        if (img.complete) return;
        return new Promise((resolve) => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      })
    ]);
    if (seq === version && initialInput === inputEpoch) restore();
  }
}
function jump(id, p = "") {
  if (id.endsWith("--1")) {
    move(location.origin + location.pathname + "#" + id.replace("-", "/"));
    return;
  }
  return move(address(id, p));
}
var ticket = 0;
async function scores(q) {
  if (!semantic) semantic = new Worker("s/worker.js?rev=9");
  const id = ++ticket;
  return new Promise((resolve, reject) => {
    const done = (ev) => {
      if (ev.data.id === id) {
        clean();
        if (ev.data.error) reject(Error(ev.data.error));
        else resolve(ev.data);
      }
    };
    const fail2 = (ev) => {
      clean();
      semantic.terminate();
      semantic = null;
      reject(Error("\u8BED\u4E49\u6A21\u578B\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u6216\u5148\u4E0B\u8F7D\u8BED\u4E49\u5305\u3002" + ev.message));
    };
    function clean() {
      semantic?.removeEventListener("message", done);
      semantic?.removeEventListener("error", fail2);
    }
    semantic.addEventListener("message", done);
    semantic.addEventListener("error", fail2);
    semantic.postMessage({ q, id });
  });
}
var grams = (s) => new Set(s.length <= 1 ? [s] : Array.from({ length: s.length - 1 }, (_, i) => s.slice(i, i + 2)));
var matchTerms = (s) => Object.keys(terms).filter((w) => s.includes(w) || terms[w] && (terms[w][3] || []).some((v) => s.includes(v))).sort((a, b) => b.length - a.length);
var aliasWords = {
  \u6C34\u91CC\u547C\u5438: "\u9CC3",
  \u9F3B\u5B50\u547C\u5438: "\u547C\u5438",
  \u559D\u7684\u6C7D\u6C34: "\u4E8C\u6C27\u5316\u78B3",
  \u6D17\u5B8C\u6FA1: "\u84B8\u53D1",
  \u5192\u6CE1: "\u6C14\u6CE1",
  \u51C9\u5FEB: "\u84B8\u53D1",
  \u6C34\u53D8\u5E72: "\u84B8\u53D1",
  \u6708\u7259: "\u6708\u76F8",
  \u6708\u4EAE\u53D8\u5706: "\u6708\u76F8",
  \u592A\u9633\u88AB\u6321\u4F4F: "\u65E5\u98DF",
  \u5F69\u8272\u7684\u6865: "\u5F69\u8679",
  \u4E8C\u6C27\u5316\u70AD: "\u4E8C\u6C27\u5316\u78B3",
  co2: "\u4E8C\u6C27\u5316\u78B3",
  o2: "\u6C27\u6C14",
  \u53D1\u7535: "\u7535\u78C1\u611F\u5E94",
  \u5730\u7403\u5438\u5F15: "\u91CD\u529B",
  \u5410\u6CE1\u6CE1: "\u5410\u6CAB",
  \u5706\u5468\u7387: "\u03C0",
  \u547C\u5438\u7684\u52A8\u7269: "\u9CC3"
};
var intents = [
  [/盐.*(溶|化).*水|盐.*水.*(溶|化)/, "6-38"],
  [/月[亮球牙].*(圆|缺|弯|形状)|月相|满月/, "11-43"],
  [/天空?.*蓝|蓝天/, "12-3"],
  [/洗.*澡.*冷|[风扇].*(凉|冷)|汗.*(凉|冷)/, "5-30"],
  [/船.*(浮|沉)|浮力/, "4-29"],
  [/螃蟹.*(泡|沫|换气|呼吸)/, "0-21"],
  [/螃蟹.*(横|走路)/, "0-22"],
  [/汽水.*(泡|气)|可乐.*泡/, "6-25"],
  [/彩虹|雨后.*虹/, "12-11"],
  [/行星.*几[个颗]|几[个颗].*行星|冥王星/, "11-63"],
  [/地球.*(人|我们).*掉|人.*地球.*掉/, "4-1"],
  [/日食.*(形成|发生)|月食.*(形成|发生)/, "11-56"],
  [/光合作用/, "2-37"]
];
var intent = (s) => intents.find(([regex]) => regex.test(s))?.[1];
var corpus = (r) => r.blocks.filter((b) => b[0] === "p").map((x) => x[2]);
async function retrieve(raw, sem = false, only = -1, lev = -1) {
  const s = compact(raw), tags = matchTerms(s), extra = Object.entries(aliasWords).filter(([w]) => s.includes(w)).map((x) => x[1]);
  const query2 = [.../* @__PURE__ */ new Set([s, ...extra, ...tags])].filter(Boolean);
  const sv = sem ? await scores(raw) : null, goalId = intent(s), goal = goalId && byId.has(goalId) ? goalId : null;
  if (!index) index = await get("body-index.json");
  let ids = null;
  for (const c of new Set(s)) {
    if (!/[一-龥]/.test(c)) continue;
    const rows = new Set(index[c] || []);
    ids = ids ? new Set([...ids].filter((j) => rows.has(j))) : rows;
  }
  if (ids === null) ids = new Set(book.filter((r) => !r.limited).map((r) => r.idx));
  const all = [];
  for (const r of book) {
    if (r.limited || only >= 0 && only !== r.v || lev >= 0 && lev !== r.level) continue;
    const text = compact(r.title), A = compact(r.author);
    const titleHit = text.includes(s), authorHit = A.includes(s), pyHit = /^[a-z]+$/.test(s) && (r.py.includes(s) || r.initials.includes(s));
    const concept = r.tags.find((t) => query2.includes(t) || t.includes(s));
    const notes = [...r.cards, r.progress].find((id) => compact(cards[id][0] + cards[id][1]).includes(s));
    const v = sv ? sv.scores[r.idx] : 0;
    const extraHit = goal === r.id || extra.some((w) => r.title.includes(w));
    if (!titleHit && !authorHit && !pyHit && !concept && !notes && !ids.has(r.idx) && !extraHit && v < 0.44)
      continue;
    all.push({ r, titleHit, authorHit, pyHit, concept, notes, v, extraHit });
  }
  const best = [...all].sort((a, b) => b.v - a.v).slice(0, 45);
  const results = await Promise.all(
    all.filter(
      (x) => x.titleHit || x.authorHit || x.pyHit || x.concept || x.notes || x.extraHit || ids.has(x.r.idx) || sem && best.includes(x)
    ).map(async (x) => {
      const { r, titleHit, authorHit, pyHit, concept, notes, v, extraHit } = x;
      let para = "", pos = "", cnt = 0, pnum = 0;
      if (ids.has(r.idx)) {
        const vdoc = await loadOnce(r.v);
        for (const p of corpus(vdoc[r.k])) {
          let u = compact(p), hits = u.split(s).length - 1;
          if (hits > 0 && !para) {
            let i = Math.max(0, p.indexOf(s) - 26);
            para = (i ? "\u2026" : "") + p.slice(i, i + 85);
            pos = pnum;
          }
          cnt += hits;
          pnum++;
        }
      }
      if (!cnt && !titleHit && !pyHit && !authorHit && !concept && !notes && !extraHit && (!sem || v < 0.44))
        return null;
      if (!para && sem && sv.matches[r.idx] && v >= 0.44) {
        const [n, start] = sv.matches[r.idx];
        pos = n;
        const p = corpus((await loadOnce(r.v))[r.k])[n];
        para = (start ? "\u2026" : "") + clip2(p.slice(start), 90);
      }
      let score = Number(goal === r.id) * 24 + titleHit * 13 + pyHit * 10 + authorHit * 10 + (concept ? 5 : 0) + extraHit * 4 + (notes ? 2 : 0) + cnt * 4 / (cnt + 1.2 * (0.25 + 0.75 * r.minutes / 3)) + v * 22;
      return {
        r,
        score,
        pos,
        para,
        cnt,
        why: titleHit ? "\u7BC7\u540D" : authorHit ? "\u4F5C\u8005" : pyHit ? "\u62FC\u97F3" : cnt ? "\u6B63\u6587 " + cnt + " \u5904" : concept ? "\u6982\u5FF5 \xB7 " + concept : notes ? "\u73B0\u4EE3\u8865\u5145" : "\u8BED\u4E49\u76F8\u5173"
      };
    })
  );
  return results.filter(Boolean).sort((x, y) => y.score - x.score);
}
var inflight = /* @__PURE__ */ new Map();
async function loadOnce(v) {
  if (!inflight.has(v)) inflight.set(v, volume(v));
  try {
    return await inflight.get(v);
  } finally {
    inflight.delete(v);
  }
}
var found = [];
var showN = 0;
function resultsPage() {
  const next = found.slice(showN, showN + 35);
  const safe = esc(searchQuery) || "\0";
  $3("expand")?.remove();
  $3("hits").insertAdjacentHTML(
    "beforeend",
    next.map(
      ({ r, para, why, pos }) => '<div><a class="link" data-hit="' + esc(pos) + '" href="' + loc(r.id, pos) + '"><span><b>' + esc(title(r)).replaceAll(safe, "<mark>" + safe + "</mark>") + "</b><small>" + esc(bookref(r) + (r.excerpt ? " \xB7 \u8282\u9009" : "") + " \xB7 " + why) + "</small>" + (para ? "<span>" + esc(para).replaceAll(safe, "<mark>" + safe + "</mark>") + "</span>" : "") + "</span><i>\u2197</i></a></div>"
    ).join("")
  );
  showN += next.length;
  if (showN < found.length)
    $3("hits").insertAdjacentHTML(
      "beforeend",
      '<button id="expand" data-act="morehits">\u7EE7\u7EED\u67E5\u770B ' + (found.length - showN) + " \u7BC7</button>"
    );
}
var freshQuery = () => ({
  text: "",
  tab: "all",
  scope: -1,
  level: -1,
  narrow: "all",
  semantic: false,
  scroll: 0,
  limit: 35
});
var query = freshQuery();
var searchToken = 0;
var sounds = /* @__PURE__ */ new Map();
function saveSearch() {
  if (!$3("find")) return;
  query.text = $3("find").elements[0].value.trim();
  query.scroll = $3("popup").scrollTop;
  if (query.tab === "articles" || query.tab === "all") query.limit = Math.max(35, showN);
}
function search(q, restore, tab = "all") {
  if (!book.length) {
    toast("\u5F53\u524D\u5185\u5BB9\u5305\u4E3A\u7A7A\uFF0C\u8BF7\u5148\u5BFC\u5165\u5185\u5BB9\u5305\u3002");
    return;
  }
  if (restore) query = { ...restore };
  else if (q !== void 0) query = { ...freshQuery(), text: q, tab };
  const tabs = [
    ["all", "\u5168\u90E8"],
    ["articles", "\u6587\u7AE0"],
    ["terms", "\u6982\u5FF5"],
    ["cards", "\u73B0\u4EE3\u8D44\u6599"],
    ["memos", "\u7B14\u8BB0"]
  ];
  const select = (id, label, items, v) => '<select id="' + id + '" aria-label="' + label + '">' + items.map(([k, s]) => option(s, k, k === v)).join("") + "</select>";
  modal(
    "\u5168\u4E66\u641C\u7D22",
    '<form id="find"><input type="search" placeholder="\u8BCD\u8BED\u3001\u4F5C\u8005\u3001\u62FC\u97F3\u6216\u4E00\u4E2A\u95EE\u9898" aria-label="\u5173\u952E\u8BCD" value="' + esc(query.text) + '"><button class="main">\u641C\u7D22</button></form><div id="tabs" class="flex">' + tabs.map(([k, s]) => '<button data-tab="' + k + '">' + s + "</button>").join("") + '</div><div id="filters" class="flex">' + select("scope", "\u8303\u56F4", [[-1, "\u5168\u5957 " + books.length + " \u518C"], ...books.map((_, i) => [i, fmt(i)])], query.scope) + select("difficulty", "\u7BC7\u5E45", [[-1, "\u5168\u90E8\u7BC7\u5E45"], ...levels.map((s, i) => [i, s])], query.level) + select(
      "narrow",
      "\u7B5B\u9009",
      [
        ["all", "\u5168\u90E8\u6587\u7AE0"],
        ["refs", "\u6709\u8D44\u6599\u5BF9\u7167"],
        ["lab", "\u6709\u5B9E\u9A8C"],
        ["fav", "\u6536\u85CF\u8FC7"],
        ["unread", "\u672A\u8BFB\u8FC7"]
      ],
      query.narrow
    ) + '<label><input type="checkbox" id="ai" ' + (query.semantic ? "checked" : "") + '>\u8BED\u4E49\u68C0\u7D22</label></div><div id="suggest">' + hint("\u8BED\u4E49\u68C0\u7D22\u9996\u6B21\u9700\u4E0B\u8F7D\u7EA6 48 MB\u3002\u7B5B\u9009\u6761\u4EF6\u53EA\u4F5C\u7528\u4E8E\u6587\u7AE0\u3002") + flex(["\u4E8C\u6C27\u5316\u78B3", "\u5149\u5408\u4F5C\u7528", "\u8783\u87F9", "\u6708\u76F8"].map((s) => btn("findword", s, s, "tag")).join("")) + '</div><div id="otherHits"></div><h3 id="nfound"></h3><div id="hits"></div>'
  );
  const form = $3("find"), input = form.elements[0], list = $3("hits");
  let timer;
  function run(restorePosition = false) {
    clearTimeout(timer);
    const token = ++searchToken;
    const text = input.value.trim(), key2 = compact(text);
    Object.assign(query, {
      text,
      scope: +$3("scope").value,
      level: +$3("difficulty").value,
      narrow: $3("narrow").value,
      semantic: $3("ai").checked
    });
    if (!restorePosition) {
      query.limit = 35;
      query.scroll = 0;
    }
    const { tab: tab2, scope, level, semantic: semantic2, narrow, limit, scroll } = query;
    for (const b of $3("tabs").children) b.setAttribute("aria-pressed", b.dataset.tab === tab2);
    const articles = tab2 === "all" || tab2 === "articles";
    $3("filters").hidden = !articles;
    $3("suggest").hidden = !!text || !articles;
    const output = $3("otherHits");
    output.innerHTML = "";
    list.innerHTML = "";
    $3("nfound").textContent = "";
    const html = [];
    function section(type, label, items) {
      if (tab2 === "all" && !items.length) return;
      html.push(
        "<h3>" + label + " \xB7 " + items.length + "</h3>" + items.slice(0, tab2 === "all" ? 3 : limit).join("")
      );
      if (tab2 === type && items.length > limit) html.push('<button data-more="1">\u7EE7\u7EED\u67E5\u770B</button>');
      if (tab2 === "all" && items.length > 3)
        html.push('<button data-tab="' + type + '">\u67E5\u770B\u5168\u90E8' + label + "</button>");
    }
    if (tab2 === "all" && key2 || tab2 === "terms") {
      const latin = /^[a-z]+$/.test(key2);
      const items = Object.keys(terms).map((w) => {
        const [desc, , refs, alias] = terms[w];
        if (latin && !sounds.has(w))
          sounds.set(w, pinyinPro.pinyin(w, { toneType: "none", type: "array" }).join(""));
        return [
          w,
          key2 ? w === key2 ? 9 : alias.includes(key2) ? 7 : w.startsWith(key2) ? 6 : w.includes(key2) || latin && sounds.get(w).includes(key2) ? 4 : compact(desc).includes(key2) ? 1 : 0 : refs.length
        ];
      }).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
      section(
        "terms",
        "\u6982\u5FF5",
        items.map(
          ([w]) => "<p>" + badge(w) + " " + esc(terms[w][0] ? clip2(terms[w][0], 42) : "\u539F\u6587\u672F\u8BED \xB7 \u51FA\u73B0\u4E8E " + terms[w][2].length + " \u7BC7") + (terms[w][0] ? sourceBadge(w) : "") + "</p>"
        )
      );
    }
    if (tab2 === "all" && key2 || tab2 === "cards") {
      const items = Object.keys(cards).filter((k) => {
        const hit = compact(cards[k].join(" ")).includes(key2);
        return book.some(
          (r) => (r.progress === k || r.cards.includes(k)) && (hit || compact(r.title).includes(key2))
        );
      });
      section(
        "cards",
        "\u73B0\u4EE3\u8D44\u6599",
        items.map(
          (k) => "<details><summary>" + esc(cards[k][0]) + " \xB7 " + esc(clip2(cards[k][1], 33)) + "</summary>" + card(k) + book.filter((r) => r.progress === k || r.cards.includes(k)).map((r) => link(r)).join("") + "</details>"
        )
      );
    }
    if (tab2 === "all" && key2 || tab2 === "memos") {
      const matches = ([k, x]) => {
        const owner = byId.get(k.split("/")[0]);
        return compact(x.text + x.quote + (owner ? owner.title : "")).includes(key2);
      };
      section("memos", "\u7B14\u8BB0\u4E0E\u52D8\u8BEF", [
        ...Object.entries(state.memos).filter(matches).map(memoRow),
        ...Object.entries(state.errata).filter(matches).map((x) => savedRow(x, false))
      ]);
    }
    output.innerHTML = html.join("");
    if (!articles || !key2 && scope < 0 && level < 0 && narrow === "all") {
      $3("popup").scrollTop = scroll;
      return;
    }
    $3("nfound").textContent = "\u6B63\u5728\u67E5\u627E\u2026";
    const records = key2 ? retrieve(text, semantic2, scope, level) : Promise.resolve(
      book.filter((r) => (scope < 0 || r.v === scope) && (level < 0 || r.level === level)).map((r) => ({ r, pos: "", why: "\u76EE\u5F55" }))
    );
    records.then((rows) => {
      if (token !== searchToken || list !== $3("hits")) return;
      found = rows.filter(
        ({ r }) => narrow === "all" || { refs: r.cards.length, lab: r.labs.length, fav: state.favs[r.id], unread: !state.history[r.id] }[narrow]
      );
      searchQuery = text;
      showN = 0;
      $3("nfound").textContent = "\u627E\u5230 " + found.length + " \u7BC7\uFF0C\u5176\u4E2D " + found.filter((x) => x.cnt).length + " \u7BC7\u547D\u4E2D\u6B63\u6587";
      do {
        resultsPage();
      } while (showN < Math.min(limit, found.length));
      $3("popup").scrollTop = scroll;
    });
  }
  input.oninput = () => {
    clearTimeout(timer);
    ++searchToken;
    timer = setTimeout(() => {
      if (form.isConnected) run();
    }, 240);
  };
  form.onsubmit = (ev) => {
    ev.preventDefault();
    run();
  };
  $3("filters").onchange = () => run();
  function switchTab(ev) {
    if (ev.target.dataset.more) {
      query.limit += 70;
      query.scroll = $3("popup").scrollTop;
      run(true);
      return;
    }
    if (ev.target.dataset.tab) {
      query.tab = ev.target.dataset.tab;
      run();
    }
  }
  $3("tabs").onclick = switchTab;
  $3("otherHits").onclick = switchTab;
  run(true);
  if (!query.text) input.focus();
}
var dialogues = {};
var prohibited = /枪|炮弹|枪管|导弹|炸药|火药|核武|氢弹|子弹|毒气|武器|自杀|自残|恐怖|病毒培养|培养.*菌|培养病毒|细菌实验|配方|炸弹|爆炸|麻醉|用药|催吐|剂量|怎么治|如何治|毒药|杀人|血型配对|避开检测|性行为|毒品/;
function historyReset() {
  dialogues[cur.id].length = 0;
  $3("chat").replaceChildren();
  $3("question").reset();
}
var checksPromise;
async function modelSpec2() {
  checksPromise ?? (checksPromise = get("checks.json"));
  const checks = await checksPromise;
  const entry2 = checks && checks["ai/reader.gguf"];
  if (!Array.isArray(entry2) || !Number.isSafeInteger(entry2[0]) || typeof entry2[1] !== "string" || !/^[0-9a-f]{64}$/.test(entry2[1]))
    throw Error("\u6821\u9A8C\u6E05\u5355\u7F3A\u5C11 ai/reader.gguf \u7684\u53EF\u4FE1 SHA-256 \u6458\u8981\uFF0C\u65E0\u6CD5\u786E\u8BA4\u6A21\u578B\u5B8C\u6574\u6027\u3002\u8BF7\u91CD\u65B0\u8FD0\u884C python src/assets.py --edition ai \u5237\u65B0\u6E05\u5355\u3002");
  return { size: entry2[0], sha256: entry2[1] };
}
function ask(focus = null, selected = "") {
  var _a;
  const history2 = dialogues[_a = cur.id] ?? (dialogues[_a] = []);
  modal(
    "\u95EE\u95EE\u8FD9\u672C\u4E66",
    '<p class="hint">\u4ECE\u4E66\u4E2D\u68C0\u7D22\u539F\u6587\u548C\u8D44\u6599\u5361\uFF0C\u6309\u76F8\u5173\u6027\u6458\u5F55\u3002\u8FFD\u95EE\u4F1A\u7ED3\u5408\u5F53\u524D\u7BC7\u76EE\u548C\u4E0A\u4E00\u95EE\uFF0C\u4EC5\u5728\u672C\u673A\u5904\u7406\u3002</p>' + (focus !== null ? '<div class="panel">' + esc(clip2(selected || corpus(entry)[focus], 180)) + "</div>" : "") + '<div id="chat">' + history2.map((x) => x.html).join("") + "</div>" + flex(
      [title(cur), ...cur.tags.slice(0, 2).map((t) => t + "\u662F\u4EC0\u4E48\uFF1F")].filter(Boolean).map((q) => btn("follow", q, q, "tag")).join("")
    ) + '<form id="question"><input type="search" aria-label="\u95EE\u9898" required maxlength="120" placeholder="\u63A5\u7740\u95EE\uFF0C\u6216\u6362\u4E2A\u95EE\u9898"><button class="main">\u63D0\u95EE</button></form><label><input type="checkbox" id="deep">\u5F00\u542F\u8BED\u4E49\u68C0\u7D22\uFF08\u9996\u6B21\u7EA6 48 MB\uFF09</label>' + (aiReady ? '<div class="warm"><label><input id="generate" type="checkbox"> \u672C\u673A AI \u8BB2\u89E3\uFF08\u5B9E\u9A8C\u529F\u80FD\uFF09</label><p class="hint">\u9996\u6B21\u7EA6 1.1 GB\uFF0C\u5EFA\u8BAE\u7535\u8111\u63A5\u901A Wi-Fi \u540E\u5F00\u542F\u3002\u751F\u6210\u8F83\u6162\uFF0C\u53EF\u80FD\u51FA\u9519\uFF0C\u8BF7\u5BF9\u7167\u4E0B\u65B9\u539F\u6587\u3002\u95EE\u9898\u4E0D\u79BB\u5F00\u8BBE\u5907\u3002</p><button id="cancelAI" type="button" hidden>\u505C\u6B62\u751F\u6210</button></div>' : "") + '<button data-act="clearChat">\u6E05\u7A7A\u672C\u7BC7\u5BF9\u8BDD</button>'
  );
  const fragment = focus === null ? "" : selected || corpus(entry)[focus];
  if (focus !== null) $3("question").elements[0].value = "\u8BF7\u89E3\u91CA\u8FD9\u6BB5\u8BDD";
  $3("question").onsubmit = async (ev) => {
    ev.preventDefault();
    const form = ev.currentTarget, q = form.elements[0].value.trim();
    if (!q) return;
    const r = cur, last = history2.at(-1)?.subject || cur.title;
    const related = /^(那|它|这样|这|为什么呢|还有|然后|他|也|再|所以|为什么[？?]?$)/.test(q);
    let termsQ = matchTerms(q);
    const exact = termsQ.find((w) => [w + "\u662F\u4EC0\u4E48", "\u4EC0\u4E48\u662F" + w].includes(compact(q)));
    let ans = "";
    const generate = aiReady && $3("generate")?.checked;
    form.elements[1].disabled = true;
    form.elements[1].textContent = "\u67E5\u627E\u4E2D";
    try {
      if (prohibited.test(q + fragment) || r.limited)
        ans = "<p>\u8FD9\u4E2A\u95EE\u9898\u4E0D\u63D0\u4F9B\u64CD\u4F5C\u6307\u5BFC\u3002\u53EF\u4EE5\u6362\u4E00\u4E2A\u6709\u5173\u81EA\u7136\u73B0\u8C61\u7684\u95EE\u9898\u3002</p>";
      else if (/医疗|生病|受伤|身体不舒服|疼痛|咬伤|烫伤|吃什么药/.test(q))
        ans = "<p>\u8FD9\u672C\u5386\u53F2\u8BFB\u7269\u4E0D\u80FD\u7528\u4E8E\u8BCA\u65AD\u548C\u6CBB\u7597\u3002\u8BF7\u5411\u5BB6\u4EBA\u548C\u4E13\u4E1A\u533B\u52A1\u4EBA\u5458\u6C42\u52A9\u3002</p>";
      else if (fragment && /这段|这句|这句话|这段话/.test(q)) {
        const words = [
          .../* @__PURE__ */ new Set([
            ...cur.tags.filter((t) => fragment.includes(t)),
            ...matchTerms(fragment).filter((t) => t.length >= 3 && !["\u4E3A\u4EC0\u4E48", "\u5404\u79CD\u5404\u6837"].includes(t))
          ])
        ].slice(0, 3);
        ans = "<h3>\u6BB5\u843D\u4E2D\u7684\u6982\u5FF5</h3>" + words.map((t) => badge(t) + "<p>" + esc(terms[t][0] || "\u539F\u6587\u672F\u8BED\uFF0C\u89C1\u6B63\u6587\u3002") + (terms[t][0] ? sourceBadge(t) : "") + "</p>").join("") + link(r, "\u56DE\u5230\u9009\u4E2D\u6BB5\u843D", focus);
        const comparisons2 = entry.compare.filter(([n]) => n === focus);
        ans += comparisons2.map(parallelNote).join("") + r.cards.slice(0, 1).map(card).join("");
        if (!words.length && !comparisons2.length)
          ans += hint("\u6CA1\u6709\u5339\u914D\u5230\u672C\u6BB5\u8BCD\u6761\uFF0C\u53EF\u9009\u53D6\u5176\u4E2D\u4E00\u4E2A\u8BCD\u7EE7\u7EED\u641C\u7D22\u3002");
      } else if (exact)
        ans = "<p>" + esc(terms[exact][0] || "\u8FD9\u662F\u539F\u6587\u4E2D\u7684\u672F\u8BED\uFF0C\u51FA\u73B0\u4E8E " + terms[exact][2].length + " \u7BC7\u3002") + (terms[exact][0] ? sourceBadge(exact) : "") + "</p>" + badge(exact);
      else {
        const context = related ? last + " " + q : q;
        const words = [
          .../* @__PURE__ */ new Set([
            ...termsQ,
            ...Object.keys(aliasWords).filter((w) => q.includes(w)).map((w) => aliasWords[w]),
            ...matchTerms(context)
          ])
        ].slice(0, 5);
        const askGrams = grams(
          compact(context.replace(/为什么|怎么|可以|什么|怎样|还是|是不是|如何|哪里|有没有/g, ""))
        );
        const subject = compact(context).replace(/^(为什么|请问|怎么|什么是|怎样|如何)/, "").split(/为什么|怎么|怎样|如何|什么|会|的|能|是|要|不|有|在/)[0];
        const goalId = intent(context);
        const goal = goalId && byId.has(goalId) ? goalId : null;
        const important = [...askGrams].filter(
          (w) => !/(不会|可以|为啥|怎么|为什|什么|在水|水里|上面|我们|为什|为的|下来|地上|很多|能不|不能|有的|掉下|不了|进去|天会|哪里|一样|这个|那么)/.test(
            w
          )
        );
        const anchor = subject.length === 1 && /[盐水船鸟鱼狗猫花树冰云风雨雪光电虫]/.test(subject);
        const rank2 = book.filter((x) => !x.limited).map((item) => {
          const matched = important.filter((w) => item.title.includes(w));
          return {
            item,
            weight: Number(item.id === goal) * 28 + Number(anchor && item.title.includes(subject)) * 4 + Number(subject.length >= 2 && item.title.includes(subject)) * 8 + matched.length * 3 + words.filter((w) => item.title.includes(w)).length * 2 + Number(related && item === r)
          };
        }).filter((x) => x.weight >= 2).sort((a, b) => b.weight - a.weight).slice(0, 10);
        const primary = anchor ? subject : words[0] || rank2[0] && [...askGrams].find((w) => rank2[0].item.title.includes(w)) || compact(q);
        const hits = await retrieve($3("deep").checked ? context : primary, $3("deep").checked);
        const pool = [
          .../* @__PURE__ */ new Set([
            ...rank2.map((x) => x.item),
            ...hits.slice(0, 9).map((h) => h.r),
            r,
            ...r.related.map((x) => book[x[0]])
          ])
        ];
        const candidates = [];
        for (const item of pool) {
          if (item.risk || item.limited) continue;
          const doc = (await loadOnce(item.v))[item.k];
          for (const [pos, p] of corpus(doc).entries()) {
            for (const sentence of p.split(/(?<=[。！])/)) {
              if (/^(有人说|据说|传说|有人以为|有的说|有人认为|从前|过去有人|古时候)/.test(sentence) || sentence.length < 13 || sentence.length > 175 || prohibited.test(sentence) || /[？]|剂量|治疗|注射|日食|可用药|服用/.test(sentence))
                continue;
              const m = important.filter((w) => sentence.includes(w)).length, t = words.filter((w) => sentence.includes(w)).length;
              const importance = rank2.find((x) => x.item === item)?.weight || 0;
              if (!goal && anchor && !sentence.includes(subject) && !item.title.includes(subject)) continue;
              if (!goal && anchor && !important.some((w) => w.includes(subject)) && important.length && !important.some((w) => !w.includes(subject) && sentence.includes(w)) && !words.some((w) => w !== subject && sentence.includes(w)))
                continue;
              if (!hits.some((h) => h.r === item && h.pos === pos && h.why === "\u8BED\u4E49\u76F8\u5173") && (!m && !t && item.id !== goal || !importance && !t && m < 2 && !related && askGrams.size > 1))
                continue;
              candidates.push({
                item,
                pos,
                sentence,
                score: importance * 2 + Number(doc.evidence.includes(sentence)) * 2 + Number(subject.length >= 2 && sentence.includes(subject)) * 7 + Number(/压[力强]|溶解|溶在|开塞/.test(sentence) && goal === "6-25") * 6 + 2 * m + t * 3 + (item === r && related ? 4 : 0) + Number(/所以|因为|由于|能够|原因|因此/.test(sentence))
              });
            }
          }
        }
        const seen = /* @__PURE__ */ new Set();
        const best = Math.max(...candidates.map((c) => c.score));
        for (const c of candidates.sort((a, b) => b.score - a.score)) {
          if (seen.has(c.item.idx) || c.score < best * 0.68) continue;
          if (!seen.size && goal === "6-38") ans += card("89");
          seen.add(c.item.idx);
          ans += "<h3>" + (seen.size === 1 ? "\u539F\u4E66\u7EBF\u7D22" : "\u6362\u4E00\u7BC7\u770B") + "</h3><p>" + esc(c.sentence) + "</p>" + link(c.item, "\u5B9A\u4F4D\u5230\u539F\u6587", c.pos);
          if (seen.size === 2) break;
        }
        const direct = pool.find((it) => it.id === goal || compact(it.title) === compact(q)) || pool.find((it) => seen.has(it.idx));
        if (direct && direct.cards.some((id) => id.startsWith("u")))
          ans = direct.cards.filter((id) => id.startsWith("u")).map(card).join("") + ans;
        if (goal === "12-3") ans = card("61") + ans;
        const ref = [...new Set(pool.slice(0, 3).flatMap((x) => x.cards))].find(
          (id) => (seen.size || goal || termsQ.some((w) => w.length >= 3)) && cards[id] && words.some((w) => cards[id][1].includes(w))
        );
        if (ref && !ref.startsWith("u") && goal !== "6-38" && goal !== "12-3") ans = card(ref) + ans;
        if (!ans) ans = "<p>\u6CA1\u6709\u627E\u5230\u8DB3\u591F\u8D34\u8FD1\u7684\u539F\u6587\u3002\u53EF\u4EE5\u8BD5\u8BD5\u6362\u4E2A\u5173\u952E\u8BCD\uFF0C\u6216\u5F00\u542F\u8BED\u4E49\u68C0\u7D22\u3002</p>";
      }
      const html = '<div class="chat"><strong>' + esc(q) + "</strong>" + ans + "</div>";
      history2.push({ subject: related ? last : q, html });
      if (form.isConnected) {
        $3("chat").insertAdjacentHTML("beforeend", html);
        form.elements[0].value = "";
        form.scrollIntoView({ block: "end" });
      }
      if (generate && form.isConnected && !r.risk && !r.limited && !prohibited.test(q + fragment) && !/[<>]|医嘱|诊断|药方|救治|急救|中毒|诊疗|配制|培养|致病/.test(q + fragment) && !ans.includes("\u4E0D\u63D0\u4F9B\u64CD\u4F5C") && !ans.includes("\u6CA1\u6709\u627E\u5230\u8DB3\u591F") && !ans.includes("\u8BCA\u65AD\u548C\u6CBB\u7597")) {
        const area = $3("chat").lastElementChild, src = [...area.querySelectorAll("p")].map((el) => el.textContent).join("\u3002");
        const tip = node("div", "\u672C\u673A AI \xB7 \u6B63\u5728\u52A0\u8F7D\u6A21\u578B\uFF0C\u9996\u6B21\u4F7F\u7528\u9700\u4E0B\u8F7D\u7EA6 1.1 GB");
        tip.className = "warm";
        area.insertBefore(tip, area.children[1]);
        const abort = new AbortController(), stop = $3("cancelAI");
        stop.hidden = false;
        stop.onclick = () => {
          abort.abort();
          tip.textContent = "\u5DF2\u505C\u6B62\u751F\u6210";
        };
        $3("popup").addEventListener("close", () => abort.abort(), { once: true });
        try {
          const ai = await import("./ai/answer.js");
          await ai.openModel(await modelSpec2(), {
            signal: abort.signal,
            onProgress: (n, total) => {
              if (!abort.signal.aborted) tip.textContent = "\u6B63\u5728\u6821\u9A8C\u6A21\u578B\u5B8C\u6574\u6027\u2026 " + Math.floor(n * 100 / total) + "%";
            }
          });
          if (abort.signal.aborted) return;
          tip.textContent = "\u6B63\u5728\u672C\u673A\u63A8\u7406\uFF0C\u53EF\u80FD\u9700\u8981\u51E0\u5206\u949F\u2026";
          const show = (s) => {
            if (!abort.signal.aborted) tip.textContent = "\u672C\u673A AI \u8BD5\u89E3 \xB7 \u8BF7\u6838\u5BF9\u539F\u6587\n" + s;
          };
          const answer = await ai.explain(
            (related ? last + " " : "") + q,
            fragment.slice(0, 290) + " " + src,
            abort.signal,
            show
          );
          if (!abort.signal.aborted) {
            show(answer);
            history2[history2.length - 1].html = area.outerHTML;
          }
        } catch (e) {
          if (!abort.signal.aborted) {
            tip.textContent = "\u672C\u673A AI \u4E0D\u53EF\u7528\uFF1A" + (e && e.message ? e.message : e);
            console.error(e);
          }
        } finally {
          stop.hidden = true;
        }
      }
    } finally {
      form.elements[1].disabled = false;
      form.elements[1].textContent = "\u63D0\u95EE";
    }
  };
}
function mapView(w = "") {
  const cat = w.startsWith("cat-") ? w.slice(4) : null, term = terms[w];
  const selected = cat ? book.filter((x) => x.volume === cat) : term ? term[2].map((i) => book[i]) : [];
  modal(
    "\u77E5\u8BC6\u5730\u56FE",
    flex(
      btn("dictionary", "\u641C\u7D22\u6982\u5FF5") + btn("graph", "\u672C\u7BC7") + btn("graph", "\u5168\u4E66", "all") + btn("bridge", "\u8DEF\u5F84") + '<button id="zin">\uFF0B</button><button id="zout">\uFF0D</button>'
    ) + graph(w, book, terms, cur) + hint("\u62D6\u52A8\u7A7A\u767D\u5904\u5E73\u79FB\u3002\u7EFF\u8272\u4E2D\u5FC3\u662F\u5F53\u524D\u4E3B\u9898\uFF0C\u6D45\u8272\u8282\u70B9\u53EF\u7EE7\u7EED\u63A2\u7D22\uFF0C\u7C73\u9EC4\u8272\u8282\u70B9\u76F4\u8FBE\u6587\u7AE0\u3002") + (term ? "<h3>" + esc(w) + "</h3><p>" + esc(term[0] || "\u539F\u6587\u672F\u8BED \xB7 \u51FA\u73B0\u4E8E " + term[2].length + " \u7BC7") + (term[0] ? sourceBadge(w) : "") + "</p>" + btn("term", "\u6982\u5FF5\u8BE6\u60C5", w) : "") + (selected.length ? "<h3>\u5173\u8054\u7BC7\u76EE \xB7 " + selected.length + "</h3>" + selected.map((r) => link(r)).join("") : chips(cur.tags))
  );
  pan($3("map"));
}
function termView(w) {
  const [def, id, refs, syn] = terms[w];
  const type = termSourceType(w);
  const info = type === "wikipedia" && id ? external(wikiEntryUrl(id), "\u4E2D\u6587\u7EF4\u57FA\u767E\u79D1 \xB7 \u6E90\u6761\u76EE") + " \xB7 " + external(wikiHistoryUrl(id), "\u8D21\u732E\u5386\u53F2") + "<small>\u30002023-11 \u5FEB\u7167\uFF0C\u8282\u9009\u3001\u7B80\u5316\u4E0E\u7E41\u4F53\u8F6C\u7B80\u4F53\u3000" + external(wikiLicenseUrl(), "CC BY-SA 4.0") + "</small>" : type === "editorial" ? "\u672C\u4E66\u7F16\u8F91\u91CA\u4E49\uFF08\u9879\u76EE\u6574\u7406\uFF09\u3000\u6309 " + external(editorialLicenseUrl(), "MIT") + " \u63D0\u4F9B\uFF0C\u4E0D\u9002\u7528 CC BY-SA 4.0" : "\u539F\u6587\u672F\u8BED\uFF1A\u4EC5\u6807\u6CE8\u5B83\u5728\u6B63\u6587\u4E2D\u51FA\u73B0\u7684\u4F4D\u7F6E\uFF0C\u4E0D\u53E6\u5199\u91CA\u4E49\u3002";
  modal(
    "\u79D1\u5B66\u8BCD\u5178",
    '<div class="hero"><h1>' + esc(w) + "</h1><p>" + esc(pinyin(w).join(" ")) + "</p><p>" + esc(def ? def.replace(/。?$/, "\u3002") : "\u51FA\u73B0\u4E8E " + refs.length + " \u7BC7\u6B63\u6587") + "</p></div>" + hint(syn.length ? "\u76F8\u5173\u8868\u8FF0\uFF1A" + syn.join(" \xB7 ") : "") + '<div class="hint">' + info + "</div>" + flex(
      btn("concept", state.concepts[w] ? "\u53D6\u6D88\u6536\u85CF\u6982\u5FF5" : "\u6536\u85CF\u6982\u5FF5", w) + btn("graph", "\u67E5\u770B\u6982\u5FF5\u5730\u56FE", w) + btn("dictionary", "\u67E5\u522B\u7684\u8BCD") + btn("findword", "\u641C\u5168\u6587", w)
    ) + "<h3>\u51FA\u73B0\u4E8E " + refs.length + " \u7BC7</h3>" + refs.map((i) => link(book[i])).join("")
  );
}
function wordView(val) {
  const [w, s] = val.split("|");
  const rel = Object.keys(terms).filter((t) => t.includes(w) && t.length > 1).sort((a, b) => terms[b][2].length - terms[a][2].length).slice(0, 7);
  modal(
    "\u8BC6\u5B57\u5361",
    '<div class="bigword">' + esc(w) + '</div><p style="text-align:center;font-size:23px">' + esc(s) + '</p><div class="flex" style="justify-content:center">' + btn("newword", state.words[w] ? "\u79FB\u51FA\u751F\u5B57\u672C" : "\u52A0\u5165\u751F\u5B57\u672C", val, "main") + btn("learn", state.learned[w] ? "\u9700\u8981\u590D\u4E60" : "\u6211\u8BA4\u8BC6\u4E86", val) + "</div><h3>\u7EC4\u8BCD\u4E0E\u6982\u5FF5</h3>" + chips(rel) + (rel.length ? '<div class="panel">' + esc(terms[rel[0]][0]) + "\u3002" + sourceNote(rel[0]) + "</div>" : "") + btn("findword", "\u67E5\u627E\u8FD9\u4E2A\u5B57", w)
  );
}
function labView(n) {
  if (n === "") {
    modal(
      "\u5B9E\u9A8C\u5BA4",
      '<div class="hero"><h1>\u5148\u731C\u4E00\u731C\uFF0C\u518D\u52A8\u624B\u9A8C\u8BC1</h1><p>\u79FB\u52A8\u6ED1\u5757\uFF0C\u89C2\u5BDF\u4E00\u4E2A\u6761\u4EF6\u6539\u53D8\u4F1A\u5E26\u6765\u4EC0\u4E48\u7ED3\u679C\u3002</p></div><div class="tiles">' + labs.map(
        (name, i) => '<button class="tile" data-act="lab" data-val="' + i + '"><em>' + String(i + 1).padStart(2, "0") + "</em><b>" + esc(name) + "</b><small>" + book.filter((r) => r.labs.includes(i)).length + " \u7BC7\u5173\u8054\u9605\u8BFB\u3000\u2192</small></button>"
      ).join("") + "</div>"
    );
    return;
  }
  modal(
    "\u5B9E\u9A8C\u5BA4 \xB7 " + labs[+n],
    '<div id="experiment"></div><h3>\u56DE\u5230\u4E66\u91CC</h3>' + book.filter((x) => x.labs.includes(+n)).map((x) => link(x)).join("")
  );
  experiment($3("experiment"), +n);
}
function home() {
  document.title = "\u9996\u9875 \xB7 \u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48";
  const recent = Object.keys(state.history).filter((id) => byId.has(id)).sort((a, b) => state.history[b] - state.history[a]).slice(0, 4);
  $3("page").innerHTML = '<div class="hero"><small>\u4E00\u4E5D\u516B\u3007\u3000\uFF0F\u3000' + (books.length === 24 ? "\u6B63\u7F16\u5341\u56DB\u518C \xB7 \u7EED\u7F16\u5341\u518C" : "\u5171 " + books.length + " \u518C") + "</small><h1>\u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48</h1><p>" + book.length.toLocaleString() + " \u7BC7\u3000\xB7\u3000" + coverage.terms.toLocaleString() + " \u4E2A\u6982\u5FF5\u3000\xB7\u3000" + labs.length + " \u4E2A\u5B9E\u9A8C</p>" + btn("go", recent.length ? "\u7EE7\u7EED\u9605\u8BFB \xB7 " + esc(title(cur)) : "\u5F00\u59CB\u9605\u8BFB", cur.id, "main") + "</div>" + (recent.length > 1 ? "<h3>\u6700\u8FD1\u8BFB\u8FC7</h3>" + recent.filter((id) => id !== cur.id).map((id) => link(byId.get(id))).join("") : "") + '<h2>\u5206\u518C\u76EE\u5F55</h2><div class="tiles volumes">' + books.map(
    ([name, n, off, l], i) => '<button class="tile" data-act="volume" data-val="' + i + '"><img loading="lazy" width="45" height="64" src="' + i + '/-1-1.jpg" alt=""><b>' + fmt(i) + "</b><small>" + l + " \u7BC7</small></button>"
  ).join("") + "</div>";
}
function alignedRange(text, note) {
  if (!note.range) return null;
  const { start, end } = note.range;
  if (text.slice(start, end) === note.quote) return note.range;
  const at = text.indexOf(note.quote);
  return at >= 0 && at === text.lastIndexOf(note.quote) ? { start: at, end: at + note.quote.length } : null;
}
function notesAt(i) {
  const base = noteId(i);
  return Object.entries(state.memos).filter(([key2]) => key2 === base || key2.startsWith(base + "/"));
}
function memoRow([key2, m]) {
  const [id, ed, n] = key2.split("/"), r = byId.get(id);
  return '<a class="link" data-act="memoGoto" data-val="' + esc(key2) + '"><span><b>' + esc(r ? title(r) : "\u5DF2\u79FB\u9664\u7684\u7BC7\u76EE") + "</b><small>" + (ed === "2" ? "\u7B2C " + (memoParagraph(id, n) + 1) + " \u6BB5 \xB7 " : "") + esc(clip2(m.quote)) + "</small>" + esc(m.text) + "</span></a>";
}
function operations(i, range = null, key2 = "") {
  i = +i;
  const draftKey = key2 || noteId(i) + (range ? "/range-" + range.start + "-" + range.end : "/new");
  const draft = state.drafts[draftKey], existing = state.memos[key2];
  const selected = range || existing?.range || draft?.range || null;
  const quote = existing?.quote ?? draft?.quote ?? (selected ? paraTexts[i].slice(selected.start, selected.end) : paraTexts[i]);
  const notes = notesAt(i);
  const others = !key2 && notes.length ? "<h3>\u672C\u6BB5\u5DF2\u6709\u8BB0\u5F55</h3>" + notes.map(([k, m]) => btn("editNote", clip2(m.text || m.quote, 48), k, "tile")).join("") : "";
  modal(
    "\u7B2C " + (i + 1) + " \u6BB5",
    (selected && !alignedRange(paraTexts[i], { range: selected, quote }) ? hint("\u6B64\u6BB5\u5DF2\u6709\u6821\u8BA2\uFF0C\u539F\u5212\u7EBF\u4E0D\u80FD\u552F\u4E00\u5B9A\u4F4D\u3002\u4EE5\u4E0B\u4FDD\u7559\u539F\u6458\u5F55\u3002") : "") + '<div class="panel">' + esc(quote) + '</div><textarea id="memo" placeholder="\u8BB0\u4E0B\u4F60\u7684\u60F3\u6CD5\uFF0C\u8349\u7A3F\u81EA\u52A8\u4FDD\u5B58\u5728\u672C\u673A">' + esc(draft?.text ?? existing?.text ?? "") + "</textarea>" + flex(
      btn("note", key2 ? "\u4FDD\u5B58\u4FEE\u6539" : selected ? "\u5212\u7EBF\u5E76\u4FDD\u5B58" : "\u4FDD\u5B58\u6BB5\u843D\u7B14\u8BB0", i, "main") + (key2 ? btn("forget", "\u5220\u9664\u8FD9\u6761\u8BB0\u5F55", i) : "") + btn("discard", "\u653E\u5F03\u8349\u7A3F")
    ) + flex(
      btn("explain", "\u8FFD\u95EE", i) + btn("sourcePage", cur.excerpt ? "\u770B\u539F\u9875\u5C40\u90E8" : "\u770B\u539F\u4E66\u9875", i) + btn("dictionary", "\u67E5\u6982\u5FF5") + btn("feedback", "\u8BB0\u5F55\u52D8\u8BEF", i)
    ) + others
  );
  editing = { i, key: key2, draftKey, range: selected, quote };
  $3("memo").oninput = () => {
    state.drafts[draftKey] = { text: $3("memo").value, range: selected, quote };
    save();
  };
}
function saveNote(action) {
  const { i, key: key2, draftKey, range, quote } = editing;
  if (action === "forget") {
    if (!confirm("\u5220\u9664\u8FD9\u6761\u8BB0\u5F55\uFF1F\u672C\u6BB5\u7684\u5176\u4ED6\u7B14\u8BB0\u4F1A\u4FDD\u7559\u3002")) return;
    delete state.memos[key2];
  } else if (action === "note") {
    const text = $3("memo").value.trim();
    if (!text && !range) {
      toast("\u8BF7\u586B\u5199\u7B14\u8BB0\u5185\u5BB9");
      return;
    }
    state.memos[key2 || (i === void 0 ? cur.id + "/article" : noteId(i)) + "/" + uid()] = {
      text,
      range,
      quote
    };
  }
  delete state.drafts[draftKey];
  save();
  close();
  modeChanged();
}
function correction(i) {
  const paragraph = i !== "" ? +i : null;
  const key2 = cur.id + "/errata/" + (paragraph ?? "article");
  const quote = paragraph === null ? cur.title : corpus(entry)[paragraph];
  modal(
    "\u8BB0\u5F55\u52D8\u8BEF",
    hint(quote) + '<textarea id="correction" placeholder="\u8BB0\u5F55\u7591\u95EE\u6216\u5EFA\u8BAE\uFF0C\u8349\u7A3F\u81EA\u52A8\u4FDD\u5B58">' + esc(state.drafts[key2]?.text ?? "") + "</textarea>" + flex(btn("saveCorrection", "\u4FDD\u5B58\u52D8\u8BEF", "", "main") + btn("discardCorrection", "\u653E\u5F03\u8349\u7A3F"))
  );
  editing = { key: key2, paragraph, quote };
  $3("correction").oninput = () => {
    state.drafts[key2] = { text: $3("correction").value, quote };
    save();
  };
}
function settings() {
  const check = (k, s) => '<label><input type="checkbox" data-setting="' + k + '" ' + (pref[k] ? "checked" : "") + ">" + s + "</label>";
  const sel = (id, title2, items, value) => "<label>" + title2 + ' <select id="' + id + '">' + items.map((s, i) => option(s, i, i === value)).join("") + "</select></label>";
  const page = view === "front" || pref.layout === "page" && isArticle();
  modal(
    "\u9605\u8BFB\u8BBE\u7F6E",
    '<div class="row"><b id="sizeLabel">' + (page ? "\u539F\u9875\u7F29\u653E " + zoom + "%" : "\u5B57\u53F7 " + pref.size) + "</b>" + flex(btn("font", "\u51CF\u5C0F", "-1") + btn("font", "\u589E\u5927", "1")) + '</div><div class="sliders"><label>\u884C\u8DDD<input id="space" type="range" min="1.45" max="2.6" step=".05" value="' + pref.line + '"></label></div>' + flex(check("night", "\u591C\u8BFB\u914D\u8272") + check("classic", "\u6977\u4F53\u6B63\u6587")) + "<h3>\u6587\u5B57\u4E0E\u6CE8\u8BB0</h3>" + flex(
      sel("rubyMode", "\u62FC\u97F3", ["\u5173\u95ED", "\u5168\u6CE8\u97F3", "\u751F\u5B57\u6CE8\u97F3", "\u70B9\u5B57\u67E5\u97F3"], pref.pinyin) + sel("layer", "\u6CE8\u8BB0", ["\u9690\u85CF\u6CE8\u8BB0", "\u6309\u9700\u5C55\u5F00", "\u5168\u90E8\u5C55\u5F00"], pref.notes)
    ) + hint(page ? "\u62FC\u97F3\u3001\u884C\u8DDD\u548C\u5B57\u4F53\u5728\u6587\u5B57\u6216\u5BF9\u7167\u6A21\u5F0F\u4E2D\u751F\u6548\u3002" : "\u9690\u85CF\u6CE8\u8BB0\u4E0D\u4F1A\u5173\u95ED\u62FC\u97F3\u3002") + '<div class="checks">' + [
      ["guide", "\u7BC7\u9996\u6982\u5FF5"],
      ["terms", "\u6B63\u6587\u6982\u5FF5\u91CA\u4E49"],
      ["science", "\u73B0\u4EE3\u8865\u5145"],
      ["correction", "\u89C2\u70B9\u4FEE\u6B63"],
      ["history", "\u5E74\u4EE3\u63D0\u793A"],
      ["related", "\u76F8\u5173\u95EE\u9898"],
      ["printNotes", "\u6253\u5370\u5305\u542B\u6CE8\u8BB0"]
    ].map((v) => check(...v)).join("") + "</div>" + hint("\u5B89\u5168\u63D0\u793A\u59CB\u7EC8\u663E\u793A\u3002") + btn("print", "\u6253\u5370\u5F53\u524D\u9875")
  );
  $3("content").onchange = (ev) => {
    const el = ev.target;
    if (el.dataset.setting) pref[el.dataset.setting] = el.checked;
    if (el.id === "rubyMode") pref.pinyin = +el.value;
    if (el.id === "layer") pref.notes = +el.value;
    if (el.id === "space") pref.line = +el.value;
    modeChanged();
  };
}
function savedRow([key2, m], draft) {
  const id = key2.split("/")[0];
  return '<div class="row">' + btn(
    draft ? "restoreDraft" : "errataGoto",
    esc(byId.get(id) ? title(byId.get(id)) : "\u5DF2\u79FB\u9664\u7684\u7BC7\u76EE") + " \xB7 " + esc(clip2(m.text || m.quote)),
    key2,
    "tile"
  ) + (draft ? "" : btn("removeCorrection", "\u5220\u9664", key2)) + "</div>";
}
function shelf() {
  const ids = (s) => Object.keys(s).filter((k) => byId.has(k)).sort((a, b) => s[b] - s[a]);
  const collection = (title2, items) => "<details><summary>" + title2 + " \xB7 " + items.length + "</summary>" + (items.join("") || hint("\u8FD8\u6CA1\u6709\u8BB0\u5F55")) + "</details>";
  modal(
    "\u6211\u7684\u4E66\u623F",
    "<h3>\u7EE7\u7EED\u9605\u8BFB</h3>" + (lastValid() ? link(lastValid(), "\u56DE\u5230\u4E0A\u6B21\u9605\u8BFB\u4F4D\u7F6E") : hint("\u5F53\u524D\u5185\u5BB9\u5305\u4E3A\u7A7A")) + (state.last && !byId.has(state.last) && lastValid() ? hint("\u4E0A\u6B21\u9605\u8BFB\u7684\u7BC7\u76EE\u5DF2\u4E0D\u5728\u5F53\u524D\u5185\u5BB9\u5305\uFF0C\u65E7\u7B14\u8BB0\u4E0E\u8BB0\u5F55\u4ECD\u4FDD\u7559\u5728\u672C\u673A\u3002") : "") + '<input class="grow" id="filterMemo" placeholder="\u7B5B\u9009\u7B14\u8BB0\u3001\u6536\u85CF\u548C\u9605\u8BFB\u8BB0\u5F55" type="search">' + collection(
      "\u6536\u85CF\u5939",
      ids(state.favs).map((id) => link(byId.get(id)))
    ) + collection("\u5212\u7EBF\u4E0E\u7B14\u8BB0", Object.entries(state.memos).map(memoRow)) + collection(
      "\u52D8\u8BEF\u8BB0\u5F55",
      Object.entries(state.errata).map((x) => savedRow(x, false))
    ) + collection(
      "\u672A\u63D0\u4EA4\u8349\u7A3F",
      Object.entries(state.drafts).map((x) => savedRow(x, true))
    ) + collection("\u751F\u5B57\u4E0E\u6982\u5FF5", [
      ...Object.entries(state.words).map(([w, s]) => btn("word", esc(w + " " + s), w + "|" + s)),
      ...Object.keys(state.concepts).map(badge)
    ]) + collection(
      "\u9605\u8BFB\u8DB3\u8FF9",
      ids(state.history).map((id) => link(byId.get(id), new Date(state.history[id]).toLocaleDateString()))
    ) + "<h3>\u6587\u4EF6\u4E0E\u5907\u4EFD</h3>" + flex(
      btn("offline", "\u79BB\u7EBF\u7BA1\u7406") + btn("ebooks", "\u7535\u5B50\u4E66\u4E0B\u8F7D") + btn("sync", "\u6570\u636E\u5907\u4EFD") + btn("exportNotes", "\u5BFC\u51FA\u7B14\u8BB0") + btn("privacy", "\u6570\u636E\u4E0E\u9690\u79C1")
    )
  );
  $3("filterMemo").oninput = (ev) => {
    const q = compact(ev.target.value);
    for (const section of $3("content").querySelectorAll("details")) {
      section.open = !!q;
      for (const item of section.querySelectorAll(".link,.row,details > button"))
        item.hidden = !compact(item.textContent).includes(q);
    }
  };
}
function ebooks() {
  modal(
    "\u7535\u5B50\u4E66\u4E0B\u8F7D",
    hint("PDF \u4FDD\u7559\u5E95\u672C\u9875\u5E8F\uFF0CEPUB \u53EF\u8C03\u6574\u5B57\u53F7\u3002\u7269\u7406\u548C\u5316\u5B66\u56DB\u518C\u542B\u8282\u9009\u3002") + books.map(
      ([s], i) => '<div class="row"><b>' + fmt(i) + "</b>" + flex(
        '<a download href="books/' + s + '.pdf" class="btn">PDF</a><a download href="books/' + i + '.epub" class="btn">EPUB</a>'
      ) + "</div>"
    ).join("")
  );
}
function uid() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
}
function articleNote(key2 = "") {
  const draftKey = key2 || cur.id + "/article/new";
  modal(
    "\u6574\u7BC7\u7B14\u8BB0",
    hint(cur.title) + '<textarea id="memo" placeholder="\u8BB0\u4E0B\u8FD9\u7BC7\u6587\u7AE0\u7684\u60F3\u6CD5">' + esc(state.drafts[draftKey]?.text ?? state.memos[key2]?.text ?? "") + "</textarea>" + flex(
      btn("note", "\u4FDD\u5B58\u7B14\u8BB0", "", "main") + (key2 ? btn("forget", "\u5220\u9664\u7B14\u8BB0") : "") + btn("discard", "\u653E\u5F03\u8349\u7A3F")
    )
  );
  editing = { key: key2, draftKey, range: null, quote: cur.title };
  $3("memo").oninput = () => {
    state.drafts[draftKey] = { text: $3("memo").value, quote: cur.title };
    save();
  };
}
function about() {
  const srcCounts = { wikipedia: 0, editorial: 0, occurrence: 0 };
  for (const w of Object.keys(terms)) {
    const type = termSourceType(w);
    srcCounts[type] = (srcCounts[type] || 0) + 1;
  }
  const wikiDataset = termSnapshot.dataset || "\u4E2D\u6587\u7EF4\u57FA\u767E\u79D1 2023-11 \u5FEB\u7167";
  const wikiDatasetUrl = termSnapshot.dataset_url || "https://huggingface.co/datasets/wikimedia/wikipedia";
  modal(
    "\u7248\u672C\u4E0E\u6838\u67E5\u8BF4\u660E \xB7 V9",
    '<div class="hero"><h1>\u4E00\u4E5D\u516B\u3007 \xB7 \u9605\u8BFB\u5BA4</h1><p>\u5C11\u5E74\u513F\u7AE5\u51FA\u7248\u793E\u300A\u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48\u300B\u6B63\u7F16\u5341\u56DB\u518C \xB7 1992 \u5E74\u7EED\u7F16\u5341\u518C</p></div><p>\u5E95\u672C\u4E3A ' + external("https://github.com/woodywang/whybook-pdf", "woodywang/whybook-pdf \u626B\u63CF\u91CD\u6392\u672C") + "\uFF08\u672C\u4ED3\u5E93 PDF \u5B9E\u9645\u53D6\u81EA\u5176\u5206\u652F " + external("https://github.com/BokiYBB/whybook-pdf", "BokiYBB/whybook-pdf") + " \u63D0\u4EA4 b3f1389\uFF0C\u4E0E\u4E0A\u6E38\u4E00\u81F4\uFF09\u5168\u5957 " + books.length + " \u518C PDF\uFF0C\u5171 " + books.length + " \u518C\u3001" + book.length + " \u7BC7\u5168\u6587\uFF1B\u672C\u5730 PDF \u4E0E\u4E0A\u8FF0\u63D0\u4EA4\u9010\u5B57\u8282\u6821\u9A8C\u4E00\u81F4\u3002\u91CD\u6392\u672C\u7ECF\u91CD\u65B0\u6392\u7248\u548C\u63D2\u56FE\u91CD\u7ED8\uFF0C\u90E8\u5206\u7F3A\u5C11\u7248\u6743\u9875\uFF0C\u65E0\u6CD5\u9010\u518C\u786E\u5B9A\u5370\u6B21\u3002\u4E66\u9875\u6307\u91CD\u6392\u540E\u7684 PDF \u9875\u7801\uFF1B\u6B63\u6587\u3001\u63D2\u56FE\u4E0E\u4E66\u9875\u5747\u76F4\u63A5\u53D6\u81EA PDF\uFF0C\u5386\u53F2\u8868\u8FF0\u4FDD\u7559\u539F\u8C8C\u3002\u539F\u4E66\u6587\u5B57\u4E0E\u63D2\u56FE\u7248\u6743\u5F52\u539F\u6743\u5229\u4EBA\uFF1B\u672C\u9879\u76EE\u672A\u89C1\u516C\u5F00\u518D\u5206\u53D1\u6388\u6743\u6587\u4EF6\uFF0C\u516C\u5F00\u7531\u53D1\u5E03\u8005\u51B3\u5B9A\u5E76\u81EA\u62C5\u98CE\u9669\u3002</p><h3>\u672C\u6B21\u6784\u5EFA</h3><p>" + book.length + " \u7BC7\u5168\u6587\uFF0C" + coverage.authors + " \u7BC7\u8BC6\u522B\u5230\u7F72\u540D\uFF0C" + coverage.plates + " \u5E45\u539F\u6587\u63D2\u56FE\uFF0C" + coverage.links + " \u6761\u63A8\u8350\uFF0C" + coverage.terms.toLocaleString() + " \u4E2A\u6982\u5FF5\u3002" + coverage.compare + " \u7BC7\u5E26\u6765\u6E90\u4E3B\u9898\u5BF9\u7167\uFF0C\u53E6\u6709 " + coverage.progress + " \u7BC7\u6309\u5173\u952E\u8BCD\u5339\u914D\u7814\u7A76\u8FDB\u5C55\u3002\u516C\u5F0F\u3001\u8868\u683C\u3001\u751F\u50FB\u7B26\u53F7\u8BF7\u6838\u5BF9\u4E66\u9875\u3002</p><p>\u300C\u73B0\u4EE3\u89E3\u8BFB\u300D\u300C\u73B0\u4EE3\u8D44\u6599\u300D\u300C\u6982\u5FF5\u91CA\u4E49\u300D\u300C\u5BF9\u8BFB\u539F\u53E5\u300D\u7B49\u4E3A\u539F\u6709\u9644\u52A0\u8D44\u6599\uFF1A\u7814\u7A76\u8FDB\u5C55\u4E0E\u8D44\u6599\u5361\u94FE\u63A5\u5230\u76F8\u5E94\u673A\u6784\u3002\u6982\u5FF5\u91CA\u4E49\u4E2D " + srcCounts.wikipedia.toLocaleString() + " \u6761\u8282\u9009\u81EA" + external(wikiDatasetUrl, wikiDataset) + "\uFF0C\u7ECF\u8282\u9009\u3001\u7B80\u5316\u4E0E\u7E41\u4F53\u8F6C\u7B80\u4F53\uFF0C\u6309 " + external(wikiLicenseUrl(), "CC BY-SA 4.0") + " \u63D0\u4F9B\uFF0C\u53EF\u67E5\u770B\u6E90\u6761\u76EE\u4E0E\u8D21\u732E\u5386\u53F2\uFF1B\u53E6\u6709 " + srcCounts.editorial + " \u6761\u4E3A\u672C\u4E66\u7F16\u8F91\u91CA\u4E49\uFF08\u9879\u76EE\u6574\u7406\uFF09\uFF0C\u6309 " + external(editorialLicenseUrl(), "MIT") + " \u63D0\u4F9B\uFF0C\u4E0D\u9002\u7528 CC BY-SA 4.0\uFF1B\u5176\u4F59 " + srcCounts.occurrence.toLocaleString() + " \u4E2A\u672F\u8BED\u53EA\u6807\u6CE8\u51FA\u73B0\u4F4D\u7F6E\uFF0C\u4E0D\u53E6\u5199\u91CA\u4E49\u3002\u5BF9\u8BFB\u8D44\u6599\u540C\u6837\u8282\u9009\u81EA\u7EF4\u57FA\u5FEB\u7167\uFF0C\u7ECF\u8282\u9009\u4E0E\u7E41\u7B80\u8F6C\u6362\uFF0C\u6309 CC BY-SA 4.0 \u63D0\u4F9B\u3002\u8865\u5145\u8D44\u6599\u53EA\u89E3\u91CA\u76F8\u5E94\u4E3B\u9898\uFF0C\u672A\u9010\u7BC7\u4E13\u4E1A\u5BA1\u6821\uFF0C\u4E0D\u80FD\u66FF\u4EE3\u73B0\u884C\u4E13\u4E1A\u6307\u5F15\u3002</p><h3>\u8D44\u6599\u6765\u6E90</h3><p>\u6B63\u6587\u4E0E\u56FE\u50CF\u6765\u81EA\u968F\u9879\u76EE\u4FDD\u5B58\u7684 24 \u518C\u5E95\u672C PDF\u3002\u5B57\u4F53 " + external("OFL.txt", "\u971E\u9E5C\u6587\u6977") + "\uFF0C\u62FC\u97F3 " + external("pinyin-license.txt", "pinyin-pro") + "\u3002\u8BED\u4E49\u68C0\u7D22\u91C7\u7528 BGE-small-zh-v1.5\u3002" + external("credits.txt", "\u8F6F\u4EF6\u3001\u6A21\u578B\u4E0E\u8D44\u6599\u6765\u6E90") + "</p><h3>\u6570\u636E\u4E0E\u9690\u79C1</h3><p>\u4E66\u623F\u8BB0\u5F55\uFF08\u7B14\u8BB0\u3001\u8349\u7A3F\u3001\u52D8\u8BEF\u3001\u51B2\u7A81\u526F\u672C\u3001\u8BBE\u7F6E\u548C\u9605\u8BFB\u8BB0\u5F55\uFF09\u4E0E\u6062\u590D\u524D\u5FEB\u7167\u4EE5<b>\u660E\u6587</b>\u4FDD\u5B58\u5728\u672C\u6D4F\u89C8\u5668\u672C\u673A\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u4E0A\u4F20\uFF1B\u5171\u4EAB\u8BBE\u5907\u6216\u540C\u4E00\u7F51\u7AD9\u6E90\u4E0B\u7684\u5176\u4ED6\u9875\u9762\u53EF\u4EE5\u8BFB\u53D6\uFF0C\u9000\u51FA\u767B\u5F55\u4E0D\u4F1A\u6E05\u9664\u3002\u53EF\u5728\u300C\u6211\u7684\u4E66\u623F \u2192 \u6570\u636E\u4E0E\u9690\u79C1\u300D\u67E5\u770B\u3001\u5BFC\u51FA\u6216\u5355\u72EC\u6E05\u9664\u3002</p>"
  );
}
async function act(name, val = "", el = null) {
  if (!book.length && !["about", "settings", "font", "home", "toc", "close", "dialogback"].includes(name)) {
    toast("\u5F53\u524D\u5185\u5BB9\u5305\u4E3A\u7A7A\uFF0C\u8BF7\u5148\u5BFC\u5165\u5185\u5BB9\u5305\u3002");
    return;
  }
  switch (name) {
    case "toc":
      toggleMenu();
      break;
    case "close":
      close();
      break;
    case "dialogback":
      panelBack();
      break;
    case "home":
      move(location.pathname + "#home");
      break;
    case "volume":
      chooseVolume(+val);
      break;
    case "next": {
      const r = book[cur.idx + Number(val)];
      if (r) jump(r.id);
      else toast(+val < 0 ? "\u5DF2\u5230\u5168\u4E66\u7B2C\u4E00\u7BC7" : "\u5DF2\u5230\u5168\u4E66\u6700\u540E\u4E00\u7BC7");
      break;
    }
    case "go":
      jump(val);
      break;
    case "random": {
      const choices = book.filter((x) => x !== cur && !x.limited && !x.risk);
      if (!choices.length) {
        toast("\u5F53\u524D\u5185\u5BB9\u5305\u6CA1\u6709\u66F4\u591A\u53EF\u8BFB\u7BC7\u76EE");
        break;
      }
      jump(choices[Math.floor(Math.random() * choices.length)].id);
      break;
    }
    case "font": {
      const page = view === "front" || pref.layout === "page" && isArticle();
      if (page) {
        zoom = Math.max(60, Math.min(215, zoom + 15 * Number(val)));
        pref.zoom = zoom;
      } else pref.size = Math.max(16, Math.min(38, pref.size + 2 * Number(val)));
      $3("sizeLabel").textContent = page ? "\u539F\u9875\u7F29\u653E " + zoom + "%" : "\u5B57\u53F7 " + pref.size;
      save();
      apply();
      break;
    }
    case "search":
      document.body.classList.remove("opened");
      search(el.closest("aside") ? $3("lookup").value : void 0);
      break;
    case "findword":
      if ($3("find")) {
        $3("find").elements[0].value = val;
        $3("find").requestSubmit();
      } else search(val, void 0, "articles");
      break;
    case "morehits":
      resultsPage();
      break;
    case "term":
      termView(val);
      break;
    case "word":
      wordView(val);
      break;
    case "learn":
    case "newword": {
      const [w, s] = val.split("|"), obj = name === "learn" ? state.learned : state.words;
      if (obj[w]) delete obj[w];
      else obj[w] = s;
      el.textContent = name === "learn" ? obj[w] ? "\u9700\u8981\u590D\u4E60" : "\u6211\u8BA4\u8BC6\u4E86" : obj[w] ? "\u79FB\u51FA\u751F\u5B57\u672C" : "\u52A0\u5165\u751F\u5B57\u672C";
      modeChanged();
      break;
    }
    case "operations":
      operations(val);
      break;
    case "highlight":
    case "quickNote":
    case "quickAsk":
    case "quickFind":
    case "copyText": {
      const { i, start, end } = selection;
      const text = paraTexts[i].slice(start, end);
      getSelection().removeAllRanges();
      $3("selectionMark").hidden = true;
      if (name === "copyText") {
        await navigator.clipboard.writeText(text);
        toast("\u5DF2\u590D\u5236");
        break;
      }
      if (name === "quickAsk") {
        ask(i, text);
        break;
      }
      if (name === "quickFind") {
        search(text, void 0, "terms");
        break;
      }
      if (name === "quickNote") {
        operations(i, { start, end });
        $3("memo").focus();
        break;
      }
      if (!notesAt(i).some(([, m]) => m.range?.start === start && m.range.end === end)) {
        state.memos[noteId(i) + "/" + uid()] = { text: "", quote: text, range: { start, end } };
        modeChanged();
      }
      toast("\u5DF2\u5212\u7EBF\uFF0C\u70B9\u51FB\u6BB5\u672B\u7684 \xB7\xB7\xB7 \u7BA1\u7406");
      break;
    }
    case "articleNote":
      articleNote();
      break;
    case "editNote": {
      const [id, ed, n] = val.split("/");
      if (ed === "article") articleNote(val);
      else operations(memoParagraph(id, n), null, val);
      break;
    }
    case "note":
    case "forget":
    case "discard":
      saveNote(name);
      break;
    case "memoGoto":
    case "errataGoto":
    case "restoreDraft": {
      const [id, ed, n] = val.split("/");
      const isMemo = name === "memoGoto", m = isMemo ? state.memos[val] : name === "restoreDraft" ? state.drafts[val] : state.errata[val];
      const pos = ed === "2" ? memoParagraph(id, n) : ed === "errata" && n !== "article" ? +n : "";
      await jump(id, pos);
      if (cur.id !== id || !isArticle()) break;
      if (ed === "errata") {
        if (name === "restoreDraft") correction(pos);
        else
          modal(
            "\u52D8\u8BEF\u8BB0\u5F55",
            hint(m.quote) + "<p>" + esc(m.text) + "</p>" + btn("removeCorrection", "\u5220\u9664\u8FD9\u6761\u52D8\u8BEF", val)
          );
      } else if (ed === "article") articleNote(val.endsWith("/new") ? "" : val);
      else if (ed === "2" && name === "restoreDraft")
        operations(pos, m.range, val.endsWith("/new") || val.includes("/range-") ? "" : val);
      else if (ed !== "2") modal("\u5386\u53F2\u6458\u5F55", hint(m.quote) + "<p>" + esc(m.text) + "</p>");
      break;
    }
    case "feedback":
      correction(val);
      break;
    case "saveCorrection":
    case "discardCorrection": {
      const text = $3("correction").value.trim();
      if (name === "saveCorrection") {
        if (!text) {
          toast("\u8BF7\u8F93\u5165\u52D8\u8BEF\u5185\u5BB9");
          break;
        }
        state.errata[editing.key + "/" + uid()] = { text, quote: editing.quote };
      }
      delete state.drafts[editing.key];
      save();
      close();
      modeChanged();
      break;
    }
    case "removeCorrection":
      if (confirm("\u5220\u9664\u8FD9\u6761\u52D8\u8BEF\uFF1F")) {
        delete state.errata[val];
        save();
        close();
        modeChanged();
      }
      break;
    case "ebooks":
      ebooks();
      break;
    case "concept":
      if (state.concepts[val]) delete state.concepts[val];
      else state.concepts[val] = Date.now();
      save();
      el.textContent = state.concepts[val] ? "\u53D6\u6D88\u6536\u85CF\u6982\u5FF5" : "\u6536\u85CF\u6982\u5FF5";
      break;
    case "settings":
      settings();
      break;
    case "exact":
      temporaryPage = false;
      pref.layout = "compare";
      modeChanged();
      break;
    case "dictionary":
      dictionary();
      break;
    case "bridge":
      bridge();
      break;
    case "inspect":
      $3("modern").open = true;
      $3("modern").scrollIntoView({ block: "start" });
      break;
    case "exportNotes":
      exportNotes();
      break;
    case "privacy":
      privacy();
      break;
    case "exportAll":
      exportPersonal();
      break;
    case "clearStudy":
      clearStudy();
      break;
    case "explain":
      ask(+val);
      break;
    case "sourcePage": {
      if (cur.excerpt) {
        modal("\u539F\u9875\u8282\u9009", '<div class="plate">' + clipImages(cur, +val) + "</div>");
        break;
      }
      const p = entry.blocks.filter((b) => b[0] === "p")[+val][1];
      await act(
        "image",
        cur.tail && p === cur.end ? "plates/" + cur.id + "-tail.jpg" : cur.v + "/" + cur.k + "-" + p + ".jpg"
      );
      break;
    }
    case "graph":
      mapView(val);
      break;
    case "labs":
      labView("");
      break;
    case "lab":
      labView(val);
      break;
    case "shelf":
      shelf();
      break;
    case "source":
      jump(cur.id, val);
      break;
    case "ask":
      ask();
      break;
    case "clearChat":
      historyReset();
      break;
    case "follow":
      $3("question").elements[0].value = val;
      $3("question").requestSubmit();
      break;
    case "fav":
      if (state.favs[cur.id]) delete state.favs[cur.id];
      else state.favs[cur.id] = Date.now();
      save();
      tools();
      toast(state.favs[cur.id] ? "\u5DF2\u6536\u85CF\u5230\u6211\u7684\u4E66\u623F" : "\u5DF2\u53D6\u6D88\u6536\u85CF");
      break;
    case "sync":
      save();
      settingsSync({
        modal,
        user,
        state,
        save,
        toast,
        esc,
        readSnapshot,
        ids: new Set(byId.keys()),
        restore: (obj) => {
          if (!ensureGuard()) return false;
          const next = validateState(obj, { ids: new Set(byId.keys()), allowToken: true });
          const previousRaw = localStorage.getItem(storageKey);
          const snapRaw = previousRaw || JSON.stringify(Object.assign(structuredClone(state), { [TOKEN_FIELD2]: guard }));
          next[TOKEN_FIELD2] = guard;
          const encoded = JSON.stringify(next);
          try {
            localStorage.setItem(storageKey, encoded);
          } catch (err) {
            throw storageFailure(err);
          }
          try {
            localStorage.setItem(snapshotKey, snapRaw);
          } catch (err) {
            try {
              if (previousRaw === null) localStorage.removeItem(storageKey);
              else localStorage.setItem(storageKey, previousRaw);
            } catch {
            }
            throw storageFailure(err, "\u672C\u673A\u5B58\u50A8\u7A7A\u95F4\u4E0D\u8DB3\uFF0C\u672A\u80FD\u4FDD\u5B58\u6062\u590D\u524D\u5FEB\u7167\uFF1B\u539F\u4E66\u623F\u4E0E\u5FEB\u7167\u4FDD\u6301\u4E0D\u53D8");
          }
          savedRecord = encoded;
          state = next;
          pref = { ...defaults, zoom: 100, ...next.settings };
          previousPref = { ...pref };
          temporaryPage = false;
          zoom = pref.zoom;
          ready = false;
          close(false);
          if (state.last) return jump(state.last);
          location.reload();
        }
      });
      break;
    case "offline":
      offline({ modal, books, cur, fmt, toast });
      break;
    case "about":
      about();
      break;
    case "image":
      modal(
        val.startsWith("clips/") ? "\u539F\u9875\u8282\u9009\u653E\u5927" : "\u4E66\u9875\u653E\u5927 \xB7 \u70B9\u51FB\u5207\u6362\u539F\u56FE",
        '<div class="picture"><img data-act="zoom" alt="\u4E66\u9875\u7EC6\u8282" src="' + esc(val) + '"></div>'
      );
      break;
    case "zoom":
      el.classList.toggle("expanded");
      break;
    case "print":
      close();
      document.querySelectorAll("#page img").forEach((img) => img.loading = "eager");
      await Promise.all([...document.querySelectorAll("#page img")].map((img) => img.decode()));
      await document.fonts.ready;
      window.print();
      break;
  }
}
async function init() {
  const loadedFiles = await Promise.all(
    ["clips", "book", "books", "terms", "cards", "coverage", "assets"].map((name) => get(name + ".json"))
  );
  clips = loadedFiles[0] || {};
  book = Array.isArray(loadedFiles[1]) ? loadedFiles[1] : [];
  books = Array.isArray(loadedFiles[2]) ? loadedFiles[2] : [];
  const termsDoc = loadedFiles[3] && typeof loadedFiles[3] === "object" ? loadedFiles[3] : {};
  if (termsDoc.schema === "why1980-terms-v2" && termsDoc.entries && typeof termsDoc.entries === "object") {
    terms = termsDoc.entries;
    termSources = termsDoc.source_types || {};
    termSnapshot = termsDoc.snapshot || {};
  } else {
    terms = termsDoc;
    termSources = {};
    termSnapshot = {};
  }
  cards = loadedFiles[4] || {};
  coverage = Object.assign(
    { terms: Object.keys(terms).length, compare: 0, progress: 0, authors: 0, plates: 0, links: 0, reviewed: "" },
    loadedFiles[5] || {}
  );
  assets = loadedFiles[6] && typeof loadedFiles[6] === "object" && !Array.isArray(loadedFiles[6]) ? loadedFiles[6] : {};
  aiReady = Array.isArray(assets.ai) && assets.ai.includes("ai/reader.gguf");
  book = book.filter((r) => r && r.id !== void 0);
  book.forEach((r, i) => {
    for (const key2 of ["tags", "cards", "related", "labs"])
      if (!Array.isArray(r[key2])) r[key2] = [];
    for (const key2 of ["excerpt", "topic", "progress", "review", "author"])
      if (typeof r[key2] !== "string") r[key2] = "";
    r.limited = !!r.limited;
    r.risk = !!r.risk;
    r.excerpt = "";
    r.idx = i;
    r.volume = books[r.v] && books[r.v][0] ? books[r.v][0].slice(0, 2) : "";
    byId.set(r.id, r);
  });
  $3("volume").innerHTML = books.map(([name, n, off, total], i) => option(fmt(i) + "\u3000\xB7\u3000" + total + " \u7BC7", i, false)).join("");
  $3("volume").onchange = () => chooseVolume(+$3("volume").value);
  $3("lookup").oninput = toc;
  $3("jump").onsubmit = (ev) => {
    ev.preventDefault();
    const v = +$3("volume").value, n = +ev.target.elements[1].value, mode = $3("pageType").selectedIndex, page = n + (mode === 0 ? books[v][2] : 0);
    if (mode !== 2 && page <= books[v][2]) {
      targetPage = page;
      jump(v + "--1");
      return;
    }
    const r = book.findLast(
      (x) => x.v === v && (mode === 2 ? x.k === n - 1 : x.start <= page && x.end >= page)
    );
    if (!r) {
      toast("\u8D85\u51FA\u672C\u518C\u8303\u56F4");
      return;
    }
    if (mode !== 2) {
      temporaryPage = false;
      if (pref.layout !== "compare") pref.layout = "page";
      targetPage = page;
    }
    jump(r.id);
  };
  document.addEventListener("click", (ev) => {
    const ebook = ev.target.closest('a[href^="books/"],a[href^="clips/"][href$=".pdf"]');
    if (ebook && !navigator.onLine && window.caches) {
      ev.preventDefault();
      const dest = new URL(ebook.href);
      dest.hash = "";
      caches.open("why1980-reader-20261215-r8").then((cache) => cache.match(dest.href)).then((saved) => {
        if (!saved) {
          toast("\u672C\u673A\u5C1A\u672A\u4E0B\u8F7D\u8FD9\u672C\u7535\u5B50\u4E66\u3002\u8BF7\u8054\u7F51\u540E\u5728\u300C\u6211\u7684\u4E66\u623F \u2192 \u79BB\u7EBF\u7BA1\u7406\u300D\u52FE\u9009\u76F8\u5E94\u683C\u5F0F\u3002");
          return;
        }
        const link2 = document.createElement("a");
        link2.href = ebook.href;
        if (ebook.hasAttribute("download")) link2.download = ebook.download;
        else link2.target = "_blank";
        link2.rel = "noopener";
        link2.click();
      });
      return;
    }
    const b = ev.target.closest("[data-act]");
    if (b?.closest(".para") && !getSelection().isCollapsed) return;
    if (b) {
      ev.preventDefault();
      act(b.dataset.act, b.dataset.val ?? "", b);
      return;
    }
    const a = ev.target.closest('a[href^="#"]');
    if (a) {
      ev.preventDefault();
      const key2 = a.hash.slice(1);
      if (key2 === "home") {
        move(location.pathname + "#home");
        return;
      }
      const [i, j, p] = key2.split("/");
      jump(i + "-" + j, p ?? "");
    }
    if (ev.target === $3("popup") && (ev.clientX < $3("popup").getBoundingClientRect().left || ev.clientY < $3("popup").getBoundingClientRect().top || ev.clientX > $3("popup").getBoundingClientRect().right || ev.clientY > $3("popup").getBoundingClientRect().bottom))
      close();
  });
  const mark = nextMark();
  document.addEventListener("selectionchange", () => {
    const sel = getSelection();
    mark.hidden = true;
    if (!sel.rangeCount || sel.isCollapsed || $3("popup").open) return;
    const r = sel.getRangeAt(0), a = r.startContainer.parentElement?.closest(".para"), b = r.endContainer.parentElement?.closest(".para");
    if (!a || a !== b) return;
    function len(range) {
      const frag = range.cloneContents();
      frag.querySelectorAll("rt,button").forEach((x) => x.remove());
      return frag.textContent.length;
    }
    const i = +a.id.slice(1), pre = r.cloneRange();
    pre.selectNodeContents(a);
    pre.setEnd(r.startContainer, r.startOffset);
    const start = len(pre), end = Math.min(start + len(r), paraTexts[i].length);
    if (end <= start) return;
    selection = { i, start, end };
    mark.hidden = false;
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === "Enter" && ev.target.getAttribute("role") === "button") {
      ev.preventDefault();
      ev.target.click();
    }
    if (ev.key === "Escape") document.body.classList.remove("opened");
    if ($3("popup").open || ["INPUT", "SELECT", "TEXTAREA"].includes(ev.target.tagName)) return;
    if (ev.key === "/") {
      ev.preventDefault();
      search();
    }
    if (!document.body.classList.contains("opened") && isArticle() && (ev.key === "ArrowRight" || ev.key === "ArrowLeft"))
      act("next", ev.key === "ArrowRight" ? 1 : -1);
  });
  window.onpopstate = () => {
    if (closingPanel) {
      closingPanel = false;
      return;
    }
    if ($3("popup").open && !history.state?.panel) {
      if (stack.length) {
        history.pushState({ panel: true, place: history.state?.place }, "", location.href);
        panelBack();
      } else close(false);
      return;
    }
    remember(false);
    navigate();
  };
  window.addEventListener("pagehide", () => {
    if (localStorage.getItem(storageKey) && localStorage.getItem(GUARD_KEY) === guard) remember();
  });
  window.onscroll = () => {
    clearTimeout(scrollTimer);
    if (isArticle()) scrollTimer = setTimeout(remember, 250);
  };
  $3("popup").oncancel = (ev) => {
    ev.preventDefault();
    panelBack();
  };
  $3("popup").onclose = () => {
    if ($3("popup").open) return;
    $3("content").replaceChildren();
    $3("content").onchange = null;
    stack = [];
  };
  if (window.pinyinPro)
    pinyinPro.customPinyin({
      \u5730\u5FC3\u5F15\u529B: "d\xEC x\u012Bn y\u01D0n l\xEC",
      \u5927\u6C14\u538B\u5F3A: "d\xE0 q\xEC y\u0101 qi\xE1ng",
      \u6298\u5C04\u7387: "zh\xE9 sh\xE8 l\u01DC",
      \u6548\u7387: "xi\xE0o l\u01DC",
      \u6982\u7387: "g\xE0i l\u01DC",
      \u9891\u7387: "p\xEDn l\u01DC",
      \u529F\u7387: "g\u014Dng l\u01DC",
      \u66F2\u7387: "q\u016B l\u01DC",
      \u8D28\u91CF: "zh\xEC li\xE0ng",
      \u6D4B\u91CF: "c\xE8 li\xE1ng",
      \u91CD\u91CF: "zh\xF2ng li\xE0ng",
      \u91CD\u590D: "ch\xF3ng f\xF9",
      \u91CD\u53E0: "ch\xF3ng di\xE9",
      \u91CD\u5FC3: "zh\xF2ng x\u012Bn",
      \u4E00\u884C: "y\u012B h\xE1ng",
      \u94F6\u6CB3\u7CFB: "y\xEDn h\xE9 x\xEC",
      \u5929\u4F53\u8FD0\u884C: "ti\u0101n t\u01D0 y\xF9n x\xEDng",
      \u957F\u6C5F: "ch\xE1ng ji\u0101ng",
      \u957F\u65B9\u5F62: "ch\xE1ng f\u0101ng x\xEDng",
      \u7EC6\u83CC: "x\xEC j\u016Bn",
      \u8840\u6DB2: "xu\xE8 y\xE8",
      \u8840\u7BA1: "xu\xE8 gu\u01CEn",
      \u6C14\u6CE1: "q\xEC p\xE0o",
      \u6F02\u6D6E: "pi\u0101o f\xFA",
      \u77F3\u7070\u77F3: "sh\xED hu\u012B sh\xED",
      \u5149\u5408\u4F5C\u7528: "gu\u0101ng h\xE9 zu\xF2 y\xF2ng",
      \u8783\u87F9: "p\xE1ng xi\xE8",
      \u957F\u5927: "zh\u01CEng d\xE0",
      \u7532\u58F3\u7C7B: "ji\u01CE qi\xE0o l\xE8i",
      \u8715\u58F3: "tu\xEC k\xE9",
      \u5730\u58F3: "d\xEC qi\xE0o",
      \u5730\u58F3\u8FD0\u52A8: "d\xEC qi\xE0o y\xF9n d\xF2ng",
      \u5206\u5B50: "f\u0113n z\u01D0",
      \u6C14\u4F53\u5206\u5B50: "q\xEC t\u01D0 f\u0113n z\u01D0",
      \u957F\u5F97: "zh\u01CEng de",
      \u4E00\u53EA: "y\u012B zh\u012B",
      \u6D77\u53C2: "h\u01CEi sh\u0113n",
      \u8584\u819C: "b\xE1o m\xF3",
      \u80CC\u9CCD: "b\xE8i q\xED",
      \u77E5\u8BC6\u5206\u5B50: "zh\u012B shi f\xE8n z\u01D0",
      \u7EC6\u80DE\u5206\u88C2: "x\xEC b\u0101o f\u0113n li\xE8",
      \u5343\u514B: "qi\u0101n k\xE8",
      \u6570\u5B66: "sh\xF9 xu\xE9",
      \u94F6\u884C: "y\xEDn h\xE1ng",
      \u884C\u661F: "x\xEDng x\u012Bng",
      \u91CD\u529B: "zh\xF2ng l\xEC",
      \u957F\u77ED: "ch\xE1ng du\u01CEn",
      \u751F\u957F: "sh\u0113ng zh\u01CEng",
      \u5F3A\u5EA6: "qi\xE1ng d\xF9",
      \u79CD\u5B50: "zh\u01D2ng zi"
    });
  await navigate();
  if ("serviceWorker" in navigator) await navigator.serviceWorker.register("./sw.js", { scope: "./" });
}
var targetPage = null;
init().catch((err) => {
  $3("page").innerHTML = '<div class="alert">\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u6216\u68C0\u67E5\u7F51\u7EDC\u3002<br>' + esc(err.message) + '<p><a href="./">\u91CD\u65B0\u6253\u5F00</a></p></div>';
  throw err;
});
function parallelNote([n, t, s, page]) {
  const wid = terms[t] && terms[t][1] || page;
  return '<div class="panel"><strong>' + esc(t) + "</strong><p>" + esc(s) + '</p><small class="hint">' + (wid ? external(wikiEntryUrl(wid), "\u6765\u6E90\u6761\u76EE") + " \xB7 " + external(wikiHistoryUrl(wid), "\u8D21\u732E\u5386\u53F2") + " \xB7 " : "") + "\u4E2D\u6587\u7EF4\u57FA\u767E\u79D1 2023-11 \u5FEB\u7167 \xB7 \u8282\u9009\u4E0E\u7E41\u7B80\u8F6C\u6362 \xB7 " + external(wikiLicenseUrl(), "CC BY-SA 4.0") + "</small>" + flex(btn("source", "\u5BF9\u7167\u539F\u6587\u7B2C " + (n + 1) + " \u6BB5", n)) + "</div>";
}
function comparisons() {
  return entry.compare && entry.compare.length ? expandable(
    "\u8BCD\u6761\u4E0E\u539F\u6587\u5BF9\u8BFB \xB7 " + entry.compare.length,
    hint("\u4E2D\u6587\u7EF4\u57FA\u767E\u79D1 2023 \u5E74 11 \u6708\u5FEB\u7167\u8282\u9009\uFF08\u7ECF\u8282\u9009\u4E0E\u7E41\u7B80\u8F6C\u6362\uFF09\xB7 CC BY-SA 4.0\uFF1B\u6BCF\u9879\u9644\u6E90\u6761\u76EE\u4E0E\u8D21\u732E\u5386\u53F2\u3002\u7CFB\u7EDF\u6309\u8BED\u4E49\u5339\u914D\uFF0C\u9700\u7ED3\u5408\u4E0A\u4E0B\u6587\u5224\u65AD\u3002") + entry.compare.map(parallelNote).join("")
  ) : "";
}
function datedLines() {
  return entry.dated && entry.dated.length ? expandable(
    "\u54EA\u4E9B\u8BF4\u6CD5\u6709\u65F6\u95F4\u9650\u5236\uFF1F",
    hint("\u539F\u4E66\u4E2D\u7684\u201C\u73B0\u5728\u201D\u6307\u6210\u4E66\u5E74\u4EE3\u3002\u4EE5\u4E0B\u4E3A\u81EA\u52A8\u6807\u51FA\u7684\u539F\u53E5\uFF0C\u662F\u5426\u4ECD\u7136\u6210\u7ACB\u9700\u8981\u53E6\u884C\u6838\u5B9E\u3002") + entry.dated.map(
      ([i, s]) => "<blockquote>" + esc(s) + "</blockquote>" + btn("source", "\u7B2C " + (i + 1) + " \u6BB5", i)
    ).join("")
  ) : "";
}
function dictionary() {
  search("", void 0, "terms");
}
function bridge() {
  const edges = book.map(() => /* @__PURE__ */ new Map());
  for (const r of book)
    for (const [j, why] of r.related) {
      edges[r.idx].set(j, why);
      if (!edges[j].has(r.idx)) edges[j].set(r.idx, "\u53CD\u5411\u63A8\u8350 \xB7 " + why);
    }
  modal(
    "\u4E24\u7BC7\u6587\u7AE0\u600E\u6837\u8054\u7CFB\u8D77\u6765\uFF1F",
    '<div class="panel">\u4ECE\u300C' + esc(cur.title) + '\u300D\u51FA\u53D1</div><input class="grow" id="destination" type="search" placeholder="\u8F93\u5165\u53E6\u4E00\u7BC7\u7BC7\u540D\u3001\u5173\u952E\u8BCD\u6216\u62FC\u97F3"><div id="choices"></div><div id="journey"></div>'
  );
  const field = $3("destination");
  field.oninput = () => {
    const q = compact(field.value);
    const options = book.filter((r) => !r.limited && r !== cur && compact(r.title + r.py + r.tags.join("")).includes(q)).slice(0, 12);
    $3("choices").innerHTML = options.map((x) => '<button class="tag" data-dest="' + x.idx + '">' + esc(x.title) + "</button>").join("") || hint("\u6CA1\u6709\u5339\u914D\uFF0C\u8BF7\u6362\u4E00\u4E2A\u8BCD\u3002");
    $3("journey").replaceChildren();
  };
  $3("choices").onclick = (e) => {
    if (!e.target.dataset.dest) return;
    const end = +e.target.dataset.dest, queue = [cur.idx], parent = /* @__PURE__ */ new Map([[cur.idx, null]]);
    for (const i of queue) {
      if (i === end) break;
      for (const j of edges[i].keys())
        if (!parent.has(j)) {
          parent.set(j, i);
          queue.push(j);
        }
    }
    if (!parent.has(end)) {
      $3("journey").textContent = "\u4E24\u7BC7\u4E4B\u95F4\u6682\u65F6\u6CA1\u6709\u5DF2\u77E5\u8DEF\u5F84\u3002";
      return;
    }
    const path = [];
    for (let i = end; i !== null; i = parent.get(i)) path.unshift(i);
    $3("choices").replaceChildren();
    $3("journey").innerHTML = hint("\u6700\u5C11\u7ECF\u8FC7 " + (path.length - 1) + " \u6761\u5173\u8054\uFF0C\u987A\u5E8F\u53EA\u8868\u793A\u9605\u8BFB\u8054\u7CFB\u3002") + path.map(
      (i, n) => (n ? '<div class="warm">\u2193 ' + esc(edges[path[n - 1]].get(i)) + "</div>" : "") + link(book[i])
    ).join("");
  };
  field.focus();
}
function exportNotes() {
  let notes = Object.entries(state.memos).map(([k, v]) => {
    const [id, ed, n] = k.split("/"), r = byId.get(id);
    return "## " + (r ? title(r) : "\u5DF2\u79FB\u9664\u7684\u7BC7\u76EE " + id) + "\n\n" + (r ? bookref(r) : "\u5F53\u524D\u5185\u5BB9\u5305\u672A\u5305\u542B\u6B64\u7BC7") + " \xB7 " + (ed === "2" ? "\u7B2C " + (memoParagraph(id, n) + 1) + " \u6BB5" : ed === "article" ? "\u6574\u7BC7\u7B14\u8BB0" : "\u5386\u53F2\u6458\u5F55") + "\n\n> " + v.quote.replaceAll("\n", "\n> ") + "\n\n" + v.text + "\n";
  }).join("\n");
  notes += Object.entries(state.errata).map(
    ([k, m]) => "\n## \u52D8\u8BEF \xB7 " + (byId.get(k.split("/")[0]) ? title(byId.get(k.split("/")[0])) : "\u5DF2\u79FB\u9664\u7684\u7BC7\u76EE " + k.split("/")[0]) + "\n\n> " + m.quote + "\n\n" + m.text + "\n"
  ).join("");
  const url2 = URL.createObjectURL(
    new Blob(["# \u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48 \xB7 \u6211\u7684\u7B14\u8BB0\n\n" + notes], { type: "text/markdown;charset=utf-8" })
  );
  const a = document.createElement("a");
  a.href = url2;
  a.download = "\u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48-\u7B14\u8BB0.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url2), 5e3);
}
function privacy() {
  const count = (o) => Object.keys(o || {}).length;
  const snapshots = personalKeys().filter((k) => k.startsWith(appKey + ".snapshot.")).length;
  modal(
    "\u6570\u636E\u4E0E\u9690\u79C1",
    '<h3>\u4FDD\u5B58\u5728\u672C\u673A\u7684\u4E2A\u4EBA\u6570\u636E</h3><div class="panel"><strong>\u5F53\u524D\u4E66\u623F\uFF1A' + esc(user) + "</strong><p>\u7B14\u8BB0 " + count(state.memos) + " \u6761 \xB7 \u8349\u7A3F " + count(state.drafts) + " \u6761 \xB7 \u52D8\u8BEF " + count(state.errata) + " \u6761 \xB7 \u51B2\u7A81\u526F\u672C " + count(state.versions) + " \u4EFD \xB7 \u6062\u590D\u524D\u5FEB\u7167 " + snapshots + ' \u4EFD</p><p class="hint">\u53E6\u542B\u9605\u8BFB\u8BBE\u7F6E\u3001\u6536\u85CF\u3001\u751F\u5B57\u4E0E\u6982\u5FF5\u3001\u9605\u8BFB\u8DB3\u8FF9\u3001\u8FDB\u5EA6\u4E0E\u7EED\u8BFB\u4F4D\u7F6E\u3002</p></div><p>\u4E66\u623F\u8BB0\u5F55\u4E0E\u6062\u590D\u524D\u5FEB\u7167\u4EE5<b>\u660E\u6587 JSON</b>\u4FDD\u5B58\u5728\u6B64\u6D4F\u89C8\u5668\u672C\u5730\u5B58\u50A8\uFF08localStorage\uFF0C\u952E\u540D\u4EE5 why1980.v3. \u5F00\u5934\uFF09\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u4E0A\u4F20\uFF0C\u9000\u51FA\u767B\u5F55\u4E0D\u4F1A\u6E05\u9664\u3002</p><p class="warm hint">\u5171\u4EAB\u8BBE\u5907\u4E0A\uFF0C\u6216\u540C\u4E00\u7F51\u7AD9\u6E90\uFF08\u540C\u4E00\u57DF\u540D\u4E0E\u7AEF\u53E3\uFF09\u4E0B\u7684\u5176\u4ED6\u9875\u9762\uFF0C\u90FD\u53EF\u4EE5\u8BFB\u53D6\u8FD9\u4E9B\u660E\u6587\u6570\u636E\u3002\u8BF7\u52FF\u5728\u5171\u4EAB\u8BBE\u5907\u4FDD\u5B58\u79C1\u4EBA\u5185\u5BB9\uFF1B\u7528\u5B8C\u540E\u8BF7\u5728\u4E0B\u65B9\u6E05\u9664\u3002</p><p class="hint">\u79BB\u7EBF\u4E0B\u8F7D\u7684\u4E66\u7C4D\u3001\u4E66\u9875\u3001\u6A21\u578B\u4E0E\u79BB\u7EBF\u6807\u8BB0\u4FDD\u5B58\u5728\u6D4F\u89C8\u5668 Cache Storage\uFF0C\u7531\u300C\u79BB\u7EBF\u7BA1\u7406 \u2192 \u6E05\u9664\u5168\u90E8\u79BB\u7EBF\u8D44\u6E90\u300D\u5355\u72EC\u6E05\u7406\uFF0C\u4E0D\u4F1A\u6E05\u9664\u8FD9\u91CC\u7684\u4E66\u623F\u6570\u636E\uFF1B\u6E05\u9664\u4E66\u623F\u4E5F\u4E0D\u4F1A\u5220\u9664\u79BB\u7EBF\u8D44\u6E90\u3002</p><h3>\u6E05\u9664\u524D\u5BFC\u51FA</h3>' + hint("\u6E05\u9664\u540E\u672C\u673A\u8BB0\u5F55\u4E0E\u5FEB\u7167\u65E0\u6CD5\u6062\u590D\u3002\u53EF\u5148\u5BFC\u51FA\u7B14\u8BB0\uFF0C\u6216\u5BFC\u51FA\u542B\u8349\u7A3F\u3001\u51B2\u7A81\u526F\u672C\u4E0E\u6062\u590D\u524D\u5FEB\u7167\u7684\u5168\u90E8\u4E2A\u4EBA\u6570\u636E\uFF08JSON \u4E3A\u660E\u6587\uFF0C\u8BF7\u81EA\u884C\u59A5\u5584\u4FDD\u7BA1\uFF09\uFF1B\u4E5F\u53EF\u4F7F\u7528\u52A0\u5BC6\u5907\u4EFD\u3002") + flex(
      btn("exportNotes", "\u5BFC\u51FA\u7B14\u8BB0\uFF08Markdown\uFF09") + btn("exportAll", "\u5BFC\u51FA\u5168\u90E8\u4E2A\u4EBA\u6570\u636E\uFF08JSON\uFF0C\u660E\u6587\uFF09") + btn("sync", "\u6570\u636E\u5907\u4EFD\uFF08\u52A0\u5BC6\uFF09")
    ) + "<h3>\u6E05\u9664\u6211\u7684\u4E66\u623F</h3>" + hint("\u6E05\u9664\u8303\u56F4\uFF1A\u5F53\u524D\u4E66\u623F\u540D\u3001\u4E66\u623F\u8BB0\u5F55\uFF08\u7B14\u8BB0\u3001\u8349\u7A3F\u3001\u52D8\u8BEF\u3001\u51B2\u7A81\u526F\u672C\u3001\u6536\u85CF\u3001\u8BBE\u7F6E\u4E0E\u9605\u8BFB\u8BB0\u5F55\uFF09\u53CA\u672C\u673A\u5168\u90E8\u6062\u590D\u524D\u5FEB\u7167\u3002\u79BB\u7EBF\u8D44\u6E90\u4E0E\u5176\u4ED6\u7F51\u7AD9/\u5E94\u7528\u7684\u6570\u636E\u4E0D\u53D7\u5F71\u54CD\u3002\u6E05\u9664\u540E\u9875\u9762\u91CD\u7F6E\uFF0C\u5176\u4ED6\u5DF2\u6253\u5F00\u7684\u672C\u9875\u6807\u7B7E\u4E5F\u4F1A\u5931\u6548\u5E76\u91CD\u7F6E\u3002") + btn("clearStudy", "\u6E05\u9664\u6211\u7684\u4E66\u623F\u2026", "", "main")
  );
}
function exportPersonal() {
  const snap = readSnapshot();
  const data = {
    format: "why1980-personal-export-v1",
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    user,
    state: stripToken(state),
    snapshot: snap ? stripToken(snap) : null
  };
  const url2 = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url2;
  a.download = "\u5341\u4E07\u4E2A\u4E3A\u4EC0\u4E48-\u4E2A\u4EBA\u6570\u636E-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url2), 5e3);
}
function clearStudy() {
  if (!guardAlive()) {
    stall();
    return;
  }
  const snapshots = personalKeys().filter((k) => k.startsWith(appKey + ".snapshot.")).length;
  if (!confirm(
    "\u6E05\u9664\u672C\u673A\u5168\u90E8\u4E66\u623F\u6570\u636E\uFF1F\n\n\u5C06\u5220\u9664\uFF1A\u5F53\u524D\u4E66\u623F\u8BB0\u5F55\uFF08\u7B14\u8BB0\u3001\u8349\u7A3F\u3001\u52D8\u8BEF\u3001\u51B2\u7A81\u526F\u672C\u3001\u6536\u85CF\u3001\u8BBE\u7F6E\u4E0E\u9605\u8BFB\u8BB0\u5F55\uFF09\u4E0E\u672C\u673A\u5168\u90E8\u6062\u590D\u524D\u5FEB\u7167\uFF08" + snapshots + " \u4EFD\uFF09\u3002\n\u4E0D\u4F1A\u5220\u9664\uFF1A\u79BB\u7EBF\u4E0B\u8F7D\u7684\u4E66\u7C4D\u4E0E\u6A21\u578B\uFF0C\u4EE5\u53CA\u5176\u4ED6\u7F51\u7AD9/\u5E94\u7528\u7684\u6570\u636E\u3002\n\n\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002\u786E\u5B9A\u5DF2\u5BFC\u51FA\u9700\u8981\u4FDD\u7559\u7684\u5185\u5BB9\u5E76\u6E05\u9664\uFF1F"
  ))
    return;
  if (!guardAlive()) {
    stall();
    return;
  }
  wiped = true;
  clearTimeout(scrollTimer);
  clearTimeout(toastTimer);
  guard = clearPersonal();
  location.reload();
}
function updateReadbar() {
  const body = $3("page"), rect = body.getBoundingClientRect();
  $3("readbar").value = Math.min(1, Math.max(0, (innerHeight - rect.top) / Math.max(1, rect.height)));
}
window.addEventListener("scroll", updateReadbar, { passive: true });
new ResizeObserver(updateReadbar).observe($3("page"));
function nextMark() {
  const bar = node("div", "");
  bar.id = "selectionMark";
  bar.hidden = true;
  bar.innerHTML = btn("highlight", "\u5212\u7EBF") + btn("quickNote", "\u7B14\u8BB0") + btn("quickFind", "\u67E5\u8BCD") + btn("quickAsk", "\u8FFD\u95EE") + btn("copyText", "\u590D\u5236");
  bar.onpointerdown = (ev) => ev.preventDefault();
  document.body.append(bar);
  return bar;
}
