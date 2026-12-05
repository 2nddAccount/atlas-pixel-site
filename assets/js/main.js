(function(){
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fineCursor = !window.matchMedia("(pointer:coarse)").matches;
function $(s,c){return (c||document).querySelector(s)}
function $$(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function clamp(v,a,b){return Math.min(b,Math.max(a,v))}
function lerp(a,b,t){return a+(b-a)*t}
function rand(a,b){return a + Math.random()*(b-a)}

$("#year").textContent = new Date().getFullYear();

/* ============ toast ============ */
var toastT;
function toast(msg){
  $("#toastMsg").textContent = msg;
  $("#toast").classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(function(){ $("#toast").classList.remove("on"); }, 2600);
}

/* ============ pixel companion (living cursor buddy) ============ */
(function companion(){
  if(!fineCursor || reduced) return;
  var el = $("#companion"), bubble = $("#bubble");
  var x=-100,y=-100,tx=-100,ty=-100, ox=0, oy=0;
  var sayT = 0;
  document.body.classList.add("cursor-on");
  window.addEventListener("mousemove", function(e){
    if(e.clientX + e.clientY > 4 && !el.classList.contains("on")) el.classList.add("on");
    tx = e.clientX; ty = e.clientY;
  });
  // speech on hover of [data-companion]
  $$("[data-companion]").forEach(function(node){
    node.addEventListener("mouseenter", function(){
      var compMap = {ar:{"Discutons →":"لنتحدث →","Appel gratuit de 30 min":"مكالمة مجانية 30 دقيقة","Le bon stuff":"أفضل ما لدينا","Du code en direct":"كود مباشر","Sites sur mesure":"مواقع مخصصة","Landing pages":"صفحات هبوط","Scripts & bots":"سكربتات وبوتات","Suivi mensuel":"متابعة شهرية","À vous de jouer":"دورك الآن"},
      en:{"Discutons →":"Let's talk →","Appel gratuit de 30 min":"Free 30-min call","Le bon stuff":"The good stuff","Du code en direct":"This is live code","Sites sur mesure":"Custom sites","Landing pages":"Landing pages","Scripts & bots":"Scripts & bots","Suivi mensuel":"Ongoing care","À vous de jouer":"You're next"}};
    var rawC = node.getAttribute("data-companion");
    var mapC = compMap[currentLang];
    bubble.textContent = (mapC && mapC[rawC]) ? mapC[rawC] : rawC;
      clearTimeout(sayT);
      el.classList.add("say");
    });
    node.addEventListener("mouseleave", function(){
      clearTimeout(sayT);
      sayT = setTimeout(function(){ el.classList.remove("say"); }, 300);
    });
  });
  // duck when the cursor gets close to any logo so it never covers the mark
  var logos = $$(".logo").map(function(l){ return l; });
  function nearLogo(){
    // duck near any logo, near the menu button, or while the mobile menu is open
    if(document.body.classList.contains("menu-open")) return true;
    var spots = logos.concat($$("#menuBtn"));
    for(var i=0;i<spots.length;i++){
      var r = spots[i].getBoundingClientRect();
      if(r.width === 0) continue;
      if(tx > r.left - 44 && tx < r.right + 44 && ty > r.top - 44 && ty < r.bottom + 44) return true;
    }
    return false;
  }
  function tick(t){
    x = lerp(x, tx + 18, .12);
    y = lerp(y, ty + 20, .12);
    var bob = Math.sin(t/420)*2.4;
    var tilt = (tx-x)*0.04;
    el.classList.toggle("duck", nearLogo());
    el.style.transform = "translate("+x.toFixed(1)+"px,"+(y+bob).toFixed(1)+"px) rotate("+clamp(tilt,-10,10).toFixed(1)+"deg)";
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();

/* ============ pixel cursor trail ============ */
(function trail(){
  if(!fineCursor || reduced) return;
  var cv = $("#cursorTrail"), ctx = cv.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio||1, 2);
  var W,H, parts=[], last={x:0,y:0,has:false};
  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W*dpr; cv.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  window.addEventListener("resize", resize);
  var palette = ["#7b6cff","#00e5ff","#00ff9d","#ff4d8d","#ffc84d"];
  window.addEventListener("mousemove", function(e){
    var dx = e.clientX-last.x, dy = e.clientY-last.y;
    var dist = Math.hypot(dx,dy);
    if(last.has && dist > 18){
      parts.push({x:e.clientX, y:e.clientY, life:1, size: rand(3,6)|0, col: palette[Math.random()*palette.length|0]});
    }
    last = {x:e.clientX, y:e.clientY, has:true};
    if(parts.length > 90) parts.splice(0, parts.length-90);
  });
  function tick(){
    requestAnimationFrame(tick);
    ctx.clearRect(0,0,W,H);
    for(var i=parts.length-1;i>=0;i--){
      var p = parts[i];
      p.life -= .045;
      if(p.life <= 0){ parts.splice(i,1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x|0, p.y|0, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
  tick();
})();


/* ============ nav scroll state + progress ============ */
var nav = $("#nav"), prog = $("#progress");
function onScroll(){
  var st = window.scrollY || document.documentElement.scrollTop;
  var h = document.documentElement.scrollHeight - window.innerHeight;
  prog.style.width = (h>0 ? (st/h)*100 : 0)+"%";
  nav.classList.toggle("scrolled", st > 24);
}
window.addEventListener("scroll", onScroll, {passive:true});
onScroll();

/* ============ active nav ============ */
(function activeNav(){
  var sections = $$("section[id]");
  var links = $$(".nav-links a");
  var map = {};
  links.forEach(function(l){ map[l.getAttribute("href").slice(1)] = l; });
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        links.forEach(function(l){ l.classList.remove("active"); });
        var l = map[en.target.id];
        if(l) l.classList.add("active");
      }
    });
  }, {rootMargin:"-40% 0px -55% 0px"});
  sections.forEach(function(s){ obs.observe(s); });
})();

/* ============ mobile menu ============ */
(function menu(){
  var btn = $("#menuBtn"), mm = $("#mobileMenu");
  function close(){ document.body.classList.remove("menu-open"); btn.setAttribute("aria-expanded","false"); mm.setAttribute("aria-hidden","true"); }
  btn.addEventListener("click", function(){
    var open = document.body.classList.toggle("menu-open");
    btn.setAttribute("aria-expanded", open?"true":"false");
    mm.setAttribute("aria-hidden", open?"false":"true");
  });
  $$("a", mm).forEach(function(a){ a.addEventListener("click", close); });
  window.addEventListener("keydown", function(e){ if(e.key==="Escape") close(); });
})();

/* ============ reveal on scroll ============ */
(function reveals(){
  $$("[data-reveal]").forEach(function(el){
    var parent = el.parentElement;
    var sibs = Array.prototype.filter.call(parent.children, function(c){ return c.hasAttribute("data-reveal"); });
    var idx = sibs.indexOf(el);
    if(idx > 0) el.style.setProperty("--d", idx);
  });
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add("in"); obs.unobserve(en.target); }
    });
  }, {threshold:.1, rootMargin:"0px 0px -6% 0px"});
  $$("[data-reveal]").forEach(function(el){ obs.observe(el); });

  var sobs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add("in"); sobs.unobserve(en.target); }
    });
  }, {threshold:.25});
  $$(".reveal-lines").forEach(function(el){ sobs.observe(el); });
})();

/* ============ heading line-splitting ============ */
(function lines(){
  $$("[data-lines]").forEach(function(el){
    // keep a pristine copy of the original (French) markup for language restore
    if(!el.hasAttribute("data-fr-html")) el.setAttribute("data-fr-html", el.innerHTML);
    // wrap each line (split by <br>) in .rl masks, preserving <em>
    var html = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = html.map(function(seg){
      return '<span class="rl"><span>'+seg+'</span></span>';
    }).join("<br>");
  });
})();

/* ============ hero terminal: the living build ============ */
window.restartTerminal = function(lang){
  var body = $("#termBody");
  if(!body) return;
  if(body._timer){ clearTimeout(body._timer); body._timer = null; }
  body.innerHTML = '<div class="ln"><span class="term-cursor"></span></div>';
  var delays = [420,480,520,460,520,560,900];
  var lines = termLines(lang || currentLang);
  var script = lines.map(function(html, idx){ return {html: html, delay: delays[idx] || 500}; });
  var cursor = document.createElement("span");
  cursor.className = "term-cursor";
  var i = 0, timer;
  function typeLine(item, cb){
    var div = document.createElement("div");
    div.className = "ln";
    // typewriter over the text content while keeping HTML tags: simplest robust approach = reveal by chars on a temp node
    var tmp = document.createElement("div");
    tmp.innerHTML = item.html;
    var full = item.html;
    var len = tmp.textContent.length;
    var n = 0;
    div.innerHTML = "";
    div.appendChild(cursor);
    body.appendChild(div);
    function step(){
      n = Math.min(len, n + 3 + (Math.random()*3|0));
      // re-render progressively: slice the text content but keep tags — approximate by CSS clip
      div.innerHTML = full;
      div.style.clipPath = "inset(0 "+(100-(n/Math.max(len,1))*100)+"% 0 0)";
      if(n < len){ timer = setTimeout(step, 16); }
      else { div.style.clipPath = "none"; cb(); }
    }
    step();
  }
  function run(){
    if(i >= script.length){ return; }
    typeLine(script[i], function(){
      i++;
      if(i < script.length){ timer = setTimeout(run, script[i-1].delay); }
      else { body.appendChild(cursor); }
    });
  }
  if(reduced){
    script.forEach(function(s){ var d=document.createElement("div"); d.className="ln"; d.innerHTML=s.html; body.appendChild(d); });
    return;
  }
  body._timer = setTimeout(run, 900);
};
/* initial terminal start happens after i18n init (see initLang) */

/* ============ ticker duplicate for seamless loop ============ */
(function ticker(){
  var t = $("#ticker");
  if(t) t.innerHTML += t.innerHTML;
})();

