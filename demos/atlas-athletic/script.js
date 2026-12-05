(function(D,W){
  "use strict";
  var reduced = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- loader : clears itself no matter what ---- */
  var loader = D.getElementById("loader"), count = D.getElementById("ldCount");
  var DUR = reduced ? 0 : 1900, start = null, done = false;
  function finish(){
    if(done) return; done = true;
    if(loader){ loader.classList.add("done"); }
  }
  function tick(ts){
    if(start===null) start = ts;
    var p = DUR ? Math.min(1,(ts-start)/DUR) : 1;
    if(count) count.textContent = Math.round(p*100);
    if(p<1){ requestAnimationFrame(tick); }
    else { setTimeout(finish,250); }
  }
  requestAnimationFrame(tick);
  setTimeout(finish, DUR+1400);
  W.addEventListener("load", function(){ setTimeout(finish, DUR+700); });

  /* ---- nav shrink ---- */
  var nav = D.getElementById("nav");
  W.addEventListener("scroll", function(){
    if(!nav) return;
    if(W.scrollY>60) nav.classList.add("tight"); else nav.classList.remove("tight");
  },{passive:true});

  /* ---- hero scroll-linked parallax ---- */
  var heroType = D.getElementById("heroType");
  var heroSection = D.getElementById("top");
  if(heroType && !reduced){
    W.addEventListener("scroll", function(){
      var y = W.scrollY;
      if(y < W.innerHeight*1.2){
        heroType.style.transform = "translate3d(0,"+(y*0.16)+"px,0)";
      }
    },{passive:true});
  }

  /* ---- reveals ---- */
  var rv = D.querySelectorAll(".rv");
  if("IntersectionObserver" in W && !reduced){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add("on"); io.unobserve(e.target); }
      });
    },{threshold:.12, rootMargin:"0px 0px -6% 0px"});
    rv.forEach(function(el){ io.observe(el); });
  } else {
    rv.forEach(function(el){ el.classList.add("on"); });
  }
  setTimeout(function(){
    rv.forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.top < W.innerHeight) el.classList.add("on");
    });
  }, 2600);

  /* ---- schedule filter ---- */
  var filters = D.getElementById("filters");
  if(filters){
    var slots = D.querySelectorAll(".slot");
    filters.addEventListener("click", function(e){
      var btn = e.target.closest(".filter");
      if(!btn) return;
      var f = btn.getAttribute("data-f");
      filters.querySelectorAll(".filter").forEach(function(b){
        b.classList.toggle("on", b===btn);
        b.setAttribute("aria-pressed", b===btn ? "true":"false");
      });
      slots.forEach(function(s){
        var hit = (f==="all" || s.getAttribute("data-p")===f);
        s.classList.toggle("dim", !hit);
        s.classList.toggle("hit", hit && f!=="all");
      });
    });
  }

  /* ---- pricing toggle ---- */
  var bill = D.getElementById("billToggle");
  if(bill){
    bill.addEventListener("click", function(e){
      var btn = e.target.closest("button[data-bill]");
      if(!btn) return;
      var mode = btn.getAttribute("data-bill");
      bill.querySelectorAll("button").forEach(function(b){ b.classList.toggle("on", b===btn); });
      D.querySelectorAll(".price").forEach(function(p){
        p.textContent = mode==="year" ? p.getAttribute("data-y") : p.getAttribute("data-m");
      });
      D.querySelectorAll(".save").forEach(function(s){
        s.textContent = mode==="year" ? s.getAttribute("data-save-y") : "";
      });
    });
  }

  /* ---- 1RM calculator (Epley) ---- */
  var oLoad = D.getElementById("ormLoad"), oReps = D.getElementById("ormReps");
  var oOut = D.getElementById("ormOut"), oHint = D.getElementById("ormHint");
  function calcOrm(){
    var w = parseFloat(oLoad.value), r = parseInt(oReps.value,10);
    if(!w || !r || w<=0 || r<=0){ oOut.textContent="—"; return; }
    if(r>12) r=12;
    var orm = w * (1 + r/30);
    oOut.textContent = (Math.round(orm*2)/2).toFixed(orm%1===0?0:1).replace(".",",");
    var msg;
    if(r<=3) msg = "<b>Force max</b>Charge très lourde : travaille avec un coach et des pareurs.";
    else if(r<=6) msg = "<b>Force</b>Charge lourde, peu de reps : bon terrain de force.";
    else if(r<=9) msg = "<b>Force-hypertrophie</b>Zone équilibrée pour prendre du muscle solide.";
    else msg = "<b>Endurance</b>Plutôt de l'endurance de force : la charge max estimée reste indicative.";
    oHint.innerHTML = msg;
  }
  if(oLoad && oReps){ oLoad.addEventListener("input",calcOrm); oReps.addEventListener("input",calcOrm); calcOrm(); }

  /* ---- BMI calculator ---- */
  var bW = D.getElementById("bmiWeight"), bH = D.getElementById("bmiHeight");
  var bOut = D.getElementById("bmiOut"), bHint = D.getElementById("bmiHint"), bBar = D.getElementById("bmiBar");
  function calcBmi(){
    var w = parseFloat(bW.value), h = parseFloat(bH.value)/100;
    if(!w || !h || w<=0 || h<=0){ bOut.textContent="—"; return; }
    var bmi = w/(h*h);
    bOut.textContent = bmi.toFixed(1).replace(".",",");
    var msg, ratio;
    if(bmi<18.5){ msg="<b>Insuffisance</b>Objectif : manger plus et construire du muscle proprement."; ratio=.25; }
    else if(bmi<25){ msg="<b>Dans la norme</b>Continue à construire, sans forcer sur le poids."; ratio=.5; }
    else if(bmi<30){ msg="<b>Surpoids</b>Le renforcement et le cardio régulier sont tes alliés."; ratio=.72; }
    else { msg="<b>Obésité</b>Parles-en à un médecin avant de démarrer un programme intense."; ratio=.92; }
    bHint.innerHTML = msg;
    if(bBar) bBar.style.transform = "scaleX("+ratio+")";
  }
  if(bW && bH){ bW.addEventListener("input",calcBmi); bH.addEventListener("input",calcBmi); calcBmi(); }

  /* ---- FAQ accordion ---- */
  D.querySelectorAll(".faq-item").forEach(function(item){
    var q = item.querySelector(".faq-q"), a = item.querySelector(".faq-a");
    if(!q||!a) return;
    q.addEventListener("click", function(){
      var open = item.classList.contains("open");
      D.querySelectorAll(".faq-item.open").forEach(function(o){
        if(o!==item){ o.classList.remove("open"); var oa=o.querySelector(".faq-a"); if(oa) oa.style.maxHeight="0px"; var oq=o.querySelector(".faq-q"); if(oq) oq.setAttribute("aria-expanded","false"); }
      });
      item.classList.toggle("open", !open);
      q.setAttribute("aria-expanded", !open ? "true":"false");
      a.style.maxHeight = !open ? a.scrollHeight+"px" : "0px";
    });
  });

  /* ---- trial form ---- */
  var tf = D.getElementById("trialForm");
  if(tf){
    tf.addEventListener("submit", function(e){
      e.preventDefault();
      var name = D.getElementById("tfName"), phone = D.getElementById("tfPhone");
      if(name && !name.value.trim()){ name.focus(); name.style.borderColor="#ff7b6b"; return; }
      if(phone && !phone.value.trim()){ phone.focus(); phone.style.borderColor="#ff7b6b"; return; }
      var body = D.getElementById("tfBody"), ok = D.getElementById("tDone");
      if(body) body.style.display="none";
      if(ok) ok.classList.add("on");
    });
  }

  /* ---- burger : simple in-page menu on small screens ---- */
  var burger = D.getElementById("burger");
  if(burger){
    burger.addEventListener("click", function(){
      var open = burger.getAttribute("aria-expanded")==="true";
      burger.setAttribute("aria-expanded", open?"false":"true");
      if(!open){
        var target = D.getElementById("programs");
        if(target) target.scrollIntoView({behavior: reduced?"auto":"smooth"});
        burger.setAttribute("aria-expanded","false");
      }
    });
  }
})(document, window);

document.addEventListener("keydown",function(e){if(e.key==="Escape"){try{parent.postMessage({atlasCase:"close"},"*")}catch(x){}}});
