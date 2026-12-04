(function () {
  "use strict";

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function renderBarberPage(w, h, scale) {
    scale = scale || 2;
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * scale));
    c.height = Math.max(1, Math.round(h * scale));
    var x = c.getContext("2d");
    x.scale(scale, scale);

    var bg = x.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#1a1409");
    bg.addColorStop(1, "#0e0b06");
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);

    var pad = Math.round(w * 0.085);
    var poleW = Math.max(10, Math.round(w * 0.075));
    var poleH = Math.round(h * 0.23);
    var poleX = w - pad - poleW;
    var poleY = Math.round(h * 0.085);

    x.fillStyle = "#c9a35a";
    x.font = "600 " + Math.max(7, Math.round(w * 0.026)) + "px Manrope, sans-serif";
    x.textBaseline = "top";
    x.fillText("BARBER · MAROC", pad, pad);

    var ts = Math.max(16, Math.round(w * 0.088));
    x.fillStyle = "#e9dcc3";
    x.font = "400 " + ts + "px Fraunces, Georgia, serif";
    x.fillText("Salon", pad, Math.round(h * 0.135));
    x.fillText("Said Tergui", pad, Math.round(h * 0.135) + ts * 0.98);

    x.save();
    rr(x, poleX, poleY, poleW, poleH, poleW / 2);
    x.clip();
    x.fillStyle = "#e9dcc3";
    x.fillRect(poleX, poleY, poleW, poleH);
    var stripe = Math.max(6, Math.round(poleW * 0.7));
    var len = Math.hypot(poleW, poleH) * 2;
    x.save();
    x.translate(poleX, poleY);
    x.rotate(-Math.PI / 4);
    for (var i = -len; i < len; i += stripe * 3) {
      x.fillStyle = "#b3382c";
      x.fillRect(i, 0, stripe, len);
      x.fillStyle = "#2b4a8a";
      x.fillRect(i + stripe * 2, 0, stripe, len);
    }
    x.restore();
    x.restore();
    x.strokeStyle = "rgba(233,220,195,.25)";
    x.lineWidth = 1;
    rr(x, poleX + 0.5, poleY + 0.5, poleW - 1, poleH - 1, poleW / 2);
    x.stroke();

    var gy = h * 0.3, gh = h * 0.17, gw = (w - pad * 2 - 12) / 3;
    var tones = [["#5a3b1c", "#2a1a0c"], ["#7a5a2a", "#3b2a12"], ["#4a3a2e", "#1c140c"]];
    for (var g = 0; g < 3; g++) {
      var gx = pad + g * (gw + 6);
      var gr = x.createLinearGradient(gx, gy, gx + gw, gy + gh);
      gr.addColorStop(0, tones[g][0]);
      gr.addColorStop(1, tones[g][1]);
      x.fillStyle = gr;
      rr(x, gx, gy, gw, gh, 8);
      x.fill();
      x.fillStyle = "rgba(233,220,195,.55)";
      x.beginPath();
      x.arc(gx + gw / 2, gy + gh * 0.4, gw * 0.16, 0, Math.PI * 2);
      x.fill();
      rr(x, gx + gw * 0.25, gy + gh * 0.62, gw * 0.5, gh * 0.4, gw * 0.2);
      x.fill();
    }
    x.fillStyle = "#c9a35a";
    x.font = "600 " + Math.max(8, Math.round(w * 0.028)) + "px Manrope, sans-serif";
    x.textBaseline = "alphabetic";
    x.fillText("OUVERT 9H - 20H  |  LUN - SAM", pad, h * 0.5);

    var rows = [["Coupe", "30 DH"], ["Barbe", "20 DH"], ["Coupe + barbe", "45 DH"]];
    var rowTop = h * 0.55;
    var rowH = h * 0.085;
    var fs = Math.max(9, Math.round(w * 0.036));
    rows.forEach(function (r, k) {
      var y = rowTop + k * rowH;
      x.strokeStyle = "#3a2f1a";
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(pad, y + 0.5);
      x.lineTo(w - pad, y + 0.5);
      x.stroke();
      x.textBaseline = "middle";
      x.textAlign = "left";
      x.fillStyle = "#d9cbb0";
      x.font = "500 " + fs + "px Manrope, sans-serif";
      x.fillText(r[0], pad, y + rowH / 2);
      x.textAlign = "right";
      x.fillStyle = "#f1e6d3";
      x.fillText(r[1], w - pad, y + rowH / 2);
    });
    x.textAlign = "left";

    var bh = Math.max(32, Math.round(h * 0.072));
    var by = h - pad - bh;
    x.fillStyle = "#25d366";
    rr(x, pad, by, w - pad * 2, bh, bh / 2);
    x.fill();
    x.fillStyle = "#05230f";
    x.font = "700 " + Math.max(9, Math.round(w * 0.034)) + "px Manrope, sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText("WhatsApp", w / 2, by + bh / 2);
    x.textAlign = "left";
    return c;
  }

  function drawPixelated(srcCanvas, dstCtx, block, w, h) {
    if (block <= 2) {
      dstCtx.clearRect(0, 0, w, h);
      dstCtx.drawImage(srcCanvas, 0, 0, w, h);
      return;
    }
    var sw = srcCanvas.width;
    var sh = srcCanvas.height;
    var data = srcCanvas.getContext("2d").getImageData(0, 0, sw, sh).data;
    var b = Math.max(1, Math.round(block));
    var rx = sw / w;
    var ry = sh / h;
    dstCtx.clearRect(0, 0, w, h);
    for (var y = 0; y < h; y += b) {
      for (var x = 0; x < w; x += b) {
        var sx = Math.min(sw - 1, ((x + b / 2) * rx) | 0);
        var sy = Math.min(sh - 1, ((y + b / 2) * ry) | 0);
        var i = (sy * sw + sx) * 4;
        var a = data[i + 3];
        if (!a) continue;
        dstCtx.fillStyle = "rgba(" + data[i] + "," + data[i + 1] + "," + data[i + 2] + "," + (a / 255) + ")";
        dstCtx.fillRect(x, y, Math.min(b, w - x), Math.min(b, h - y));
      }
    }
  }

  function sizeCanvas(cv) {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    var r = cv.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width));
    var h = Math.max(1, Math.round(r.height));
    cv.width = Math.round(w * d);
    cv.height = Math.round(h * d);
    var ctx = cv.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { w: w, h: h, ctx: ctx, d: d };
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var heroCv = document.getElementById("heroPx");

  if (heroCv) {
    var HW = 0, HH = 0, hctx = null, hsrc = null;
    var hovering = false, mx = 0, my = 0, strength = 0, t0 = 0, resolved = false;

    function heroFit() {
      var s = sizeCanvas(heroCv);
      HW = s.w;
      HH = s.h;
      hctx = s.ctx;
      hsrc = renderBarberPage(HW, HH, 2);
      if (!t0) t0 = performance.now();
    }

    function heroPoint(e) {
      var r = heroCv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
      hovering = true;
    }

    heroFit();
    window.addEventListener("resize", heroFit);
    heroCv.addEventListener("pointermove", heroPoint);
    heroCv.addEventListener("pointerdown", heroPoint);
    heroCv.addEventListener("pointerleave", function () { hovering = false; });
    heroCv.addEventListener("pointercancel", function () { hovering = false; });

    function heroFrame(now) {
      if (!hctx || !hsrc) {
        requestAnimationFrame(heroFrame);
        return;
      }
      if (!resolved) {
        var p = Math.min(1, ((now - t0) + (+new URLSearchParams(location.search).get("t")||0) * 1000) / 3500);
        var e = 1 - Math.pow(1 - p, 3);
        drawPixelated(hsrc, hctx, 48 - 46 * e, HW, HH);
        if (p >= 1) resolved = true;
      } else {
        hctx.clearRect(0, 0, HW, HH);
        hctx.drawImage(hsrc, 0, 0, HW, HH);
      }

      var target = resolved && hovering && !reduced ? 1 : 0;
      strength += (target - strength) * 0.16;
      if (strength > 0.02 && resolved) {
        var sw = hsrc.width;
        var sh = hsrc.height;
        var rx = sw / HW;
        var ry = sh / HH;
        var rad = 70;
        var b = 10;
        var bx0 = Math.max(0, Math.floor((mx - rad) * rx));
        var by0 = Math.max(0, Math.floor((my - rad) * ry));
        var bx1 = Math.min(sw, Math.ceil((mx + rad) * rx));
        var by1 = Math.min(sh, Math.ceil((my + rad) * ry));
        var img = hsrc.getContext("2d").getImageData(bx0, by0, Math.max(1, bx1 - bx0), Math.max(1, by1 - by0));
        var id = img.data;
        var iw = img.width;
        hctx.save();
        hctx.globalAlpha = Math.min(1, strength);
        hctx.beginPath();
        hctx.arc(mx, my, rad, 0, Math.PI * 2);
        hctx.clip();
        var x0 = Math.floor((mx - rad) / b) * b;
        var y0 = Math.floor((my - rad) / b) * b;
        for (var y = y0; y < my + rad; y += b) {
          for (var x = x0; x < mx + rad; x += b) {
            var ccx = x + b / 2;
            var ccy = y + b / 2;
            var ddx = ccx - mx;
            var ddy = ccy - my;
            if (ddx * ddx + ddy * ddy > rad * rad) continue;
            var sx = Math.min(sw - 1, Math.max(0, Math.round(ccx * rx)));
            var sy = Math.min(sh - 1, Math.max(0, Math.round(ccy * ry)));
            var i = ((sy - by0) * iw + (sx - bx0)) * 4;
            hctx.fillStyle = "rgba(" + id[i] + "," + id[i + 1] + "," + id[i + 2] + "," + (id[i + 3] / 255) + ")";
            hctx.fillRect(x, y, Math.min(b, HW - x), Math.min(b, HH - y));
          }
        }
        hctx.restore();
      }
      requestAnimationFrame(heroFrame);
    }
    requestAnimationFrame(heroFrame);
  }

  var demoCv = document.getElementById("demoPx");
  var slider = document.getElementById("res");

  if (demoCv) {
    var DW = 0, DH = 0, dctx = null, dsrc = null;

    function demoDraw() {
      if (!dctx || !dsrc) return;
      var b = slider ? parseFloat(slider.value) : 18;
      if (isNaN(b)) b = 18;
      drawPixelated(dsrc, dctx, Math.max(2, Math.min(40, b)), DW, DH);
    }

    function demoFit() {
      var s = sizeCanvas(demoCv);
      DW = s.w;
      DH = s.h;
      dctx = s.ctx;
      dsrc = renderBarberPage(DW, DH, 2);
      demoDraw();
    }

    if (slider && !slider.value) slider.value = 18;
    demoFit();
    window.addEventListener("resize", demoFit);
    if (slider) {
      slider.addEventListener("input", demoDraw);
      slider.addEventListener("change", demoDraw);
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      window.dispatchEvent(new Event("resize"));
    });
  }
})();

if(location.search.includes('t=')){document.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')})}