/* ============ pixel lab ============ */
(function lab(){
  var cv = $("#labCanvas");
  if(!cv) return;
  var ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height, CELL = 6; // 80x50 grid
  ctx.fillStyle = "#060812"; ctx.fillRect(0,0,W,H);
  // faint grid
  ctx.strokeStyle = "rgba(255,255,255,.045)";
  ctx.lineWidth = 1;
  for(var gx=0; gx<W; gx+=CELL){ ctx.beginPath(); ctx.moveTo(gx+.5,0); ctx.lineTo(gx+.5,H); ctx.stroke(); }
  for(var gy=0; gy<H; gy+=CELL){ ctx.beginPath(); ctx.moveTo(0,gy+.5); ctx.lineTo(W,gy+.5); ctx.stroke(); }

  var palette = ["#7b6cff","#00e5ff","#00ff9d","#ff4d8d","#ffc84d","#eef0f6"];
  var swWrap = $("#swatches");
  var current = palette[0];
  palette.forEach(function(c,idx){
    var b = document.createElement("button");
    b.className = "swatch" + (idx===0 ? " on" : "");
    b.style.background = c;
    b.setAttribute("aria-label","color "+c);
    b.addEventListener("click", function(){
      current = c;
      $$(".swatch", swWrap).forEach(function(s){ s.classList.remove("on"); });
      b.classList.add("on");
      hintOff();
    });
    swWrap.appendChild(b);
  });
  var painted = {};
  var pxCount = $("#pxCount");
  var count = 0;
  function paint(e){
    var r = cv.getBoundingClientRect();
    var scaleX = W / r.width, scaleY = H / r.height;
    var x = Math.floor((e.clientX - r.left)*scaleX);
    var y = Math.floor((e.clientY - r.top)*scaleY);
    var cx = Math.floor(x/CELL), cy = Math.floor(y/CELL);
    var key = cx+","+cy;
    if(painted[key]) return;
    painted[key] = current;
    ctx.fillStyle = current;
    ctx.fillRect(cx*CELL+1, cy*CELL+1, CELL-1, CELL-1);
    count++; pxCount.textContent = count;
  }
  var drawing = false;
  cv.addEventListener("pointerdown", function(e){ drawing = true; cv.setPointerCapture(e.pointerId); paint(e); hintOff(); });
  cv.addEventListener("pointermove", function(e){ if(drawing) paint(e); });
  cv.addEventListener("pointerup", function(){ drawing = false; });
  cv.addEventListener("pointerleave", function(){ drawing = false; });

  var hint = $("#labHint");
  var hinted = false;
  function hintOff(){ if(!hinted){ hinted = true; hint && hint.classList.add("off"); } }

  // seed with a cute little sprite so the canvas is alive from the start
  (function seed(){
    var sprite = [
      "..1111..",
      ".111111.",
      "11.11.11",
      "11111111",
      ".111111.",
      "..1111..",
      "..1..1.."
    ];
    var ox = 30, oy = 18;
    sprite.forEach(function(row, ry){
      for(var rx=0; rx<row.length; rx++){
        if(row[rx] === "1"){
          var key = (ox+rx)+","+(oy+ry);
          if(!painted[key]){
            painted[key] = "#00e5ff";
            ctx.fillStyle = "#00e5ff";
            ctx.fillRect((ox+rx)*CELL+1, (oy+ry)*CELL+1, CELL-1, CELL-1);
          }
        }
      }
    });
  })();

  // animate: cycle palette colors through painted pixels
  var animOn = false, animT;
  $("#animBtn").addEventListener("click", function(){
    animOn = !animOn;
    this.classList.toggle("on", animOn);
    this.textContent = animOn ? "✦ ANIMATING" : "✦ ANIMATE";
    if(animOn){ animLoop(); } else { cancelAnimationFrame(animT); redrawStatic(); }
  });
  function redrawStatic(){
    ctx.fillStyle = "#060812"; ctx.fillRect(0,0,W,H);
    drawGrid();
    Object.keys(painted).forEach(function(k){
      var p = k.split(",");
      ctx.fillStyle = painted[k];
      ctx.fillRect(+p[0]*CELL+1, +p[1]*CELL+1, CELL-1, CELL-1);
    });
  }
  function drawGrid(){
    ctx.strokeStyle = "rgba(255,255,255,.045)";
    ctx.lineWidth = 1;
    for(var gx=0; gx<W; gx+=CELL){ ctx.beginPath(); ctx.moveTo(gx+.5,0); ctx.lineTo(gx+.5,H); ctx.stroke(); }
    for(var gy=0; gy<H; gy+=CELL){ ctx.beginPath(); ctx.moveTo(0,gy+.5); ctx.lineTo(W,gy+.5); ctx.stroke(); }
  }
  function animLoop(){
    var t0 = performance.now();
    function frame(t){
      animT = requestAnimationFrame(frame);
      var time = (t-t0)/1000;
      ctx.fillStyle = "#060812"; ctx.fillRect(0,0,W,H);
      drawGrid();
      Object.keys(painted).forEach(function(k){
        var p = k.split(",");
        var base = painted[k];
        var idx = palette.indexOf(base);
        var ph = Math.sin(time*2 + (+p[0])*.22 + (+p[1])*.31);
        var col = ph > .55 ? palette[(idx+2)%palette.length] : base;
        ctx.fillStyle = col;
        ctx.fillRect(+p[0]*CELL+1, +p[1]*CELL+1, CELL-1, CELL-1);
      });
    }
    animT = requestAnimationFrame(frame);
  }
  $("#clearBtn").addEventListener("click", function(){
    painted = {}; count = 0; pxCount.textContent = 0;
    animOn = false;
    var ab = $("#animBtn"); ab.classList.remove("on"); ab.textContent = "✦ ANIMATE";
    cancelAnimationFrame(animT);
    redrawStatic();
    hint.classList.remove("off"); hinted = false;
  });
})();

/* ============ pixel heart (process) ============ */
(function heart(){
  var canvas = $("#heartCanvas");
  if(!canvas) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio||1, 2);
  var MAP = [
    "011000000110",
    "111100001111",
    "111111111111",
    "111111111111",
    "011111111110",
    "001111111100",
    "000111111000",
    "000011110000",
    "000001100000",
    "000000000000"
  ];
  var COLS = 12, ROWS = MAP.length, W,H,cell;
  function resize(){
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    if(!W||!H) return;
    canvas.width = W*dpr; canvas.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cell = Math.min(W/COLS, H/ROWS);
  }
  resize();
  window.addEventListener("resize", resize);
  var COLORS = ["#7b6cff","#00e5ff","#ff4d8d","#00ff9d"];
  function drawStatic(){
    if(!W) return;
    ctx.clearRect(0,0,W,H);
    var ox = (W-COLS*cell)/2, oy = (H-ROWS*cell)/2;
    for(var ry=0;ry<ROWS;ry++){
      var row = MAP[ry]||"";
      for(var rx=0;rx<COLS;rx++){
        var on = row.charAt(rx)==="1";
        var x = ox+rx*cell+cell*.09, y = oy+ry*cell+cell*.09, s = cell*.82;
        if(on){ ctx.fillStyle = COLORS[(rx+ry)%COLORS.length]; ctx.fillRect(x,y,s,s); }
        else { ctx.globalAlpha=.08; ctx.fillStyle="#8b93ff"; ctx.fillRect(x+cell*.35,y+cell*.35,cell*.18,cell*.18); ctx.globalAlpha=1; }
      }
    }
  }
  if(reduced){ drawStatic(); return; }
  var heartSmall = window.matchMedia("(max-width: 768px)").matches;
  var hLast = 0;
  function frame(t){
    requestAnimationFrame(frame);
    if(!W) return;
    if(heartSmall && t - hLast < 33) return;
    hLast = t;
    var time = t/1000;
    ctx.clearRect(0,0,W,H);
    var ox = (W-COLS*cell)/2, oy = (H-ROWS*cell)/2;
    for(var ry=0;ry<ROWS;ry++){
      var row = MAP[ry]||"";
      for(var rx=0;rx<COLS;rx++){
        var on = row.charAt(rx)==="1";
        var x = ox+rx*cell+cell*.09, y = oy+ry*cell+cell*.09, s = cell*.82;
        if(on){
          var pulse = .7 + Math.sin(time*1.6 + (rx+ry)*.4)*.3;
          ctx.globalAlpha = pulse;
          ctx.fillStyle = COLORS[(rx*2+ry)%COLORS.length];
          ctx.fillRect(x,y,s,s);
          ctx.globalAlpha = 1;
        } else {
          ctx.globalAlpha = .07;
          ctx.fillStyle = "#8b93ff";
          ctx.fillRect(x+cell*.35,y+cell*.35,cell*.18,cell*.18);
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  requestAnimationFrame(frame);
})();

/* ============ steps activation ============ */
(function steps(){
  var steps = $$("[data-step]");
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        steps.forEach(function(s){ s.classList.remove("active"); });
        en.target.classList.add("active");
      }
    });
  }, {rootMargin:"-40% 0px -40% 0px"});
  steps.forEach(function(s){ obs.observe(s); });
  if(steps.length) steps[0].classList.add("active");
})();

/* ============ local time in Meknès ============ */
(function clock(){
  var el = $("#localTime");
  if(!el) return;
  function tick(){
    try{
      el.textContent = new Intl.DateTimeFormat("en-GB", {timeZone:"Africa/Casablanca", hour:"2-digit", minute:"2-digit"}).format(new Date());
    }catch(e){
      el.textContent = new Date().toLocaleTimeString().slice(0,5);
    }
  }
  tick();
  setInterval(tick, 30000);
})();

/* ============ contact form ============ */
(function form(){
  var f = $("#bookingForm");
  if(!f) return;
  function setErr(input, on){ input.closest(".field").classList.toggle("error", !!on); }
  $$("input,textarea", f).forEach(function(inp){
    inp.addEventListener("input", function(){ setErr(inp,false); });
  });
  f.addEventListener("submit", function(e){
    e.preventDefault();
    var name = $("#f-name"), email = $("#f-email"), msg = $("#f-msg");
    var ok = true;
    if(!name.value.trim()){ setErr(name,true); ok=false; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){ setErr(email,true); ok=false; }
    if(!msg.value.trim()){ setErr(msg,true); ok=false; }
    if(!ok) return;
    var data = {
      name: name.value.trim(),
      email: email.value.trim(),
      type: $("#f-type").value,
      budget: $("#f-budget").value,
      message: msg.value.trim()
    };
    var subject = "Project inquiry — " + data.type + " (" + data.budget + ")";
    var body = "Hi Atlas,\n\nMy name is " + data.name + ".\n\nProject type: " + data.type + "\nBudget: " + data.budget + "\n\nAbout the project:\n" + data.message + "\n\nReach me at: " + data.email + "\n";
    var mailto = "mailto:hello@atlaspixel.dev?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    f.style.display = "none";
    $("#formSuccess").classList.add("on");
    var first = data.name.split(" ")[0];
    var okT = {fr:"Prêt quand vous voulez, "+first+" !", ar:"جاهز متى شئت، "+first+"!", en:"Ready when you are, "+first+"!"};
    $("#successTitle").textContent = okT[currentLang] || okT.fr;
    setTimeout(function(){ window.location.href = mailto; }, 600);
    toast((I18N[currentLang]&&I18N[currentLang]["toast.mail"])||"Ouverture de votre app mail…");
  });
  $("#mailtoBtn").addEventListener("click", function(){
    window.location.href = "mailto:hello@atlaspixel.dev?subject=" + encodeURIComponent("Project inquiry — Atlas Pixel") + "&body=" + encodeURIComponent("Hi Atlas,\n\n");
  });
  $("#copyEmail").addEventListener("click", function(){
    var email = "hello@atlaspixel.dev";
    function done(){ toast((I18N[currentLang]&&I18N[currentLang]["toast.copy"])||"hello@atlaspixel.dev copié"); }
    function legacyCopy(){
      var ta = document.createElement("textarea");
      ta.value = email; document.body.appendChild(ta); ta.select();
      var ok = false;
      try{ ok = document.execCommand("copy"); }catch(e){}
      document.body.removeChild(ta);
      done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext){
      navigator.clipboard.writeText(email).then(done).catch(legacyCopy);
    } else {
      legacyCopy();
    }
    if(false){
      var ta = document.createElement("textarea");
      ta.value = email; document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); done(); }catch(e){}
      document.body.removeChild(ta);
    }
  });
})();


/* ============================================================
   LIVE FX — pixel rain · cursor glow · click bursts
   · scroll rail · float CTA · carousel dots · scroll energy
   ============================================================ */




