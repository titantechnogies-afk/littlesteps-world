/* Original LittleSteps World artwork, drawn as SVG in code (no image files).
 * Owned by TitanTech — recorded as asset-ui-original in the licensing register. */
(function () {
  "use strict";

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /** Pip: a round little sprout creature. mood: happy | cheer | think */
  function pip(opts) {
    opts = opts || {};
    var c = opts.colour || "#3FA34D", acc = opts.accessory || "none", size = opts.size || 120, mood = opts.mood || "happy";
    var dark = shade(c, -45), light = shade(c, 70);
    var mouth = mood === "cheer"
      ? '<path d="M48 78 Q60 94 72 78 Z" fill="#7A2E3A"/><path d="M53 84 Q60 89 67 84" fill="#F28B9B"/>'
      : mood === "think"
        ? '<path d="M52 82 Q60 80 68 82" stroke="#2B2340" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
        : '<path d="M49 78 Q60 90 71 78" stroke="#2B2340" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var arms = mood === "cheer"
      ? '<path d="M22 70 Q10 52 14 42" stroke="' + dark + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M98 70 Q110 52 106 42" stroke="' + dark + '" stroke-width="7" fill="none" stroke-linecap="round"/>'
      : '<path d="M22 78 Q12 86 16 96" stroke="' + dark + '" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M98 78 Q108 86 104 96" stroke="' + dark + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
    var accessory = "";
    if (acc === "hat") accessory = '<ellipse cx="60" cy="30" rx="30" ry="6" fill="#E85D8A"/><path d="M42 30 Q44 10 60 10 Q76 10 78 30 Z" fill="#F2706B"/><rect x="42" y="24" width="36" height="5" fill="#FFC845"/>';
    if (acc === "bow") accessory = '<path d="M60 30 L44 20 L44 40 Z" fill="#E85D8A"/><path d="M60 30 L76 20 L76 40 Z" fill="#E85D8A"/><circle cx="60" cy="30" r="5" fill="#C23B6C"/>';
    if (acc === "glasses") accessory = '<g fill="none" stroke="#2B2340" stroke-width="3"><circle cx="47" cy="60" r="11"/><circle cx="73" cy="60" r="11"/><path d="M58 60 h4"/></g>';
    if (acc === "crown") accessory = '<path d="M40 34 L44 16 L52 28 L60 12 L68 28 L76 16 L80 34 Z" fill="#FFC845" stroke="#E0A21B" stroke-width="2"/><circle cx="60" cy="24" r="3" fill="#E85D8A"/>';
    return '<svg class="pip-svg" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<ellipse cx="60" cy="114" rx="30" ry="5" fill="rgba(0,0,0,.12)"/>' +
      // sprout
      '<path d="M60 30 Q58 20 60 12" stroke="' + dark + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M60 16 Q44 4 34 14 Q46 24 60 16 Z" fill="' + shade(c, 25) + '" stroke="' + dark + '" stroke-width="2"/>' +
      '<path d="M60 14 Q76 0 88 10 Q74 22 60 14 Z" fill="' + shade(c, 40) + '" stroke="' + dark + '" stroke-width="2"/>' +
      arms +
      // body
      '<path d="M60 28 C88 28 102 52 100 76 C98 100 82 110 60 110 C38 110 22 100 20 76 C18 52 32 28 60 28 Z" fill="' + c + '" stroke="' + dark + '" stroke-width="3"/>' +
      '<ellipse cx="60" cy="88" rx="24" ry="17" fill="' + light + '" opacity=".75"/>' +
      '<ellipse cx="42" cy="44" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-30 42 44)"/>' +
      // eyes
      '<ellipse cx="47" cy="60" rx="7.5" ry="9" fill="#2B2340"/><ellipse cx="73" cy="60" rx="7.5" ry="9" fill="#2B2340"/>' +
      '<circle cx="49.5" cy="56.5" r="3" fill="#fff"/><circle cx="75.5" cy="56.5" r="3" fill="#fff"/>' +
      '<circle cx="45" cy="63" r="1.4" fill="#fff"/><circle cx="71" cy="63" r="1.4" fill="#fff"/>' +
      '<ellipse cx="36" cy="74" rx="6" ry="4" fill="#F59AA8" opacity=".8"/><ellipse cx="84" cy="74" rx="6" ry="4" fill="#F59AA8" opacity=".8"/>' +
      mouth +
      // feet
      '<ellipse cx="46" cy="110" rx="9" ry="4.5" fill="' + dark + '"/><ellipse cx="74" cy="110" rx="9" ry="4.5" fill="' + dark + '"/>' +
      accessory + '</svg>';
  }

  /** Emotion faces — original drawings, deliberately clear and uncluttered. */
  function face(emotion, tone) {
    var brows = "", eyes = "", mouth = "", extra = "";
    var E = function (cx, cy, ry) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="6" ry="' + ry + '" fill="#2B2340"/>'; };
    switch (emotion) {
      case "happy":
        eyes = E(38, 46, 7) + E(62, 46, 7);
        mouth = '<path d="M32 64 Q50 84 68 64" stroke="#2B2340" stroke-width="5" fill="#fff" stroke-linejoin="round"/>';
        extra = '<ellipse cx="28" cy="62" rx="6" ry="4" fill="#F59AA8"/><ellipse cx="72" cy="62" rx="6" ry="4" fill="#F59AA8"/>';
        break;
      case "sad":
        brows = '<path d="M30 34 L44 38 M70 34 L56 38" stroke="#2B2340" stroke-width="4" stroke-linecap="round"/>';
        eyes = E(38, 47, 6) + E(62, 47, 6);
        mouth = '<path d="M34 76 Q50 62 66 76" stroke="#2B2340" stroke-width="5" fill="none" stroke-linecap="round"/>';
        extra = '<path d="M64 56 Q60 64 64 68 Q68 64 64 56 Z" fill="#5DADE2"/>';
        break;
      case "angry":
        brows = '<path d="M28 34 L46 42 M72 34 L54 42" stroke="#2B2340" stroke-width="5" stroke-linecap="round"/>';
        eyes = E(38, 49, 5) + E(62, 49, 5);
        mouth = '<path d="M36 74 Q50 66 64 74" stroke="#2B2340" stroke-width="5" fill="none" stroke-linecap="round"/>';
        extra = '<circle cx="50" cy="50" r="46" fill="#E53935" opacity=".18"/>';
        break;
      case "scared":
        brows = '<path d="M30 30 Q38 24 46 30 M54 30 Q62 24 70 30" stroke="#2B2340" stroke-width="4" fill="none" stroke-linecap="round"/>';
        eyes = '<circle cx="38" cy="46" r="8" fill="#fff" stroke="#2B2340" stroke-width="3"/><circle cx="62" cy="46" r="8" fill="#fff" stroke="#2B2340" stroke-width="3"/><circle cx="38" cy="47" r="3.5" fill="#2B2340"/><circle cx="62" cy="47" r="3.5" fill="#2B2340"/>';
        mouth = '<path d="M36 74 Q42 66 50 74 Q58 66 64 74" stroke="#2B2340" stroke-width="4" fill="none" stroke-linecap="round"/>';
        break;
      case "surprised":
        brows = '<path d="M30 28 Q38 22 46 28 M54 28 Q62 22 70 28" stroke="#2B2340" stroke-width="4" fill="none" stroke-linecap="round"/>';
        eyes = E(38, 45, 8) + E(62, 45, 8);
        mouth = '<ellipse cx="50" cy="72" rx="8" ry="10" fill="#7A2E3A"/>';
        break;
      case "tired":
        eyes = '<path d="M31 48 Q38 53 45 48 M55 48 Q62 53 69 48" stroke="#2B2340" stroke-width="4" fill="none" stroke-linecap="round"/>';
        mouth = '<ellipse cx="50" cy="72" rx="6" ry="5" fill="#7A2E3A"/>';
        extra = '<text x="70" y="28" font-size="14" font-weight="900" fill="#5C5470">z</text><text x="79" y="18" font-size="10" font-weight="900" fill="#5C5470">z</text>';
        break;
    }
    var fill = tone || "#FFD27A";
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52" r="42" fill="' + fill + '" stroke="' + shade(fill, -40) + '" stroke-width="3"/>' + extra + brows + eyes + mouth + "</svg>";
  }

  /** Analogue clock face (original drawing). */
  function clock(hour, minute) {
    var ticks = "";
    for (var i = 1; i <= 12; i++) {
      var a = (i / 12) * Math.PI * 2;
      ticks += '<text x="' + (50 + Math.sin(a) * 34).toFixed(1) + '" y="' + (54 - Math.cos(a) * 34).toFixed(1) + '" font-size="10" font-weight="900" text-anchor="middle" fill="#2B2340">' + i + "</text>";
    }
    var ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2, ma = minute / 60 * Math.PI * 2;
    return '<svg viewBox="0 0 100 100" aria-hidden="true" class="clockv"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#4BA3E3" stroke-width="6"/>' + ticks +
      '<line x1="50" y1="50" x2="' + (50 + Math.sin(ha) * 20).toFixed(1) + '" y2="' + (50 - Math.cos(ha) * 20).toFixed(1) + '" stroke="#E53935" stroke-width="6" stroke-linecap="round"/>' +
      '<line x1="50" y1="50" x2="' + (50 + Math.sin(ma) * 31).toFixed(1) + '" y2="' + (50 - Math.cos(ma) * 31).toFixed(1) + '" stroke="#2B2340" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="50" cy="50" r="4" fill="#2B2340"/></svg>';
  }

  /** Generic coin with its value — not a reproduction of any real coin design. */
  function coin(cents) {
    var rand = cents >= 100, label = rand ? "R" + cents / 100 : cents + "c";
    var fill = rand ? "#E9C46A" : "#C9CED6", edge = rand ? "#B8902F" : "#8E959F";
    var r = rand ? 30 + cents / 100 * 2 : 22 + cents / 10;
    r = Math.min(r, 44);
    return '<svg viewBox="0 0 100 100" aria-hidden="true" class="coinv"><circle cx="50" cy="50" r="' + r + '" fill="' + fill + '" stroke="' + edge + '" stroke-width="4"/>' +
      '<circle cx="50" cy="50" r="' + (r - 7) + '" fill="none" stroke="' + edge + '" stroke-width="1.5" stroke-dasharray="2 3"/>' +
      '<text x="50" y="' + (50 + r * 0.22) + '" font-size="' + Math.round(r * 0.62) + '" font-weight="900" text-anchor="middle" fill="#3A2E10">' + label + "</text></svg>";
  }

  function shape(name, colour) {
    var s = 'fill="' + colour + '" stroke="rgba(0,0,0,.18)" stroke-width="3"';
    var body = {
      circle: '<circle cx="50" cy="50" r="40" ' + s + "/>",
      square: '<rect x="12" y="12" width="76" height="76" rx="6" ' + s + "/>",
      triangle: '<path d="M50 10 L92 88 L8 88 Z" ' + s + ' stroke-linejoin="round"/>',
      star: '<path d="M50 6 L61 38 L95 38 L67 58 L78 92 L50 71 L22 92 L33 58 L5 38 L39 38 Z" ' + s + ' stroke-linejoin="round"/>',
      heart: '<path d="M50 88 C10 60 6 30 26 18 C38 11 48 18 50 28 C52 18 62 11 74 18 C94 30 90 60 50 88 Z" ' + s + "/>",
      rectangle: '<rect x="6" y="26" width="88" height="48" rx="6" ' + s + "/>",
      oval: '<ellipse cx="50" cy="50" rx="44" ry="28" ' + s + "/>",
      diamond: '<path d="M50 6 L90 50 L50 94 L10 50 Z" ' + s + ' stroke-linejoin="round"/>'
    }[name];
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + body + "</svg>";
  }

  /** Background art for the world map: island, path, clouds, waves. */
  function mapBackground(worlds) {
    var path = worlds.map(function (w, i) { return (i ? "L" : "M") + w.x + " " + w.y; }).join(" ");
    var waves = "";
    for (var i = 0; i < 14; i++) {
      var x = (i * 37) % 100, y = (i * 53) % 100;
      waves += '<path d="M' + x + " " + y + " q2 -1.5 4 0 q2 1.5 4 0" + '" stroke="#fff" stroke-width=".5" fill="none" opacity=".45"/>';
    }
    return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
      waves +
      '<path d="M8 12 C22 2 46 4 60 6 C80 8 96 10 96 30 C97 48 94 58 95 76 C96 92 80 98 60 96 C40 95 22 98 8 88 C0 76 4 60 3 44 C2 28 0 20 8 12 Z" fill="#F7E3B0"/>' +
      '<path d="M11 15 C24 6 46 8 60 10 C78 12 92 14 92 31 C93 48 90 58 91 75 C92 89 78 93 60 92 C41 91 24 94 12 85 C5 75 8 60 7 44 C6 29 5 22 11 15 Z" fill="#A9DB8A"/>' +
      '<ellipse cx="30" cy="30" rx="14" ry="9" fill="#93CE76" opacity=".7"/><ellipse cx="70" cy="78" rx="16" ry="8" fill="#93CE76" opacity=".7"/><ellipse cx="66" cy="30" rx="10" ry="6" fill="#B8E39C"/>' +
      '<path d="' + path + '" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>' +
      '<path d="' + path + '" stroke="#E8B04B" stroke-width=".7" fill="none" stroke-dasharray="1.4 1.8" stroke-linecap="round"/>' +
      '<g opacity=".9"><ellipse cx="34" cy="6" rx="6" ry="2.2" fill="#fff"/><ellipse cx="38" cy="5" rx="4" ry="2" fill="#fff"/>' +
      '<ellipse cx="88" cy="50" rx="5" ry="1.8" fill="#fff"/><ellipse cx="91" cy="49" rx="3" ry="1.6" fill="#fff"/></g>' +
      "</svg>";
  }

  function hills() {
    return '<svg class="hills" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="M0 70 Q60 30 130 62 T260 58 T400 50 V120 H0 Z" fill="#BFE5A6"/>' +
      '<path d="M0 92 Q90 60 180 88 T400 80 V120 H0 Z" fill="#9AD27E"/>' +
      '<g font-size="14"><text x="40" y="84">🌼</text><text x="320" y="78">🌷</text><text x="200" y="104">🌱</text></g></svg>';
  }

  function deco() {
    return '<svg class="deco" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="6"/></svg>';
  }

  /** The achievement garden. Positions are deterministic so the garden "grows". */
  function garden(flowers, butterflies, stars) {
    var FL = ["🌷", "🌼", "🌻", "🌸", "🌺", "💐"];
    var out = '<svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDE3FA"/><stop offset="1" stop-color="#EAF7FF"/></linearGradient></defs>' +
      '<rect width="400" height="260" fill="url(#gsky)"/>' +
      '<circle cx="340" cy="46" r="24" fill="#FFC845"/><circle cx="340" cy="46" r="34" fill="#FFC845" opacity=".25"/>' +
      '<path d="M0 150 Q100 120 200 145 T400 138 V260 H0 Z" fill="#A9DB8A"/>' +
      '<path d="M0 185 Q120 160 240 182 T400 176 V260 H0 Z" fill="#8FCB6E"/>';
    var max = Math.min(flowers, 60);
    for (var i = 0; i < max; i++) {
      var x = 20 + ((i * 67) % 360);
      var y = 165 + ((i * 29) % 80);
      var sz = 18 + (i % 3) * 4;
      out += '<text x="' + x + '" y="' + y + '" font-size="' + sz + '">' + FL[i % FL.length] + "</text>";
    }
    for (var b = 0; b < Math.min(butterflies, 12); b++) {
      out += '<text x="' + (30 + ((b * 97) % 330)) + '" y="' + (60 + ((b * 41) % 70)) + '" font-size="18">🦋</text>';
    }
    if (!flowers) out += '<text x="200" y="200" font-size="28" text-anchor="middle">🌱</text>';
    out += "</svg>";
    return out;
  }

  function appIcon(size) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="' + size + '" height="' + size + '">' +
      '<rect width="120" height="120" rx="28" fill="#FFC845"/><circle cx="60" cy="140" r="80" fill="#A9DB8A"/>' +
      pip({ size: 120 }).replace('<svg class="pip-svg" viewBox="0 0 120 120" width="120" height="120" aria-hidden="true">', '<g transform="translate(14 12) scale(.78)">').replace("</svg>", "</g>") +
      "</svg>";
  }

  window.LSArt = { pip: pip, face: face, clock: clock, coin: coin, shape: shape, mapBackground: mapBackground, hills: hills, deco: deco, garden: garden, appIcon: appIcon, shade: shade };
})();
