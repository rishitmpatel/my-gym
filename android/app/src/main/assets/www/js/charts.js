(function () {
  window.MyGym = window.MyGym || {};

  function buildLineSvg(points, color, labelUnit) {
    if (!points || points.length < 2) {
      return '<div class="chart-empty">Log at least 2 entries to view your trend graph.</div>';
    }
    var w = 320;
    var h = 130;
    var padX = 28;
    var padY = 18;
    var vals = points.map(function (p) { return p.value; });
    var minV = Math.min.apply(null, vals);
    var maxV = Math.max.apply(null, vals);
    if (maxV === minV) {
      minV -= 1;
      maxV += 1;
    }

    var coords = points.map(function (p, i) {
      var x = padX + (i / (points.length - 1)) * (w - padX * 2);
      var y = h - padY - ((p.value - minV) / (maxV - minV)) * (h - padY * 2);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, val: p.value, label: p.label };
    });

    var polyPoints = coords.map(function (c) { return c.x + "," + c.y; }).join(" ");
    var areaPoints = coords[0].x + "," + (h - padY) + " " + polyPoints + " " + coords[coords.length - 1].x + "," + (h - padY);
    var gradId = "grad_" + color.replace("#", "");

    var circles = coords.map(function (c) {
      return '<circle cx="' + c.x + '" cy="' + c.y + '" r="3.5" fill="' + color + '" stroke="#0B0F17" stroke-width="1.5"></circle>';
    }).join("");

    var first = coords[0];
    var last = coords[coords.length - 1];

    return (
      '<svg viewBox="0 0 ' + w + ' ' + h + '" class="svg-chart" preserveAspectRatio="none">' +
        '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.35"/>' +
          '<stop offset="100%" stop-color="' + color + '" stop-opacity="0.0"/>' +
        '</linearGradient></defs>' +
        '<line x1="' + padX + '" y1="' + padY + '" x2="' + (w - padX) + '" y2="' + padY + '" stroke="#22304A" stroke-dasharray="3 3" stroke-width="1"/>' +
        '<line x1="' + padX + '" y1="' + (h - padY) + '" x2="' + (w - padX) + '" y2="' + (h - padY) + '" stroke="#22304A" stroke-width="1"/>' +
        '<polygon points="' + areaPoints + '" fill="url(#' + gradId + ')"/>' +
        '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="' + polyPoints + '"/>' +
        circles +
        '<text x="' + padX + '" y="12" fill="#94A3B8" font-size="10">Max ' + Math.round(maxV * 10) / 10 + ' ' + labelUnit + '</text>' +
        '<text x="' + (w - padX) + '" y="12" text-anchor="end" fill="' + color + '" font-size="10" font-weight="bold">Latest ' + last.val + ' ' + labelUnit + '</text>' +
        '<text x="' + first.x + '" y="' + (h - 4) + '" fill="#64748B" font-size="9">' + first.label + '</text>' +
        '<text x="' + last.x + '" y="' + (h - 4) + '" text-anchor="end" fill="#64748B" font-size="9">' + last.label + '</text>' +
      '</svg>'
    );
  }

  function buildRingSvg(percent, valueText, labelText, color) {
    var pct = Math.max(0, Math.min(100, percent || 0));
    var r = 27;
    var c = 2 * Math.PI * r;
    var offset = Math.round((c - (pct / 100) * c) * 10) / 10;
    return (
      '<div class="ring-card">' +
        '<svg viewBox="0 0 68 68" class="ring-svg">' +
          '<circle cx="34" cy="34" r="' + r + '" fill="none" stroke="#1E293B" stroke-width="6"/>' +
          '<circle cx="34" cy="34" r="' + r + '" fill="none" stroke="' + (color || "#22C55E") + '" stroke-width="6" stroke-linecap="round" ' +
            'stroke-dasharray="' + (Math.round(c * 10) / 10) + '" stroke-dashoffset="' + offset + '" transform="rotate(-90 34 34)"/>' +
          '<text x="34" y="38" text-anchor="middle" fill="#F1F5F9" font-size="12" font-weight="800">' + valueText + '</text>' +
        '</svg>' +
        '<div class="ring-lbl">' + labelText + '</div>' +
      '</div>'
    );
  }

  function renderMuscleVolumeBars(counts) {
    var targets = {
      Chest: 10, Back: 10, Shoulders: 8, Quads: 10, Hamstrings: 8, Glutes: 8, Biceps: 6, Triceps: 6, Core: 8
    };
    return Object.keys(targets).map(function (muscle) {
      var done = counts[muscle] || 0;
      var goal = targets[muscle];
      var pct = Math.min(100, Math.round((done / goal) * 100));
      var cls = done >= goal ? "bar-fill bar-emerald" : done > 0 ? "bar-fill bar-cyan" : "bar-fill";
      return (
        '<div class="vol-row">' +
          '<div class="vol-head"><span>' + muscle + '</span><span>' + done + ' / ' + goal + ' sets</span></div>' +
          '<div class="bar-track"><div class="' + cls + '" style="width:' + pct + '%"></div></div>' +
        '</div>'
      );
    }).join("");
  }

  window.MyGym.Charts = {
    buildLineSvg: buildLineSvg,
    buildRingSvg: buildRingSvg,
    renderMuscleVolumeBars: renderMuscleVolumeBars
  };
})();