/* ---------- CASE VIEWER (premium project previews) ---------- */
(function caseViewer(){
  var view = $("#caseView"); if(!view) return;
  var frame = $("#caseFrame"), loader = $("#cvLoader"), bar = $("#cvLoadBar"), pct = $("#cvLoadPct"),
      stepTxt = $("#cvLoadStep"), nameTxt = $("#cvLoadName"), urlTxt = $("#cvUrl"), openLink = $("#cvOpen"),
      backBtn = $("#cvBack");
  var current = null, lastFocus = null, statePushed = false;
  var timers = [];
  function clearTimers(){ timers.forEach(function(t){ clearTimeout(t); }); timers = []; }

  var NAMES = { "noir":{name:"NOIR",url:"atlaspixel.dev/cases/noir"}, "meridian":{name:"MERIDIAN",url:"atlaspixel.dev/cases/meridian"},
                "atlas-athletic":{name:"ATLAS ATHLETIC",url:"atlaspixel.dev/cases/atlas-athletic"}, "kite":{name:"KITE ACADEMY",url:"atlaspixel.dev/cases/kite"} };
  var CASE_STEPS = {
    fr:{noir:["préparation du service","dressage de la carte","allumage du four"],meridian:["connexion sécurisée","agrégation des positions","ouverture du dashboard"],"atlas-athletic":["chargement du fer","réglage du planning","échauffement"],kite:["assemblage des blocs","compilation du jeu","lancement"]},
    en:{noir:["prepping the service","plating the menu","lighting the fire"],meridian:["secure connection","aggregating positions","opening the dashboard"],"atlas-athletic":["loading the iron","setting the schedule","warming up"],kite:["stacking code blocks","compiling the game","launching"]},
    ar:{noir:["تحضير الخدمة","تنسيق القائمة","إشعال الفرن"],meridian:["اتصال آمن","تجميع المراكز","فتح لوحة التحكم"],"atlas-athletic":["تحميل الأثقال","ضبط الجدول","الإحماء"],kite:["تركيب المكعبات","تجميع اللعبة","الإطلاق"]}
  };

  function i18nCase(){
    var l = (typeof currentLang !== "undefined" && currentLang) || "fr";
    var map = {
      fr: {step:["chargement des pixels…","montage du design…","animation…","prêt — ouverture"]},
      en: {step:["loading pixels…","building the design…","wiring animations…","ready — opening"]},
      ar: {step:["جارٍ تحميل البكسلات…","تركيب التصميم…","تفعيل الحركات…","جاهز — افتح"]}
    };
    return map[l] || map.fr;
  }

  var CASE_PATHS = {"noir":"demos/noir/index.html","meridian":"demos/meridian/index.html","atlas-athletic":"demos/atlas-athletic/index.html","kite":"demos/kite/index.html"};

  function buildEmpty(){
    frame.removeAttribute("srcdoc");
    frame.removeAttribute("src");
    frame.classList.remove("on");
  }

  function runLoader(meta, done, langSteps){
    var p = 0, stepI = 0;
    var steps = i18nCase().step;
    bar.style.width = "0%"; pct.textContent = "0%";
    stepTxt.textContent = steps[0];
    loader.classList.remove("done");
    // staged progress: feels like a build, not a fake spinner
    var seq = [14, 32, 47, 58, 71, 84, 93, 100];
    seq.forEach(function(v, i){
      timers.push(setTimeout(function(){
        bar.style.width = v + "%";
        pct.textContent = v + "%";
        if(i === 2) stepTxt.textContent = steps[1];
        if(i === 4) stepTxt.textContent = steps[2];
        if(i === 6) stepTxt.textContent = steps[3];
        if(v === 100){
          timers.push(setTimeout(function(){
            loader.classList.add("done");
            frame.classList.add("on");
            view.classList.add("ready");
            done();
          }, 260));
        }
      }, 120 + i * 210));
    });
    // themed micro-steps under the bar
    (langSteps || (meta && meta.steps) || []).forEach(function(st, i){
      timers.push(setTimeout(function(){ stepTxt.textContent = st; }, 300 + i * 420));
    });
  }

  function open(key, fromCard){
    var casePath = CASE_PATHS[key];
    if(!casePath) return;
    current = key;
    lastFocus = document.activeElement;
    clearTimers();
    view.classList.add("open");
    view.classList.remove("ready");
    document.body.style.overflow = "hidden";
    var meta = NAMES[key] || {name:key.toUpperCase(), url:"atlaspixel.dev/cases/"+key};
    meta.steps = (CASE_STEPS[(typeof currentLang!=="undefined" && currentLang) || "fr"] || CASE_STEPS.fr)[key] || [];
    var langSteps = meta.steps;
    nameTxt.textContent = meta.name;
    urlTxt.textContent = meta.url;
    openLink.href = casePath;
    runLoader(meta, function(){
      frame.src = casePath;
    });
    // history so the phone back button closes the case
    try{ if(!statePushed){ history.pushState({caseOpen:key}, "", "#case-" + key); statePushed = true; } }catch(e){}
    timers.push(setTimeout(function(){ if(backBtn) backBtn.focus({preventScroll:true}); }, 60));
  }

  function close(){
    clearTimers();
    view.classList.remove("open");
    document.body.style.overflow = "";
    buildEmpty();
    current = null;
    if(lastFocus && lastFocus.focus) try{ lastFocus.focus({preventScroll:true}); }catch(e){}
    if(statePushed){
      statePushed = false;
      try{ if(history.state && history.state.caseOpen) history.back(); }catch(e){}
    }
  }

  $$(".work-card[data-case]").forEach(function(card){
    var key = card.getAttribute("data-case");
    card.addEventListener("click", function(e){ e.preventDefault(); open(key, card); });
    card.addEventListener("keydown", function(e){
      if(e.key === "Enter" || e.key === " "){ e.preventDefault(); open(key, card); }
    });
  });

  backBtn && backBtn.addEventListener("click", close);
  view.addEventListener("keydown", function(e){
    if(e.key === "Escape"){ e.stopPropagation(); close(); }
  });
  document.addEventListener("keydown", function(e){
    if(e.key === "Escape" && current) close();
  });
  /* Escape inside the iframe can't bubble to us — the case pages postMessage instead */
  window.addEventListener("message", function(ev){
    var d = ev && ev.data;
    if(d && typeof d === "object" && d.atlasCase === "close") close();
  });
  window.addEventListener("popstate", function(){
    if(current && !(history.state && history.state.caseOpen)){
      // browser back while a case is open → close it without pushing again
      clearTimers();
      view.classList.remove("open");
      document.body.style.overflow = "";
      buildEmpty();
      current = null;
      statePushed = false;
    }
  });
})();

/* ============ pixel cursor trail ============ */
(function trail(){
  if(!fineCursor || reduced) return;
  var cv = $("#cursorTrail"), ctx = cv.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio||1, 2);
  var W,H, parts=[], last={x:0,y:0,has:false};
  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W*dpr; cv.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  resize();
  window.addEventListener("resize", resize);
  var palette = ["#7b6cff","#00e5ff","#00ff9d","#ff4d8d","#ffc84d"];
  window.addEventListener("mousemove", function(e){
    var dx = e.clientX-last.x, dy = e.clientY-last.y;
    var dist = Math.hypot(dx,dy);
    if(last.has && dist > 18){
      parts.push({x:e.clientX, y:e.clientY, life:1, size: rand(3,6)|0, col: palette[Math.random()*palette.length|0]});
    }
    last = {x:e.clientX, y:e.clientY, has:true};
    if(parts.length > 90) parts.splice(0, parts.length-90);
  });
  function tick(){
    requestAnimationFrame(tick);
    ctx.clearRect(0,0,W,H);
    for(var i=parts.length-1;i>=0;i--){
      var p = parts[i];
      p.life -= .045;
      if(p.life <= 0){ parts.splice(i,1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.col;
      ctx.fillRect(p.x|0, p.y|0, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
  tick();
})();


/* ============ nav scroll state + progress ============ */
var nav = $("#nav"), prog = $("#progress");
function onScroll(){
  var st = window.scrollY || document.documentElement.scrollTop;
  var h = document.documentElement.scrollHeight - window.innerHeight;
  prog.style.width = (h>0 ? (st/h)*100 : 0)+"%";
  nav.classList.toggle("scrolled", st > 24);
}
window.addEventListener("scroll", onScroll, {passive:true});
onScroll();

/* ============ active nav ============ */
(function activeNav(){
  var sections = $$("section[id]");
  var links = $$(".nav-links a");
  var map = {};
  links.forEach(function(l){ map[l.getAttribute("href").slice(1)] = l; });
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        links.forEach(function(l){ l.classList.remove("active"); });
        var l = map[en.target.id];
        if(l) l.classList.add("active");
      }
    });
  }, {rootMargin:"-40% 0px -55% 0px"});
  sections.forEach(function(s){ obs.observe(s); });
})();

/* ============ mobile menu ============ */
(function menu(){
  var btn = $("#menuBtn"), mm = $("#mobileMenu");
  function close(){ document.body.classList.remove("menu-open"); btn.setAttribute("aria-expanded","false"); mm.setAttribute("aria-hidden","true"); }
  btn.addEventListener("click", function(){
    var open = document.body.classList.toggle("menu-open");
    btn.setAttribute("aria-expanded", open?"true":"false");
    mm.setAttribute("aria-hidden", open?"false":"true");
  });
  $$("a", mm).forEach(function(a){ a.addEventListener("click", close); });
  window.addEventListener("keydown", function(e){ if(e.key==="Escape") close(); });
})();

/* ============ reveal on scroll ============ */
(function reveals(){
  $$("[data-reveal]").forEach(function(el){
    var parent = el.parentElement;
    var sibs = Array.prototype.filter.call(parent.children, function(c){ return c.hasAttribute("data-reveal"); });
    var idx = sibs.indexOf(el);
    if(idx > 0) el.style.setProperty("--d", idx);
  });
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add("in"); obs.unobserve(en.target); }
    });
  }, {threshold:.1, rootMargin:"0px 0px -6% 0px"});
  $$("[data-reveal]").forEach(function(el){ obs.observe(el); });

  var sobs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add("in"); sobs.unobserve(en.target); }
    });
  }, {threshold:.25});
  $$(".reveal-lines").forEach(function(el){ sobs.observe(el); });
})();

/* ============ heading line-splitting ============ */
(function lines(){
  $$("[data-lines]").forEach(function(el){
    // keep a pristine copy of the original (French) markup for language restore
    if(!el.hasAttribute("data-fr-html")) el.setAttribute("data-fr-html", el.innerHTML);
    // wrap each line (split by <br>) in .rl masks, preserving <em>
    var html = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = html.map(function(seg){
      return '<span class="rl"><span>'+seg+'</span></span>';
    }).join("<br>");
  });
})();

/* ============ hero terminal: the living build ============ */
window.restartTerminal = function(lang){
  var body = $("#termBody");
  if(!body) return;
  if(body._timer){ clearTimeout(body._timer); body._timer = null; }
  body.innerHTML = '<div class="ln"><span class="term-cursor"></span></div>';
  var delays = [420,480,520,460,520,560,900];
  var lines = termLines();
  var script = lines.map(function(html, idx){ return {html: html, delay: delays[idx] || 500}; });
  var cursor = document.createElement("span");
  cursor.className = "term-cursor";
  var i = 0, timer;
  function typeLine(item, cb){
    var div = document.createElement("div");
    div.className = "ln";
    // typewriter over the text content while keeping HTML tags: simplest robust approach = reveal by chars on a temp node
    var tmp = document.createElement("div");
    tmp.innerHTML = item.html;
    var full = item.html;
    var len = tmp.textContent.length;
    var n = 0;
    div.innerHTML = "";
    div.appendChild(cursor);
    body.appendChild(div);
    function step(){
      n = Math.min(len, n + 3 + (Math.random()*3|0));
      // re-render progressively: slice the text content but keep tags — approximate by CSS clip
      div.innerHTML = full;
      div.style.clipPath = "inset(0 "+(100-(n/Math.max(len,1))*100)+"% 0 0)";
      if(n < len){ timer = setTimeout(step, 16); }
      else { div.style.clipPath = "none"; cb(); }
    }
    step();
  }
  function run(){
    if(i >= script.length){ return; }
    typeLine(script[i], function(){
      i++;
      if(i < script.length){ timer = setTimeout(run, script[i-1].delay); }
      else { body.appendChild(cursor); }
    });
  }
  if(reduced){
    script.forEach(function(s){ var d=document.createElement("div"); d.className="ln"; d.innerHTML=s.html; body.appendChild(d); });
    return;
  }
  body._timer = setTimeout(run, 900);
};
/* initial terminal start happens after i18n init (see initLang) */

/* ============ ticker duplicate for seamless loop ============ */
(function ticker(){
  var t = $("#ticker");
  if(t) t.innerHTML += t.innerHTML;
})();

