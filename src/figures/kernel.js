/* Study-C-verified Distill.pub v2 figure kernel + Institute Black dark relight.
 *
 * Draws in CSS pixels with a devicePixelRatio backing store so a 12px label
 * reads as 12 CSS px at every viewport width. Uses Distill's 5-tier SVG/Canvas
 * stroke ladder (0.8 / 1.0 / 1.5 / 2.0 / 3.0px) and empirical data palettes
 * verified in taste/distill-synthesis/COMPARISON.md.
 */
(function (global) {
  var Plot = {};

  /* Institute Black dark-mode relight (semantic roles unchanged, zero markup fork) */
  Plot.COLOR_DARK = {
    system: '#34d399',
    counter: '#f87171',
    reference: '#f1efe8',
    signal: '#f1efe8',
    accent: '#7ee2b8',
    ink: 'rgba(241, 239, 232, 0.94)',
    muted: 'rgba(241, 239, 232, 0.68)',
    tick: 'rgba(241, 239, 232, 0.58)',
    rule: '#404040',
    grid: '#2a2a2a',
    stage: '#000000',
    paper: 'rgba(0, 0, 0, 0)'
  };

  /* Study-C verified per-domain scientific data palettes (COMPARISON.md C10) */
  Plot.COLOR = Plot.COLOR_DARK;

  Plot.isDark = function () {
    return !!(global.document && global.document.documentElement &&
      global.document.documentElement.dataset &&
      global.document.documentElement.dataset.theme === 'dark');
  };

  Plot.applyTheme = function () {
    Plot.COLOR = Plot.COLOR_DARK; /* dark-only build: COLOR_LIGHT was identical */
  };

  /* Minimum 12px floor enforced across all viewports. */
  Plot.SIZE = { tick: 12, label: 13, claim: 14, title: 15, min: 12 };

  /* Distill 5-tier SVG/Canvas stroke ladder (COMPARISON.md M8) */
  Plot.LINE = { contour: 0.8, hair: 1, guide: 1.5, data: 2, halo: 3 };

  /* Authentic Distill v2 zero-webfont OS stacks (COMPARISON.md T1, T2) */
  Plot.FONT = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  Plot.MONO = "Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', ui-monospace, monospace";

  Plot.reducedMotion = function () {
    return !!(global.matchMedia &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  /* Exact cubic-bezier(0.23, 1, 0.32, 1) strong ease-out solved by bisection. */
  Plot.easeOut = function (t) {
    t = Math.max(0, Math.min(1, t));
    if (t === 0 || t === 1) return t;
    var lo = 0, hi = 1, u = t, x, i;
    for (i = 0; i < 24; i++) {
      u = (lo + hi) / 2;
      x = 3 * (1 - u) * (1 - u) * u * 0.23 +
        3 * (1 - u) * u * u * 0.32 + u * u * u;
      if (x < t) lo = u; else hi = u;
    }
    return 3 * u - 3 * u * u + u * u * u;
  };

  /* ---- Canvas lifecycle -------------------------------------------------- */

  Plot.figure = function (canvas, options) {
    var opts = options || {};
    var drawFn = opts.draw;
    var frame = null;
    var lastWidth = 0;
    var lastHeight = 0;
    var disposed = false;

    var attrW = parseFloat(canvas.getAttribute('width')) || 0;
    var attrH = parseFloat(canvas.getAttribute('height')) || 0;
    var designRatio = attrW > 0 && attrH > 0 ? attrH / attrW : 0.44;

    function measure() {
      var cssWidth = canvas.clientWidth || canvas.getBoundingClientRect().width;
      if (cssWidth < 40) return null;
      var cssHeight;
      if (typeof opts.height === 'function') cssHeight = opts.height(cssWidth);
      else if (typeof opts.height === 'number') cssHeight = opts.height;
      else cssHeight = Math.max(240, Math.min(460, cssWidth * designRatio));
      return { w: Math.round(cssWidth), h: Math.round(cssHeight) };
    }

    function paint() {
      frame = null;
      if (disposed) return;
      var size = measure();
      if (!size) return;
      var dpr = global.devicePixelRatio || 1;
      var deviceW = Math.round(size.w * dpr);
      var deviceH = Math.round(size.h * dpr);

      if (deviceW !== canvas.width || deviceH !== canvas.height) {
        canvas.width = deviceW;
        canvas.height = deviceH;
      }
      canvas.style.height = size.h + 'px';

      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      Plot.applyTheme();
      /* Clear first: paper is transparent now (graph-paper stage shows through),
         and a transparent fillRect does not erase the previous frame. */
      ctx.clearRect(0, 0, size.w, size.h);
      ctx.fillStyle = Plot.COLOR.paper;
      ctx.fillRect(0, 0, size.w, size.h);

      var g = { ctx: ctx, w: size.w, h: size.h, dpr: dpr, canvas: canvas };
      Plot.__canvasSize = { w: size.w, h: size.h };
      canvas.__figureOverflow = [];
      canvas.__figureTexts = [];
      lastWidth = size.w;
      lastHeight = size.h;

      /* Flat plate: no dot texture, no glow pass. Contrast carries the figure. */
      if (drawFn) drawFn(g);
    }

    var ro = null;
    var api = {
      redraw: function () {
        if (!disposed && frame === null) frame = global.requestAnimationFrame(paint);
      },
      dispose: function () {
        disposed = true;
        if (frame !== null) {
          global.cancelAnimationFrame(frame);
          frame = null;
        }
        if (ro) ro.disconnect();
        else global.removeEventListener('resize', api.redraw);
      },
    };

    if (global.ResizeObserver) {
      ro = new ResizeObserver(function (entries) {
        var w = Math.round(entries[0].contentRect.width);
        var h = typeof opts.height === 'function' ? Math.round(opts.height(w)) : lastHeight;
        if (w === lastWidth && h === lastHeight) return;
        api.redraw();
      });
      ro.observe(canvas);
    } else {
      global.addEventListener('resize', api.redraw);
    }

    /* Paint synchronously when layout is already known so zero blank frames occur. */
    paint();
    if (lastWidth === 0) api.redraw();
    return api;
  };

  /* ---- Text & Collision-Free Direct Labels ------------------------------- */

  Plot.__bounds = false;

  /* Light ink over coloured ground behaves like light: glyphs are added to
     the background (canvas equivalent of mix-blend-mode: plus-lighter)
     instead of alpha-mixed over it, which turns muddy. Dark ink (stage on a
     light fill) stays source-over so it cannot vanish. */
  Plot.isLightInk = function (color) {
    var rgb = Plot._rgb(color);
    var luma = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
    return luma > 0.2;
  };

  Plot.text = function (ctx, str, x, y, o) {
    o = o || {};
    var size = Math.max(Plot.SIZE.min, o.size || Plot.SIZE.label);
    var weight = o.weight || 500;
    if (Plot.isDark()) weight = Math.max(weight, 500);
    ctx.save();
    ctx.font = weight + ' ' + size + 'px ' + (o.font || Plot.FONT);
    ctx.fillStyle = o.color || Plot.COLOR.muted;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'middle';
    /* Halo: knock a stage-coloured gutter around the glyphs before filling.
       Labels may then sit on a curve without either becoming unreadable.
       The knockout stays source-over; only the fill adds light. */
    if (o.halo) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = o.haloColor || Plot.COLOR.stage || '#000000';
      ctx.lineWidth = o.haloWidth || 3.5;
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeText(str, x, y);
    }
    ctx.globalCompositeOperation = Plot.isLightInk(ctx.fillStyle) ? 'lighter' : 'source-over';
    ctx.fillText(str, x, y);
    /* Width is only consumed by the bounds collector; skip the measure in production. */
    var width = Plot.__bounds ? ctx.measureText(str).width : 0;
    if (Plot.__bounds && ctx.canvas && Math.abs(ctx.getTransform().b) < 0.001 && Math.abs(ctx.getTransform().c) < 0.001) {
      var dims = Plot.__canvasSize || { w: ctx.canvas.width, h: ctx.canvas.height };
      var alignMode = o.align || 'left';
      var baselineMode = o.baseline || 'middle';
      var boxLeft = alignMode === 'right' ? x - width : alignMode === 'center' ? x - width / 2 : x;
      var boxTop = baselineMode === 'top' ? y : baselineMode === 'bottom' ? y - size : y - size / 2;
      var outside = boxLeft < -1 || boxLeft + width > dims.w + 1 ||
        boxTop < -1 || boxTop + size > dims.h + 1;
      var entry = {
        text: str,
        left: Math.round(boxLeft),
        top: Math.round(boxTop),
        right: Math.round(boxLeft + width),
        bottom: Math.round(boxTop + size),
        canvas: { w: dims.w, h: dims.h }
      };
      var texts = ctx.canvas.__figureTexts || (ctx.canvas.__figureTexts = []);
      if (texts.length < 80) texts.push(entry);
      if (outside) {
        var list = ctx.canvas.__figureOverflow || (ctx.canvas.__figureOverflow = []);
        if (list.length < 12) list.push(entry);
      }
    }
    ctx.restore();
    return width;
  };

  /* Ellipsis that never mutates the caller's string and never returns '…' alone. */
  Plot.ellipsis = function (ctx, str, maxWidth, size, weight, font) {
    ctx.save();
    ctx.font = (weight || 500) + ' ' + Math.max(Plot.SIZE.min, size || Plot.SIZE.label) +
      'px ' + (font || Plot.FONT);
    if (ctx.measureText(str).width <= maxWidth) { ctx.restore(); return str; }
    var lo = 0;
    var hi = str.length;
    while (lo < hi) {
      var mid = Math.ceil((lo + hi) / 2);
      if (ctx.measureText(str.slice(0, mid) + '…').width <= maxWidth) lo = mid;
      else hi = mid - 1;
    }
    ctx.restore();
    return lo > 0 ? str.slice(0, lo) + '…' : '';
  };

  Plot.measure = function (ctx, str, size, weight, font) {
    ctx.save();
    ctx.font = (weight || 500) + ' ' + Math.max(Plot.SIZE.min, size || Plot.SIZE.label) +
      'px ' + (font || Plot.FONT);
    var w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  };

  Plot.tint = function (base, t, alpha) {
    var rgb = Plot._rgb(base);
    var a = alpha == null ? 0.08 + 0.62 * Math.max(0, Math.min(1, t)) : alpha;
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a.toFixed(3) + ')';
  };

  Plot._rgb = function (hex) {
    if (typeof hex === 'string' && hex.indexOf('rgb') === 0) {
      var parts = hex.match(/[\d.]+/g) || [];
      return [
        Math.round(parseFloat(parts[0] || '0')),
        Math.round(parseFloat(parts[1] || '0')),
        Math.round(parseFloat(parts[2] || '0'))
      ];
    }
    var h = String(hex).replace('#', '');
    var short = h.length === 3;
    var pair = function (i) {
      var s = short ? h[i] + h[i] : h.slice(i * 2, i * 2 + 2);
      var v = parseInt(s, 16);
      return Number.isFinite(v) ? v : 0;
    };
    return [pair(0), pair(1), pair(2)];
  };

  Plot.fit = function (g, o) {
    var box = o.box || { x: 0, y: 0, w: g.w, h: g.h };
    var x0 = o.x[0], x1 = o.x[1], y0 = o.y[0], y1 = o.y[1];
    var kx = box.w / (x1 - x0), ky = box.h / (y1 - y0);
    var k = Math.min(kx, ky);
    var fill = o.fill === true;
    var sx = fill ? kx : k, sy = fill ? ky : k;
    var padX = (box.w - sx * (x1 - x0)) / 2;
    var padY = (box.h - sy * (y1 - y0)) / 2;
    var yUp = o.yUp !== false;
    var x = function (v) { return box.x + padX + (v - x0) * sx; };
    var y = yUp
      ? function (v) { return box.y + box.h - padY - (v - y0) * sy; }
      : function (v) { return box.y + padY + (v - y0) * sy; };
    var invX = function (px) { return x0 + (px - box.x - padX) / sx; };
    var invY = yUp
      ? function (py) { return y0 + (box.y + box.h - padY - py) / sy; }
      : function (py) { return y0 + (py - box.y - padY) / sy; };
    return { x: x, y: y, invX: invX, invY: invY, k: k, box: box };
  };

  Plot.ticks = function (min, max, count) {
    var span = max - min;
    if (!(span > 0)) return [min];
    var raw = span / Math.max(1, count || 4);
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / mag;
    var step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
    var out = [];
    var start = Math.ceil(min / step) * step;
    for (var v = start; v <= max + step * 1e-6; v += step) {
      out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toFixed(10));
    }
    return out;
  };

  Plot.fmt = function (v, step) {
    if (Math.abs(v) < 1e-9) return '0';
    var s = step == null ? null : (Math.abs(step) < 1 ? Math.min(3, -Math.floor(Math.log(Math.abs(step)) / Math.LN10)) : 0);
    return s == null ? String(+v.toPrecision(3)) : v.toFixed(s);
  };

  Plot.axes = function (g, o) {
    var ctx = g.ctx;
    var box = o.box || { x: 48, y: 24, w: g.w - 72, h: g.h - 62 };
    var p = Plot.fit(g, { box: box, x: o.x, y: o.y, yUp: o.yUp, fill: o.fill });
    var xt = Plot.ticks(o.x[0], o.x[1], o.xTicks || 4);
    var yt = Plot.ticks(o.y[0], o.y[1], o.yTicks || 4);
    var xLabel = o.xLabel || '';
    var yLabel = o.yLabel || '';

    var left = Math.min(p.x(o.x[0]), p.x(o.x[1]));
    var right = Math.max(p.x(o.x[0]), p.x(o.x[1]));
    var top = Math.min(p.y(o.y[0]), p.y(o.y[1]));
    var bottom = Math.max(p.y(o.y[0]), p.y(o.y[1]));
    p.frame = { left: left, right: right, top: top, bottom: bottom };

    ctx.save();
    if (o.grid === true) {
      ctx.strokeStyle = Plot.COLOR.grid;
      ctx.lineWidth = Plot.LINE.contour;
      xt.forEach(function (v) {
        var px = Math.round(p.x(v)) + 0.5;
        ctx.beginPath(); ctx.moveTo(px, top); ctx.lineTo(px, bottom); ctx.stroke();
      });
      yt.forEach(function (v) {
        var py = Math.round(p.y(v)) + 0.5;
        ctx.beginPath(); ctx.moveTo(left, py); ctx.lineTo(right, py); ctx.stroke();
      });
    }

    ctx.strokeStyle = Plot.COLOR.rule;
    ctx.lineWidth = Plot.LINE.hair;
    ctx.beginPath();
    ctx.moveTo(left, Math.round(bottom) + 0.5);
    ctx.lineTo(right, Math.round(bottom) + 0.5);
    ctx.moveTo(Math.round(left) - 0.5, top);
    ctx.lineTo(Math.round(left) - 0.5, bottom);
    ctx.stroke();

    xt.forEach(function (v) {
      var px = Math.round(p.x(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(px, bottom); ctx.lineTo(px, bottom + 4); ctx.stroke();
    });
    yt.forEach(function (v) {
      var py = Math.round(p.y(v)) + 0.5;
      ctx.beginPath(); ctx.moveTo(left - 4, py); ctx.lineTo(left, py); ctx.stroke();
    });

    var xStep = xt.length > 1 ? Math.abs(xt[1] - xt[0]) : 1;
    var yStep = yt.length > 1 ? Math.abs(yt[1] - yt[0]) : 1;
    xt.forEach(function (v) {
      Plot.text(ctx, Plot.fmt(v, xStep), p.x(v), bottom + 9, {
        size: Plot.SIZE.tick, color: Plot.COLOR.tick, align: 'center', baseline: 'top', halo: true
      });
    });
    yt.forEach(function (v) {
      Plot.text(ctx, Plot.fmt(v, yStep), left - 7, p.y(v), {
        size: Plot.SIZE.tick, color: Plot.COLOR.tick, align: 'right', halo: true
      });
    });

    if (xLabel) {
      Plot.text(ctx, xLabel, right, g.h - 2, {
        size: Plot.SIZE.label, color: Plot.COLOR.muted, align: 'right', baseline: 'bottom'
      });
    }
    if (yLabel) {
      Plot.text(ctx, yLabel, left, Math.max(4, top - 16), {
        size: Plot.SIZE.label, color: Plot.COLOR.muted, align: 'left', baseline: 'top'
      });
    }

    ctx.restore();
    return p;
  };

  global.Plot = Plot;
})(globalThis);

export const Plot = globalThis.Plot;