/* ============ pixel lab ============ */
(function lab(){
  var cv = $("#labCanvas");
  if(!cv) return;
  var ctx = cv.getContext("2d");
  var W = cv.width, H = cv.height, CELL = 6; // 80x50 grid
  ctx.fillStyle = "#060812"; ctx.fillRect(0,0,W,H);
  // faint grid
  ctx.strokeStyle = "rgba(255,255,255,.045)";
  ctx.lineWidth = 1;
  for(var gx=0; gx<W; gx+=CELL){ ctx.beginPath(); ctx.moveTo(gx+.5,0); ctx.lineTo(gx+.5,H); ctx.stroke(); }
  for(var gy=0; gy<H; gy+=CELL){ ctx.beginPath(); ctx.moveTo(0,gy+.5); ctx.lineTo(W,gy+.5); ctx.stroke(); }

  var palette = ["#7b6cff","#00e5ff","#00ff9d","#ff4d8d","#ffc84d","#eef0f6"];
  var swWrap = $("#swatches");
  var current = palette[0];
  palette.forEach(function(c,idx){
    var b = document.createElement("button");
    b.className = "swatch" + (idx===0 ? " on" : "");
    b.style.background = c;
    b.setAttribute("aria-label","color "+c);
    b.addEventListener("click", function(){
      current = c;
      $$(".swatch", swWrap).forEach(function(s){ s.classList.remove("on"); });
      b.classList.add("on");
      hintOff();
    });
    swWrap.appendChild(b);
  });
  var painted = {};
  var pxCount = $("#pxCount");
  var count = 0;
  function paint(e){
    var r = cv.getBoundingClientRect();
    var scaleX = W / r.width, scaleY = H / r.height;
    var x = Math.floor((e.clientX - r.left)*scaleX);
    var y = Math.floor((e.clientY - r.top)*scaleY);
    var cx = Math.floor(x/CELL), cy = Math.floor(y/CELL);
    var key = cx+","+cy;
    if(painted[key]) return;
    painted[key] = current;
    ctx.fillStyle = current;
    ctx.fillRect(cx*CELL+1, cy*CELL+1, CELL-1, CELL-1);
    count++; pxCount.textContent = count;
  }
  var drawing = false;
  cv.addEventListener("pointerdown", function(e){ drawing = true; cv.setPointerCapture(e.pointerId); paint(e); hintOff(); });
  cv.addEventListener("pointermove", function(e){ if(drawing) paint(e); });
  cv.addEventListener("pointerup", function(){ drawing = false; });
  cv.addEventListener("pointerleave", function(){ drawing = false; });

  var hint = $("#labHint");
  var hinted = false;
  function hintOff(){ if(!hinted){ hinted = true; hint && hint.classList.add("off"); } }

  // seed with a cute little sprite so the canvas is alive from the start
  (function seed(){
    var sprite = [
      "..1111..",
      ".111111.",
      "11.11.11",
      "11111111",
      ".111111.",
      "..1111..",
      "..1..1.."
    ];
    var ox = 30, oy = 18;
    sprite.forEach(function(row, ry){
      for(var rx=0; rx<row.length; rx++){
        if(row[rx] === "1"){
          var key = (ox+rx)+","+(oy+ry);
          if(!painted[key]){
            painted[key] = "#00e5ff";
            ctx.fillStyle = "#00e5ff";
            ctx.fillRect((ox+rx)*CELL+1, (oy+ry)*CELL+1, CELL-1, CELL-1);
          }
        }
      }
    });
  })();

  // animate: cycle palette colors through painted pixels
  var animOn = false, animT;
  $("#animBtn").addEventListener("click", function(){
    animOn = !animOn;
    this.classList.toggle("on", animOn);
    this.textContent = animOn ? "✦ ANIMATING" : "✦ ANIMATE";
    if(animOn){ animLoop(); } else { cancelAnimationFrame(animT); redrawStatic(); }
  });
  function redrawStatic(){
    ctx.fillStyle = "#060812"; ctx.fillRect(0,0,W,H);
    drawGrid();
    Object.keys(painted).forEach(function(k){
      var p = k.split(",");
      ctx.fillStyle = painted[k];
      ctx.fillRect(+p[0]*CELL+1, +p[1]*CELL+1, CELL-1, CELL-1);
    });
  }
  function drawGrid(){
    ctx.strokeStyle = "rgba(255,255,255,.045)";
    ctx.lineWidth = 1;
    for(var gx=0; gx<W; gx+=CELL){ ctx.beginPath(); ctx.moveTo(gx+.5,0); ctx.lineTo(gx+.5,H); ctx.stroke(); }
    for(var gy=0; gy<H; gy+=CELL){ ctx.beginPath(); ctx.moveTo(0,gy+.5); ctx.lineTo(W,gy+.5); ctx.stroke(); }
  }
  function animLoop(){
    var t0 = performance.now();
    function frame(t){
      animT = requestAnimationFrame(frame);
      var time = (t-t0)/1000;
      ctx.fillStyle = "#060812"; ctx.fillRect(0,0,W,H);
      drawGrid();
      Object.keys(painted).forEach(function(k){
        var p = k.split(",");
        var base = painted[k];
        var idx = palette.indexOf(base);
        var ph = Math.sin(time*2 + (+p[0])*.22 + (+p[1])*.31);
        var col = ph > .55 ? palette[(idx+2)%palette.length] : base;
        ctx.fillStyle = col;
        ctx.fillRect(+p[0]*CELL+1, +p[1]*CELL+1, CELL-1, CELL-1);
      });
    }
    animT = requestAnimationFrame(frame);
  }
  $("#clearBtn").addEventListener("click", function(){
    painted = {}; count = 0; pxCount.textContent = 0;
    animOn = false;
    var ab = $("#animBtn"); ab.classList.remove("on"); ab.textContent = "✦ ANIMATE";
    cancelAnimationFrame(animT);
    redrawStatic();
    hint.classList.remove("off"); hinted = false;
  });
})();

/* ============ pixel heart (process) ============ */
(function heart(){
  var canvas = $("#heartCanvas");
  if(!canvas) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio||1, 2);
  var MAP = [
    "011000000110",
    "111100001111",
    "111111111111",
    "111111111111",
    "011111111110",
    "001111111100",
    "000111111000",
    "000011110000",
    "000001100000",
    "000000000000"
  ];
  var COLS = 12, ROWS = MAP.length, W,H,cell;
  function resize(){
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    if(!W||!H) return;
    canvas.width = W*dpr; canvas.height = H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    cell = Math.min(W/COLS, H/ROWS);
  }
  resize();
  window.addEventListener("resize", resize);
  var COLORS = ["#7b6cff","#00e5ff","#ff4d8d","#00ff9d"];
  function drawStatic(){
    if(!W) return;
    ctx.clearRect(0,0,W,H);
    var ox = (W-COLS*cell)/2, oy = (H-ROWS*cell)/2;
    for(var ry=0;ry<ROWS;ry++){
      var row = MAP[ry]||"";
      for(var rx=0;rx<COLS;rx++){
        var on = row.charAt(rx)==="1";
        var x = ox+rx*cell+cell*.09, y = oy+ry*cell+cell*.09, s = cell*.82;
        if(on){ ctx.fillStyle = COLORS[(rx+ry)%COLORS.length]; ctx.fillRect(x,y,s,s); }
        else { ctx.globalAlpha=.08; ctx.fillStyle="#8b93ff"; ctx.fillRect(x+cell*.35,y+cell*.35,cell*.18,cell*.18); ctx.globalAlpha=1; }
      }
    }
  }
  if(reduced){ drawStatic(); return; }
  var heartSmall = window.matchMedia("(max-width: 768px)").matches;
  var hLast = 0;
  function frame(t){
    requestAnimationFrame(frame);
    if(!W) return;
    if(heartSmall && t - hLast < 33) return;
    hLast = t;
    var time = t/1000;
    ctx.clearRect(0,0,W,H);
    var ox = (W-COLS*cell)/2, oy = (H-ROWS*cell)/2;
    for(var ry=0;ry<ROWS;ry++){
      var row = MAP[ry]||"";
      for(var rx=0;rx<COLS;rx++){
        var on = row.charAt(rx)==="1";
        var x = ox+rx*cell+cell*.09, y = oy+ry*cell+cell*.09, s = cell*.82;
        if(on){
          var pulse = .7 + Math.sin(time*1.6 + (rx+ry)*.4)*.3;
          ctx.globalAlpha = pulse;
          ctx.fillStyle = COLORS[(rx*2+ry)%COLORS.length];
          ctx.fillRect(x,y,s,s);
          ctx.globalAlpha = 1;
        } else {
          ctx.globalAlpha = .07;
          ctx.fillStyle = "#8b93ff";
          ctx.fillRect(x+cell*.35,y+cell*.35,cell*.18,cell*.18);
          ctx.globalAlpha = 1;
        }
      }
    }
  }
  requestAnimationFrame(frame);
})();

/* ============ steps activation ============ */
(function steps(){
  var steps = $$("[data-step]");
  var obs = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){
        steps.forEach(function(s){ s.classList.remove("active"); });
        en.target.classList.add("active");
      }
    });
  }, {rootMargin:"-40% 0px -40% 0px"});
  steps.forEach(function(s){ obs.observe(s); });
  if(steps.length) steps[0].classList.add("active");
})();

/* ============ local time in Meknès ============ */
(function clock(){
  var el = $("#localTime");
  if(!el) return;
  function tick(){
    try{
      el.textContent = new Intl.DateTimeFormat("en-GB", {timeZone:"Africa/Casablanca", hour:"2-digit", minute:"2-digit"}).format(new Date());
    }catch(e){
      el.textContent = new Date().toLocaleTimeString().slice(0,5);
    }
  }
  tick();
  setInterval(tick, 30000);
})();

/* ============ contact form ============ */
(function form(){
  var f = $("#bookingForm");
  if(!f) return;
  function setErr(input, on){ input.closest(".field").classList.toggle("error", !!on); }
  $$("input,textarea", f).forEach(function(inp){
    inp.addEventListener("input", function(){ setErr(inp,false); });
  });
  f.addEventListener("submit", function(e){
    e.preventDefault();
    var name = $("#f-name"), email = $("#f-email"), msg = $("#f-msg");
    var ok = true;
    if(!name.value.trim()){ setErr(name,true); ok=false; }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){ setErr(email,true); ok=false; }
    if(!msg.value.trim()){ setErr(msg,true); ok=false; }
    if(!ok) return;
    var data = {
      name: name.value.trim(),
      email: email.value.trim(),
      type: $("#f-type").value,
      budget: $("#f-budget").value,
      message: msg.value.trim()
    };
    var subject = "Project inquiry — " + data.type + " (" + data.budget + ")";
    var body = "Hi Atlas,\n\nMy name is " + data.name + ".\n\nProject type: " + data.type + "\nBudget: " + data.budget + "\n\nAbout the project:\n" + data.message + "\n\nReach me at: " + data.email + "\n";
    var mailto = "mailto:hello@atlaspixel.dev?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    f.style.display = "none";
    $("#formSuccess").classList.add("on");
    var first = data.name.split(" ")[0];
    var okT = {fr:"Prêt quand vous voulez, "+first+" !", ar:"جاهز متى شئت، "+first+"!", en:"Ready when you are, "+first+"!"};
    $("#successTitle").textContent = okT[currentLang] || okT.fr;
    setTimeout(function(){ window.location.href = mailto; }, 600);
    toast((I18N[currentLang]&&I18N[currentLang]["toast.mail"])||"Ouverture de votre app mail…");
  });
  $("#mailtoBtn").addEventListener("click", function(){
    window.location.href = "mailto:hello@atlaspixel.dev?subject=" + encodeURIComponent("Project inquiry — Atlas Pixel") + "&body=" + encodeURIComponent("Hi Atlas,\n\n");
  });
  $("#copyEmail").addEventListener("click", function(){
    var email = "hello@atlaspixel.dev";
    function done(){ toast((I18N[currentLang]&&I18N[currentLang]["toast.copy"])||"hello@atlaspixel.dev copié"); }
    function legacyCopy(){
      var ta = document.createElement("textarea");
      ta.value = email; document.body.appendChild(ta); ta.select();
      var ok = false;
      try{ ok = document.execCommand("copy"); }catch(e){}
      document.body.removeChild(ta);
      done();
    }
    if(navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext){
      navigator.clipboard.writeText(email).then(done).catch(legacyCopy);
    } else {
      legacyCopy();
    }
    if(false){
      var ta = document.createElement("textarea");
      ta.value = email; document.body.appendChild(ta); ta.select();
      try{ document.execCommand("copy"); done(); }catch(e){}
      document.body.removeChild(ta);
    }
  });
})();


/* ============================================================
   LIVE FX — pixel rain · cursor glow · click bursts
   · scroll rail · float CTA · carousel dots · scroll energy
   ============================================================ */


/* ---------- THE LIVING BACKGROUND (single canvas, 30/60fps adaptive) ---------- */
(function livingBackground(){
  var cv = $("#bgCanvas");
  if(!cv || reduced) return;
  var ctx = cv.getContext("2d", {alpha:true});
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var W = 0, H = 0;
  var isSmall = window.matchMedia("(max-width: 768px)").matches;
  var FRAME = isSmall ? 1000/30 : 1000/60;

  /* --- actors --- */
  var stars = [];     // ambient square dust (moves subtly, avoids cursor)
  var rain = [];      // falling pixel streaks (scroll-reactive)
  var blobA = {x:0.78, y:-0.05, r:0.62, c:"123,108,255", a:0.14, t:0};
  var blobB = {x:0.10, y:0.45, r:0.54, c:"0,229,255",  a:0.10, t:2.1};
  var blobC = {x:0.86, y:0.95, r:0.48, c:"255,77,141", a:0.08, t:4.2};
  var mouse = {x:-9999, y:-9999};
  var glow = {x:-9999, y:-9999, tx:-9999, ty:-9999};

  var CELL = isSmall ? 26 : 18;

  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr);
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(dpr,0,0,dpr,0,0);

    // ambient dust
    stars = [];
    var n = isSmall ? 26 : 70;
    for(var i=0;i<n;i++){
      stars.push({
        x: Math.random()*W, y: Math.random()*H,
        vx: rand(-0.14,0.14), vy: rand(-0.14,0.14),
        s: Math.random() < .2 ? 3 : 2,
        o: rand(.1,.34),
        c: Math.random() < .12 ? (Math.random()<.5 ? "#7b6cff" : "#00e5ff") : "#7e879c"
      });
    }
    // rain
    rain = [];
    var cols = Math.ceil(W / CELL);
    var density = isSmall ? 0.024 : 0.055;
    for(var c=0;c<cols;c++){
      if(Math.random() < density){
        rain.push({
          x: c*CELL, y: Math.random()*-H,
          len: 3 + (Math.random()*6|0),
          sp: 0.55 + Math.random()*1.5,
          col: ["rgba(123,108,255,.5)","rgba(0,229,255,.45)","rgba(0,255,157,.4)","rgba(255,77,141,.36)"][Math.random()*4|0]
        });
      }
    }
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("mousemove", function(e){
    mouse.x = e.clientX; mouse.y = e.clientY;
    glow.tx = e.clientX; glow.ty = e.clientY;
  }, {passive:true});
  window.addEventListener("mouseout", function(){ mouse.x = -9999; mouse.y = -9999; });

  /* scroll reactivity */
  var scrollBoost = 0;
  window.addEventListener("scroll", function(){ scrollBoost = Math.min(7, scrollBoost + 1); }, {passive:true});

  var running = true;
  document.addEventListener("visibilitychange", function(){ running = !document.hidden; });

  var last = 0;
  function frame(now){
    requestAnimationFrame(frame);
    if(!running) return;
    if(now - last < FRAME - 1) return;      // adaptive frame cap
    var dt = Math.min(48, now - last) / 16.7;
    last = now;
    var t = now / 1000;

    ctx.clearRect(0,0,W,H);

    /* 1. soft colour fields (the "aurora") */
    scrollBoost *= 0.94;
    var drift = Math.sin(t*0.05)*0.06;
    drawBlob(blobA, drift, t*0.11);
    drawBlob(blobB, -drift, t*0.09 + 1);
    drawBlob(blobC, drift*0.6, t*0.13 + 2);

    /* 2. cursor light (only with a fine pointer) */
    if(fineCursor){
      glow.x = lerp(glow.x, glow.tx, 0.10);
      glow.y = lerp(glow.y, glow.ty, 0.10);
      var gr = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, 300);
      gr.addColorStop(0, "rgba(123,108,255,.10)");
      gr.addColorStop(0.45, "rgba(0,229,255,.045)");
      gr.addColorStop(1, "rgba(0,229,255,0)");
      ctx.fillStyle = gr;
      ctx.fillRect(glow.x-300, glow.y-300, 600, 600);
    }

    /* 3. ambient dust */
    for(var i=0;i<stars.length;i++){
      var st = stars[i];
      st.x += st.vx*dt; st.y += st.vy*dt;
      var dx = st.x-mouse.x, dy = st.y-mouse.y;
      var d2 = dx*dx+dy*dy;
      if(d2 < 15000 && d2 > 1){                 // cursor repels dust
        var f = (15000-d2)/15000;
        st.x += dx/Math.sqrt(d2)*f*1.3*dt;
        st.y += dy/Math.sqrt(d2)*f*1.3*dt;
      }
      if(st.x<-8) st.x = W+8; if(st.x>W+8) st.x = -8;
      if(st.y<-8) st.y = H+8; if(st.y>H+8) st.y = -8;
      ctx.globalAlpha = st.o;
      ctx.fillStyle = st.c;
      ctx.fillRect(st.x|0, st.y|0, st.s, st.s);
    }
    ctx.globalAlpha = 1;

    /* 4. pixel rain — speeds up when scrolling */
    var mult = 1 + scrollBoost;
    for(var r=0;r<rain.length;r++){
      var d = rain[r];
      d.y += d.sp*mult*dt;
      if(d.y - d.len*CELL > H || Math.random() < 0.0012){
        d.y = -d.len*CELL - Math.random()*80;
        d.x = (Math.random()*(W/CELL)|0)*CELL;
        d.sp = 0.55 + Math.random()*1.5;
        d.len = 3 + (Math.random()*6|0);
      }
      ctx.fillStyle = d.col;
      for(var k=0;k<d.len;k++){
        var yy = d.y - k*CELL;
        if(yy < -CELL || yy > H) continue;
        ctx.globalAlpha = 1 - k/d.len;
        ctx.fillRect(d.x, yy, 3, 3);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawBlob(b, drift, phase){
    var cx = (b.x + Math.sin(phase)*0.02 + drift) * W;
    var cy = (b.y + Math.cos(phase*0.7)*0.02) * H;
    var r = b.r * Math.max(W,H) * 0.55;
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, "rgba("+b.c+","+b.a+")");
    g.addColorStop(0.55, "rgba("+b.c+","+(b.a*0.35).toFixed(3)+")");
    g.addColorStop(1, "rgba("+b.c+",0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx-r, cy-r, r*2, r*2);
  }

  requestAnimationFrame(frame);
})();

/* ---------- click / tap pixel bursts ---------- */
(function clickBurst(){
  var cv = $("#clickFx");
  if(!cv || reduced) return;
  var ctx = cv.getContext("2d");
  var dpr = 1;
  var W, H, parts = [];
  var PALETTE = ["#7b6cff","#00e5ff","#00ff9d","#ff4d8d","#ffc84d","#eef0f6"];
  function resize(){
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  function burst(cx, cy, n){
    for(var i = 0; i < n; i++){
      var ang = (Math.PI * 2 * i) / n + Math.random() * .6;
      var sp = 2.2 + Math.random() * 4.2;
      parts.push({
        x: cx, y: cy,
        vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
        life: 1, size: 3 + (Math.random() * 4 | 0),
        col: PALETTE[Math.random() * PALETTE.length | 0]
      });
    }
  }
  window.addEventListener("pointerdown", function(e){
    // bigger burst on touch taps
    burst(e.clientX, e.clientY, e.pointerType === "touch" ? 18 : 12);
  }, {passive:true});
  var wasEmpty = true;
  function tick(){
    requestAnimationFrame(tick);
    if(parts.length === 0 && wasEmpty) return;   // idle: skip all work
    wasEmpty = parts.length === 0;
    ctx.clearRect(0, 0, W, H);
    for(var i = parts.length - 1; i >= 0; i--){
      var pt = parts[i];
      pt.x += pt.vx; pt.y += pt.vy;
      pt.vx *= .96; pt.vy = pt.vy * .96 + .12;  // light gravity
      pt.life -= .028;
      if(pt.life <= 0){ parts.splice(i, 1); continue; }
      ctx.globalAlpha = pt.life;
      ctx.fillStyle = pt.col;
      ctx.fillRect(pt.x | 0, pt.y | 0, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;
  }
  tick();
})();

/* ---------- button ripple ---------- */
(function ripple(){
  if(reduced) return;
  $$(".btn, .nav-cta, #floatCta").forEach(function(btn){
    btn.addEventListener("pointerdown", function(e){
      var r = btn.getBoundingClientRect();
      var d = Math.max(r.width, r.height);
      var el = document.createElement("span");
      el.className = "ripple";
      el.style.width = el.style.height = d + "px";
      el.style.left = (e.clientX - r.left - d / 2) + "px";
      el.style.top = (e.clientY - r.top - d / 2) + "px";
      btn.appendChild(el);
      setTimeout(function(){ el.remove(); }, 650);
    }, {passive:true});
  });
})();

/* ---------- scroll rail (pixel ticks, clickable) ---------- */
(function scrollRail(){
  var rail = $("#scrollRail");
  if(!rail || reduced || !fineCursor) return;
  var sections = [
    ["hero", "Accueil"], ["services", "Services"], ["work", "Projets"],
    ["lab", "Lab"], ["process", "Méthode"], ["pricing", "Tarifs"],
    ["faq", "FAQ"], ["contact", "Contact"]
  ];
  var track = document.createElement("span");
  track.className = "rail-track";
  rail.appendChild(track);
  var fill = document.createElement("span");
  fill.className = "rail-fill";
  rail.appendChild(fill);
  var dots = [];
  sections.forEach(function(pair){
    var el = document.getElementById(pair[0]);
    if(!el) return;
    var b = document.createElement("button");
    b.className = "rail-dot";
    b.type = "button";
    b.setAttribute("aria-label", pair[1]);
    b.title = pair[1];
    b.addEventListener("click", function(){
      var top = el.getBoundingClientRect().top + window.scrollY - 82;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
    rail.appendChild(b);
    dots.push({el: el, dot: b});
  });
  function update(){
    var st = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    fill.style.height = (h > 0 ? (st / h) * 100 : 0) + "%";
    var mid = st + window.innerHeight * .45;
    var active = -1;
    dots.forEach(function(d, i){
      var top = d.el.offsetTop, bot = top + d.el.offsetHeight;
      if(mid >= top && mid < bot) active = i;
    });
    dots.forEach(function(d, i){ d.dot.classList.toggle("on", i === active); });
  }
  window.addEventListener("scroll", update, {passive:true});
  update();
})();

/* ---------- floating CTA (mobile) ---------- */
(function floatCta(){
  var cta = $("#floatCta");
  if(!cta) return;
  function update(){
    var st = window.scrollY || document.documentElement.scrollTop;
    var doc = document.documentElement.scrollHeight - window.innerHeight;
    var contactTop = (document.getElementById("contact") || {offsetTop: 1e9}).offsetTop - window.innerHeight;
    // show after the hero, hide when the contact section is in view
    cta.classList.toggle("show", st > window.innerHeight * .9 && st < contactTop);
  }
  window.addEventListener("scroll", update, {passive:true});
  update();
})();

/* ---------- carousel dots (mobile swipe affordance) ---------- */
(function carousels(){
  var pairs = [["priceCarousel","priceDots"]];
  pairs.forEach(function(pair){
    var wrap = document.getElementById(pair[0]);
    var dotsBox = document.getElementById(pair[1]);
    if(!wrap || !dotsBox) return;
    var cards = Array.prototype.slice.call(wrap.children).filter(function(c){ return c.nodeType === 1; });
    if(!cards.length) return;
    cards.forEach(function(c, i){
      var d = document.createElement("i");
      if(i === 0) d.className = "on";
      dotsBox.appendChild(d);
    });
    function onScroll(){
      var center = wrap.scrollLeft + wrap.clientWidth / 2;
      var best = 0, bestDist = 1e9;
      cards.forEach(function(c, i){
        var cc = c.offsetLeft + c.offsetWidth / 2;
        var dist = Math.abs(cc - center);
        if(dist < bestDist){ bestDist = dist; best = i; }
      });
      Array.prototype.forEach.call(dotsBox.children, function(d, i){
        d.classList.toggle("on", i === best);
      });
    }
    wrap.addEventListener("scroll", onScroll, {passive:true});
    onScroll();
  });
})();

/* ---------- scroll velocity energy ---------- */
(function scrollEnergy(){
  if(reduced) return;
  var lastY = window.scrollY, lastT = performance.now(), fastTimer;
  window.addEventListener("scroll", function(){
    var now = performance.now();
    var y = window.scrollY;
    var v = Math.abs(y - lastY) / Math.max(1, now - lastT) * 1000; // px/s
    lastY = y; lastT = now;
    if(v > 1400){
      document.body.classList.add("scrolling-fast");
      clearTimeout(fastTimer);
      fastTimer = setTimeout(function(){ document.body.classList.remove("scrolling-fast"); }, 420);
    }
  }, {passive:true});
})();

/* ---------- mobile: sticky nav hides on scroll down, returns on scroll up ---------- */
(function smartNav(){
  var nav = $("#nav");
  if(!nav) return;
  var lastY = 0, ticking = false;
  window.addEventListener("scroll", function(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(function(){
      var y = window.scrollY || document.documentElement.scrollTop;
      var goingDown = y > lastY;
      if(window.innerWidth <= 768){
        nav.style.transform = (goingDown && y > 300 && !document.body.classList.contains("menu-open")) ? "translateY(-110%)" : "translateY(0)";
        nav.style.transition = "transform .35s cubic-bezier(.22,.61,.2,1)";
      } else {
        nav.style.transform = "";
      }
      lastY = y;
      ticking = false;
    });
  }, {passive:true});
})();

/* ---------- hero depth parallax on scroll (all devices) ---------- */
(function heroDepth(){
  if(reduced) return;
  var term = $(".term-wrap"), copy = $(".hero-copy"), floor = $(".grid-floor");
  var ticking = false;
  window.addEventListener("scroll", function(){
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(function(){
      var y = window.scrollY || 0;
      if(y < window.innerHeight * 1.3){
        if(term) term.style.transform = "translateY(" + (y * 0.12) + "px)";
        if(copy) copy.style.transform = "translateY(" + (y * 0.05) + "px)";
        if(floor) floor.style.opacity = Math.max(0, 1 - y / (window.innerHeight * .8));
      }
      ticking = false;
    });
  }, {passive:true});
})();

/* ============================================================
   I18N — French (default, baked in) · Arabic (RTL) · English
   ============================================================ */
var I18N = {
  ar: {
    "nav.services":"الخدمات","nav.work":"أعمالنا","nav.lab":"المختبر","nav.process":"طريقتنا","nav.pricing":"الأسعار","nav.faq":"أسئلة","nav.cta":"احجز مكالمة","nav.contact":"اتصل","nav.foot":"مكناس، المغرب — نبني بحبّ",
    "hero.badge1":"الاستوديو","hero.badge2":"متصل","hero.badge3":"حجوزات الربع الأول 2026",
    "hero.t1":"نبني الويب،","hero.t2a":"بكسل","hero.t2b":"بـ","hero.t2c":"بكسل.","hero.t3":"مواقع تتحرك. سكربتات تفكر.",
    "hero.sub":"أطلس بكسل استوديو ويب مستقل للشركات الطموحة. <strong>تصميم، برمجة، أنيميشن وأتمتة</strong> — منفذة إلى آخر بكسل، ومسلَّمة لتكون حيّة.",
    "hero.cta1":"ابدأ مشروعًا","hero.cta2":"شاهد أعمالنا","hero.m1":"تسليم في 1–4 أسابيع","hero.m2":"سعر ثابت، نطاق ثابت","hero.m3":"تملك 100% من الكود",
    "hero.chip1":"دقة البكسل","hero.chip2":"حيّ 24/7","hero.scroll":"اسحب للاستكشاف",
    "tick.1":"مواقع <b>تبيع</b>","tick.2":"صفحات هبوط <b>تحوّل</b>","tick.3":"سكربتات <b>توفر ساعات</b>","tick.4":"تصميم <b>بدقة البكسل</b>","tick.5":"حركة <b>بـ 60 إطارًا</b>","tick.6":"سيو <b>مدمج</b>",
    "svc.kicker":"الخدمات","svc.title":"كل ما يحتاجه عملك، <em>مبني بإتقان</em>.","svc.sub":"استراتيجية، تصميم، برمجة وأنيميشن تحت سقف واحد — بدون وسطاء وبدون قوالب جاهزة.",
    "svc.1t":"مواقع مخصصة","svc.1s":"المنتج الأساسي","svc.1d":"تصميم وتطوير للشركات الصغيرة. مواقع سريعة، متجاوبة وجاهزة للسيو تجعلك تبدو راسخًا — لأنك كذلك.",
    "svc.2t":"صفحات هبوط &amp; مسارات","svc.2s":"آلات تحويل","svc.2d":"صفحات واحدة مبنية حول هدف واحد: تحويل إعلاناتك وإطلاقاتك وزوارك إلى عملاء يدفعون.",
    "svc.3t":"سكربتات &amp; أتمتة","svc.3s":"عمل يعمل بنفسه","svc.3d":"أدوات Python وNode تقتل العمل المتكرر: كاشطات، بوتات، تكامل APIs، تقارير تصلك الساعة 8 صباحًا أثناء نومك.",
    "svc.4t":"متابعة &amp; نمو","svc.4s":"موقعك، حيّ","svc.4d":"تحديثات شهرية، استضافة، مراقبة وتحسينات. يبقى موقعك سريعًا وحديثًا وآمنًا بينما تدير عملك.",
    "work.kicker":"أمثلة مشاريع","work.title":"أمثلة على ما <em>نبنيه</em>.","work.sub":"أربعة مشاريع توضيحية، أربعة عوالم، وأربع طرق لإحياء علامة تجارية. افتح واحدًا — شاشة التحميل جزء من العرض.",
    "work.b1":"دراسة حالة 01","work.b2":"دراسة حالة 02","work.b3":"دراسة حالة 03","work.b4":"دراسة حالة 04","work.explore":"استكشف →","work.open":"افتح →","work.t1a":"مطعم","work.t1b":"حجوزات","work.t2a":"تقنية مالية","work.t2b":"تطبيق","work.t3a":"رياضة","work.t3b":"جدول وحصة تجريبية","work.t4a":"مدرسة","work.t4b":"تسجيل","work.tag.site":"موقع","work.tag.booking":"حجوزات","work.tag.resto":"مطعم","work.tag.menu":"قائمة","work.tag.dash":"لوحة تحكم","work.tag.script":"سكربت","work.tag.portfolio":"بورتفوليو","work.tag.landing":"هبوط","work.tag.tracking":"تتبع","work.tag.bot":"بوت","work.tag.webapp":"تطبيق ويب","work.tag.courses":"دورات",
    "work.cta":"مشروعك قد يكون المثال التالي — لنتحدث",
    "lab.kicker":"مختبر البكسل","lab.title":"اصنع شيئًا <em>حيًّا</em>. هنا والآن.","lab.sub":"هذا معنى «حيّ»: صفحة يمكنك لمسها. ارسم عليها، حرّكها، شاهدها تتفاعل. تخيّل عملاءك يشعرون بهذا على موقعك.",
    "lab.hint":"انقر واسحب<br>لرسم البكسلات","lab.label":"مختبر البكسل v1.0","lab.copy":"لعبة صغيرة، مبنية بنفس العناية التي أبني بها موقعك. اسحب لترسم، اختر لونًا، شغّل الحركة. ما ترسمه هنا هو الطاقة التي أسلّمها.",
    "lab.anim":"✦ حرّك","lab.clear":"⌫ امسح","lab.count":"البكسلات المرسومة:",
    "proc.kicker":"طريقتنا","proc.title":"من أول مكالمة إلى <em>الإطلاق</em>.","proc.sub":"لا غموض ولا اختفاء. مسار واضح من أول مكالمة إلى يوم إطلاق موقعك.",
    "proc.live":"بناء مباشر","proc.1tag":"اليوم 0 — مجانًا","proc.1t":"مكالمة الاكتشاف","proc.1d":"30 دقيقة لفهم عملك وأهدافك وميزانيتك. تخرج بخطة واضحة — سواء عملنا معًا أم لا.",
    "proc.2tag":"الأسبوع الأول","proc.2t":"التصميم والنموذج","proc.2d":"مخططات أولًا، ثم نموذج تفاعلي بدقة البكسل. توافق على كل شاشة قبل كتابة أي سطر كود.",
    "proc.3tag":"الأسابيع 1–3","proc.3t":"البناء والتلميع","proc.3d":"كود نظيف مكتوب يدويًا. أنيميشن مضبوط على 60 إطارًا، مختبر على هواتف حقيقية. تصلك نسخة تجريبية وتراه ينبض.",
    "proc.4tag":"يوم الإطلاق","proc.4t":"الإطلاق والمتابعة","proc.4d":"أنشر الموقع، أربط التحليلات، أشرح لك التحكم — وأبقى معك. خطط المتابعة تحافظ عليه حيًّا ومتطورًا.",
    "price.kicker":"الأسعار","price.title":"أسعار صادقة <em>وثابتة</em>.","price.sub":"نطاق ثابت، سعر ثابت، متفق عليه قبل البدء. لا فاتورة بالساعة ولا مفاجآت.",
    "price.1tag":"البداية","price.1n":"صفحة هبوط","price.1d":"صفحة واحدة قاتلة. كل ما يحتاجه إطلاقك.","price.1a":"تصميم صفحة مخصصة","price.1b":"موبايل أولًا ومتجاوب","price.1c":"نموذج تواصل + واتساب","price.1d2":"تفاعلات متحركة","price.1e":"إعداد سيو أساسي","price.1f":"تسليم خلال ~أسبوع","price.1cta":"ابدأ صغيرًا",
    "price.2tag":"الأكثر طلبًا","price.2n":"موقع أعمال","price.2d":"موقع كامل يبيع بينما تعمل أنت.","price.2a":"حتى 5 صفحات مخصصة","price.2b":"نظام أنيميشن متقدم","price.2c":"CMS / مدونة أو حجوزات","price.2d2":"سيو كامل + تحليلات","price.2e":"30 يوم دعم مجاني","price.2f":"تسليم في 3–4 أسابيع","price.2cta":"اختر هذا",
    "price.3tag":"مخصص","price.3n":"سكربتات / منتج","price.3p1":"لنتحدث","price.3p2":"","price.3d":"أتمتة، تطبيقات ويب، مهام خاصة.","price.3a":"كاشطات ومسارات بيانات","price.3b":"بوتات وتكامل APIs","price.3c":"لوحات تحكم وتقارير","price.3d2":"تطبيقات ومنصات ويب","price.3e":"تسعير حسب المشروع","price.3f":"شراكة مستمرة","price.3cta":"صف مشروعك",
    "price.note":"كل الأسعار بالدرهم · للعملاء الدوليين:","price.note2":"اطلب عرضًا باليورو/الدولار ←",
        "faq.title":"أسئلة، مع <em>أجوبة</em>.","faq.mini":"ما زلت فضوليًا؟ اسألني مباشرة",
    "faq.1q":"كم يستغرق المشروع؟","faq.1a":"صفحة الهبوط تُسلَّم خلال أسبوع تقريبًا. الموقع الكامل يستغرق 3–4 أسابيع حسب الصفحات والمحتوى. السكربتات تُسعَّر بعد مكالمة سريعة — الصغيرة تستغرق أيامًا. تحصل على جدول واضح قبل البدء.",
    "faq.2q":"ماذا تحتاج مني للبدء؟","faq.2a":"ملخص قصير (سأرسل النموذج)، شعارك وأصول علامتك، ومحتواك. لا تملك محتوى نهائيًا؟ أساعدك في هيكلته وأستخدم عناصر مؤقتة أنيقة حتى يجهز.",
    "faq.3q":"هل تعمل مع عملاء خارج المغرب؟","faq.3a":"نعم — معظم عملائي عن بُعد في أوروبا وأمريكا الشمالية والخليج. أعمل بالعربية والفرنسية والإنجليزية بإيقاع تواصل يناسب منطقتك الزمنية.",
    "faq.4q":"من يملك الكود والتصميم؟","faq.4a":"أنت. 100%. بعد الدفعة الأخيرة تُسلَّم لك كل الملفات المصدرية وملفات التصميم والحسابات. لا احتكار ولا استضافة رهينة ولا تراخيص مفاجئة.",
    "faq.5q":"كيف تتم الدفعات؟","faq.5a":"50% دفعة مقدمة لحجز موعدك، و50% عند الإطلاق. تحويل بنكي أو PayPal أو Wise. خطط المتابعة اشتراك شهري بسيط يمكنك إلغاؤه في أي وقت.",
    "case.back":"→ العودة إلى أمثلة المشاريع","case.open":"فتح بالحجم الكامل ↗","case.note":"مشروع توضيحي — من تصميم أطلس بكسل. ليس عميلًا حقيقيًا.","contact.kicker":"ابدأ مشروعًا","contact.title":"موقعك القادم يبدأ<br>من <em>بكسل</em>.","contact.sub":"أخبرني عن مشروعك. أقرأ كل رسالة بنفسي وأرد خلال 24 ساعة — غالبًا أسرع بكثير.",
    "form.name":"اسمك","form.nameErr":"أخبرني باسمك","form.email":"البريد الإلكتروني","form.emailErr":"هذا البريد لا يبدو صحيحًا","form.type":"نوع المشروع",
    "form.type1":"موقع أعمال","form.type2":"صفحة هبوط","form.type3":"سكربت / أتمتة","form.type4":"تطبيق ويب","form.type5":"إعادة تصميم موقع","form.type6":"لست متأكدًا بعد",
    "form.budget":"الميزانية","form.b1":"أقل من 2,000 درهم","form.b2":"2,000 – 5,000 درهم","form.b3":"5,000 – 10,000 درهم","form.b4":"أكثر من 10,000 درهم","form.b5":"لنحددها معًا",
    "form.msg":"عن المشروع","form.msgErr":"جملة أو جملتان تكفيان","form.send":"أرسل الرسالة","form.prefer":"تفضل البريد؟",
    "form.okTitle":"الرسالة جاهزة!","form.okText":"سيُفتح تطبيق بريدك مع كل شيء معبأ. أرسل — وأرد خلال 24 ساعة.","form.okBtn":"راسلني مباشرة",
    "side.email":"البريد الإلكتروني","side.copy":"انسخ العنوان","side.loc":"مكناس، المغرب","side.locd":"أعمل عن بُعد. مكالمات من 9:00 إلى 18:00 GMT+1.","side.avail":"الحجوزات مفتوحة لشهر يناير 2026","side.time1":"الساعة الآن","side.time2":"في مكناس. بقي مقعدان هذا الشهر. أول مكالمة مجانية.",
    "foot.tag":"مواقع، منتجات وأتمتة للشركات الطموحة. مبنية إلى آخر بكسل. حيّة بالتصميم.","foot.map":"خريطة الموقع","foot.svc":"الخدمات","foot.s1":"مواقع","foot.s2":"صفحات هبوط","foot.s3":"سكربتات وأتمتة","foot.s4":"خطط متابعة","foot.contact":"تواصل","foot.cta":"احجز مكالمة","foot.rights":"أطلس بكسل — جميع البكسلات محفوظة","foot.made":"صنع بكسلًا بكسل في مكناس",
    "toast.copy":"تم نسخ hello@atlaspixel.dev","toast.mail":"أفتح تطبيق البريد…",
    "term.1":"$ atlas مشروع-جديد \"لك\"","term.2":"› تجهيز <span class=\"c-px\">نظام التصميم</span> ... <span class=\"c-gr\">✓</span>","term.3":"› رسم <span class=\"c-px\">البكسلات</span> <span class=\"c-am\">████████░░ 80%</span>","term.4":"› ربط <span class=\"c-cy\">الأنيميشن</span> بـ 60 إطارًا ... <span class=\"c-gr\">✓</span>","term.5":"› تدقيق lighthouse: <span class=\"c-gr\">100 / 100</span>","term.6":"<span class=\"c-gr\">✓ اكتمل البناء</span> في <span class=\"c-am\">3.2 ث</span> — <span class=\"c-dim\">جارٍ النشر</span>","term.7":"<span class=\"c-pk\">▸ مباشر:</span> <span class=\"c-cy\">https://yoursite.com</span> <span class=\"c-gr\">— إنه حيّ.</span>"
  },
  en: {
    "nav.services":"Services","nav.work":"Work","nav.lab":"Lab","nav.process":"Process","nav.pricing":"Pricing","nav.faq":"FAQ","nav.cta":"Book a call","nav.contact":"Contact","nav.foot":"Meknès, Morocco",
    "hero.badge1":"Studio is","hero.badge2":"online","hero.badge3":"Booking Q1 2026",
    "hero.t1":"We build the web,","hero.t2a":"pixel","hero.t2b":"by","hero.t2c":"pixel.","hero.t3":"Sites that move. Scripts that think.",
    "hero.sub":"Atlas Pixel is a one-person web studio for ambitious businesses. <strong>Design, code, animation and automation</strong> — crafted to the last pixel, shipped to be alive.",
    "hero.cta1":"Start a project","hero.cta2":"See the work","hero.m1":"Ships in 1–4 weeks","hero.m2":"Fixed price, fixed scope","hero.m3":"You own 100% of it",
    "hero.chip1":"PIXEL PERFECT","hero.chip2":"ALIVE 24/7","hero.scroll":"SCROLL TO EXPLORE",
    "tick.1":"Websites <b>that sell</b>","tick.2":"Landing pages <b>that convert</b>","tick.3":"Scripts <b>that save hours</b>","tick.4":"Design <b>to the pixel</b>","tick.5":"Motion <b>at 60fps</b>","tick.6":"SEO <b>baked in</b>",
    "svc.kicker":"Services","svc.title":"Everything your business needs, <em>built right</em>.","svc.sub":"Strategy, design, code and animation under one roof — no agency middlemen, no template sites.",
    "svc.1t":"Custom Websites","svc.1s":"THE FLAGSHIP","svc.1d":"Design + build for small businesses. Fast, responsive, SEO-ready sites that make you look established — because you are.",
    "svc.2t":"Landing Pages &amp; Funnels","svc.2s":"CONVERSION MACHINES","svc.2d":"Single pages engineered around one goal: turning ads, launches and visitors into paying customers.",
    "svc.3t":"Scripts &amp; Automation","svc.3s":"WORK THAT WORKS ITSELF","svc.3d":"Python &amp; Node tools that kill repetitive work: scrapers, bots, API integrations, reports at 8am while you sleep.",
    "svc.4t":"Care &amp; Growth","svc.4s":"YOUR SITE, ALIVE","svc.4d":"Monthly updates, hosting, monitoring, iteration. Your site stays fast, fresh and secure while you run the business.",
    "work.kicker":"Project examples","work.title":"Examples of what we <em>build</em>.","work.sub":"Four demonstration projects, four worlds, four ways to bring a brand to life. Open one — the loading screen is part of the show.",
    "work.b1":"CASE STUDY 01","work.b2":"CASE STUDY 02","work.b3":"CASE STUDY 03","work.b4":"CASE STUDY 04","work.explore":"EXPLORE →","work.open":"OPEN →","work.t1a":"Restaurant","work.t1b":"Bookings","work.t2a":"Fintech","work.t2b":"Product app","work.t3a":"Sport","work.t3b":"Schedule & trial","work.t4a":"School","work.t4b":"Enrollment","work.tag.site":"Website","work.tag.booking":"Booking","work.tag.resto":"Restaurant","work.tag.menu":"Menu","work.tag.dash":"Dashboard","work.tag.script":"Script","work.tag.portfolio":"Portfolio","work.tag.landing":"Landing","work.tag.tracking":"Tracking","work.tag.bot":"Bot","work.tag.webapp":"Web App","work.tag.courses":"Courses",
    "work.cta":"Your project could be the next example — let's talk",
    "lab.kicker":"Pixel lab","lab.title":"Make something <em>alive</em>. Right here.","lab.sub":"This is what I mean by alive: a page you can touch. Paint on it, animate it, watch it respond. Now imagine your customers feeling that on your site.",
    "lab.hint":"CLICK &amp; DRAG TO<br>PAINT PIXELS","lab.label":"PIXEL LAB v1.0","lab.copy":"A tiny toy, built with the same care as your website. Drag to paint, pick a color, slide to animate. Everything you draw here — that's the energy I ship.",
    "lab.anim":"✦ ANIMATE","lab.clear":"⌫ CLEAR","lab.count":"pixels painted:",
    "proc.kicker":"Process","proc.title":"From first call to <em>liftoff</em>.","proc.sub":"No mystery, no ghosting. A clear path from the first call to the day your site goes live.",
    "proc.live":"LIVE BUILD","proc.1tag":"DAY 0 — FREE","proc.1t":"Discovery call","proc.1d":"30 minutes to understand your business, goals and budget. You leave with a clear plan — whether we work together or not.",
    "proc.2tag":"WEEK 1","proc.2t":"Design &amp; prototype","proc.2d":"Wireframes, then a pixel-perfect interactive mockup. You approve every screen before a line of code is written.",
    "proc.3tag":"WEEKS 1–3","proc.3t":"Build &amp; polish","proc.3d":"Clean, hand-written code. Animation tuned to 60fps, tested on real phones. You get a staging link and watch it come alive.",
    "proc.4tag":"LAUNCH DAY","proc.4t":"Launch &amp; aftercare","proc.4d":"I deploy it, hook up analytics, walk you through the controls — and stick around. Care plans keep it alive and evolving.",
    "price.kicker":"Pricing","price.title":"Honest, flat <em>pricing</em>.","price.sub":"Fixed scope, fixed price, agreed before we start. No hourly games, no surprise invoices.",
    "price.1tag":"STARTER","price.1n":"Landing page","price.1d":"One killer page. Everything a launch needs.","price.1a":"Custom 1-page design","price.1b":"Mobile-first &amp; responsive","price.1c":"Contact form + WhatsApp","price.1d2":"Animated interactions","price.1e":"Basic SEO setup","price.1f":"Delivered in ~1 week","price.1cta":"Start small",
    "price.2tag":"MOST POPULAR","price.2n":"Business site","price.2d":"A full website that sells while you work.","price.2a":"Up to 5 custom pages","price.2b":"Advanced animation system","price.2c":"CMS / blog or booking flow","price.2d2":"Full SEO + analytics","price.2e":"30 days free support","price.2f":"Delivered in 3–4 weeks","price.2cta":"Get this one",
    "price.3tag":"CUSTOM","price.3n":"Scripts / product","price.3p1":"Let's","price.3p2":"talk","price.3d":"Automation, web apps, special ops.","price.3a":"Scrapers &amp; data pipelines","price.3b":"Bots &amp; API integrations","price.3c":"Dashboards &amp; reporting","price.3d2":"Web apps &amp; platforms","price.3e":"Quoted per project","price.3f":"Ongoing partnership","price.3cta":"Describe it",
    "price.note":"ALL PRICES IN MAD · INTERNATIONAL CLIENTS:","price.note2":"ASK FOR EUR/USD QUOTE →",
    "faq.title":"Questions, <em>answered</em>.","faq.mini":"Still curious? Ask directly",
    "faq.1q":"How long does a project take?","faq.1a":"A landing page ships in about a week. A full business website takes 3–4 weeks depending on pages and content. Scripts are quoted after a quick call — small ones take days. You get a clear timeline before we start.",
    "faq.2q":"What do you need from me to start?","faq.2a":"A short brief (I'll send the form), your logo and brand assets, and your content. No polished content yet? I help you structure it and use tasteful placeholders until yours is ready.",
    "faq.3q":"Do you work with clients outside Morocco?","faq.3a":"Yes — most clients are remote, across Europe, North America and the Gulf. I work in English, French and Arabic with communication that fits your timezone.",
    "faq.4q":"Who owns the code and the design?","faq.4a":"You do. 100%. After final payment, all source files, design files and accounts are handed over. No lock-in, no hostage hosting, no surprise licenses.",
    "faq.5q":"How do payments work?","faq.5a":"50% deposit to lock your slot, 50% at launch. Bank transfer, PayPal or Wise. Care plans are a simple monthly subscription you can cancel anytime.",
    "case.back":"← Back to project examples","case.open":"Open full size ↗","case.note":"A demonstration project — designed by Atlas Pixel. Not a real client.","contact.kicker":"Start a project","contact.title":"Your next site starts<br>with a <em>pixel</em>.","contact.sub":"Tell me about your project. I read every message myself and reply within 24 hours — usually much faster.",
    "form.name":"Your name","form.nameErr":"Please tell me your name","form.email":"Email","form.emailErr":"That email doesn't look right","form.type":"Project type",
    "form.type1":"Business website","form.type2":"Landing page","form.type3":"Script / automation","form.type4":"Web app","form.type5":"Redesign of an existing site","form.type6":"Not sure yet",
    "form.budget":"Budget","form.b1":"Under 2,000 MAD","form.b2":"2,000 – 5,000 MAD","form.b3":"5,000 – 10,000 MAD","form.b4":"10,000 MAD+","form.b5":"Let's figure it out",
    "form.msg":"About the project","form.msgErr":"A sentence or two is enough","form.send":"Send message","form.prefer":"Prefer email?",
    "form.okTitle":"Message ready!","form.okText":"Your email app should be open with everything pre-filled. Hit send — I'll reply within 24 hours.","form.okBtn":"Email me directly",
    "side.email":"Email","side.copy":"Copy address","side.loc":"Meknès, Morocco","side.locd":"Working remotely. Calls 9:00–18:00 GMT+1.","side.avail":"BOOKING PROJECTS FOR JAN 2026","side.time1":"It's","side.time2":"in Meknès right now. 2 slots left this month. First call is free.",
    "foot.tag":"Websites, products and automation for ambitious businesses. Built to the last pixel. Alive by design.","foot.map":"Sitemap","foot.svc":"Services","foot.s1":"Websites","foot.s2":"Landing pages","foot.s3":"Scripts &amp; automation","foot.s4":"Care plans","foot.contact":"Contact","foot.cta":"Book a call","foot.rights":"ATLAS PIXEL — ALL PIXELS RESERVED","foot.made":"MADE PIXEL BY PIXEL IN MEKNÈS",
    "toast.copy":"hello@atlaspixel.dev copied","toast.mail":"Opening your email app…",
    "term.1":"$ atlas new project \"yours\"","term.2":"› scaffolding <span class=\"c-px\">design system</span> ... <span class=\"c-gr\">✓</span>","term.3":"› painting <span class=\"c-px\">pixels</span> <span class=\"c-am\">████████░░ 80%</span>","term.4":"› wiring <span class=\"c-cy\">animations</span> @ 60fps ... <span class=\"c-gr\">✓</span>","term.5":"› lighthouse audit: <span class=\"c-gr\">100 / 100</span>","term.6":"<span class=\"c-gr\">✓ build complete</span> in <span class=\"c-am\">3.2s</span> — <span class=\"c-dim\">deploying</span>","term.7":"<span class=\"c-pk\">▸ live:</span> <span class=\"c-cy\">https://yoursite.com</span> <span class=\"c-gr\">— alive.</span>"
  }
};

var TERM_FR = [
  '<span class="c-dim">$</span> <span class="c-cy">atlas</span> nouveau projet <span class="c-am">"le vôtre"</span>',
  '<span class="c-dim">›</span> génération <span class="c-px">du design system</span> ... <span class="c-gr">✓</span>',
  '<span class="c-dim">›</span> peinture des <span class="c-px">pixels</span> <span class="c-am">████████░░ 80%</span>',
  '<span class="c-dim">›</span> câblage des <span class="c-cy">animations</span> @ 60fps ... <span class="c-gr">✓</span>',
  '<span class="c-dim">›</span> audit lighthouse : <span class="c-gr">100 / 100</span>',
  '<span class="c-gr">✓ build terminé</span> en <span class="c-am">3,2 s</span> — <span class="c-dim">déploiement</span>',
  '<span class="c-pk">▸ en ligne :</span> <span class="c-cy">https://votresite.com</span> <span class="c-gr">— c\'est vivant.</span>'
];
/* The hero terminal is always English — it reads as real terminal output. */
var TERM_EN = [
  '<span class="c-dim">$</span> <span class="c-cy">atlas</span> new project <span class="c-am">"yours"</span>',
  '<span class="c-dim">›</span> scaffolding <span class="c-px">design system</span> ... <span class="c-gr">✓</span>',
  '<span class="c-dim">›</span> painting <span class="c-px">pixels</span> <span class="c-am">████████░░ 80%</span>',
  '<span class="c-dim">›</span> wiring <span class="c-cy">animations</span> @ 60fps ... <span class="c-gr">✓</span>',
  '<span class="c-dim">›</span> lighthouse audit: <span class="c-gr">100 / 100</span>',
  '<span class="c-gr">✓ build complete</span> in <span class="c-am">3.2s</span> — <span class="c-dim">deploying</span>',
  '<span class="c-pk">▸ live:</span> <span class="c-cy">https://yoursite.com</span> <span class="c-gr">— alive.</span>'
];
function termLines(){
  return TERM_EN;   // always English, in every language
}

var LANG_NAMES = {fr:"Français", ar:"العربية", en:"English"};
var currentLang = document.documentElement.lang || "fr";

/* capture the French originals (the baked-in content) so any language can be restored */
var FR_DEFAULTS = [];
$$("[data-t],[data-t-html]").forEach(function(el){
  var isHtml = el.hasAttribute("data-t-html");
  var key = isHtml ? el.getAttribute("data-t-html") : el.getAttribute("data-t");
  var fr;
  if(isHtml){
    fr = el.hasAttribute("data-fr-html") ? el.getAttribute("data-fr-html") : el.innerHTML;
  } else {
    fr = el.textContent;
  }
  FR_DEFAULTS.push({el:el, key:key, isHtml:isHtml, fr:fr});
});

function refreshCaseChrome(){
  /* re-translate the viewer's own labels (badges/hints live in the page and are handled by applyLang) */
  var l = currentLang || "fr";
  var T = {
    fr:{back:"← Retour aux exemples", open:"Ouvrir en grand ↗", note:"Projet de démonstration — conçu par Atlas Pixel. Pas un client réel."},
    en:{back:"← Back to project examples", open:"Open full size ↗", note:"A demonstration project — designed by Atlas Pixel. Not a real client."},
    ar:{back:"→ العودة إلى أمثلة المشاريع", open:"فتح بالحجم الكامل ↗", note:"مشروع توضيحي — من تصميم أطلس بكسل. ليس عميلًا حقيقيًا."}
  }[l] || null;
  if(!T) T = {back:"← Retour aux exemples", open:"Ouvrir en grand ↗", note:"Projet de démonstration — conçu par Atlas Pixel. Pas un client réel."};
  var b = document.getElementById("cvBack"), o = document.getElementById("cvOpen"), n = document.querySelector(".cv-note span");
  if(b) b.textContent = T.back;
  if(o) o.textContent = T.open;
  if(n) n.textContent = T.note;
}
function applyLang(lang){
  if(["fr","ar","en"].indexOf(lang) < 0) lang = "fr";
  currentLang = lang;
  try{ localStorage.setItem("ap-lang", lang); }catch(e){}
  var html = document.documentElement;
  html.lang = lang;
  html.dir = (lang === "ar") ? "rtl" : "ltr";

  var dict = I18N[lang] || null;
  FR_DEFAULTS.forEach(function(d){
    if(lang === "fr" || !dict){
      if(d.isHtml){ d.el.innerHTML = d.fr; } else { d.el.textContent = d.fr; }
      return;
    }
    var v = dict[d.key];
    if(typeof v !== "string") return;
    if(d.isHtml || /&[a-z#0-9]+;/i.test(v)){ d.el.innerHTML = v; } else { d.el.textContent = v; }
  });
  try{ refreshCaseChrome(); }catch(e){}

  // refresh line-split headings
  $$("[data-lines]").forEach(function(el){
    el.classList.remove("in");
    var html = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = html.map(function(seg){ return '<span class="rl"><span>'+seg+'</span></span>'; }).join("<br>");
    var r = el.getBoundingClientRect();
    if(r.top < window.innerHeight * .9) el.classList.add("in");
  });

  // switcher state
  $$("[data-lang]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === lang); });

  // re-run terminal in the new language
  restartTerminal(lang);

  onScroll();
}
window.applyLang = applyLang;

$$("[data-lang]").forEach(function(b){
  b.addEventListener("click", function(){ applyLang(b.getAttribute("data-lang")); });
});

// restore saved / browser language on load (FR default)
(function initLang(){
  var saved = null;
  try{ saved = localStorage.getItem("ap-lang"); }catch(e){}
  var lang = saved || "fr"; /* French is the default, always */
  if(lang && lang !== "fr"){ applyLang(lang); }
  else {
    currentLang = "fr";
    document.documentElement.lang = "fr";
    document.documentElement.dir = "ltr";
    $$("[data-lang]").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-lang") === "fr"); });
    window.restartTerminal("fr");
  }
})();

/* ============ smooth anchors ============ */
$$('a[href^="#"]').forEach(function(a){
  a.addEventListener("click", function(e){
    if(e.defaultPrevented) return;            /* already handled (e.g. work cards → case viewer) */
    if(a.closest && a.closest("#caseView")) return;
    var id = a.getAttribute("href");
    if(id.length < 2) return;
    var el = document.querySelector(id);
    if(el){
      e.preventDefault();
      var top = el.getBoundingClientRect().top + window.scrollY - 82;
      window.scrollTo({top:top, behavior: reduced ? "auto":"smooth"});
      history.replaceState(history.state && history.state.caseOpen ? history.state : null,"",id);
    }
  });
});
})();
