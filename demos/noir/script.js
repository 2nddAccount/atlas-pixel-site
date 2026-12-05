(function(){
  var d=document, w=window, root=d.documentElement, body=d.body;
  body.classList.add('js');
  var reduced=!!(w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var bar=d.getElementById('progress');
  var nav=d.getElementById('nav');
  function onScroll(){
    var max=root.scrollHeight-w.innerHeight;
    var y=w.pageYOffset||root.scrollTop;
    var p=max>0?Math.min(1,y/max):0;
    if(bar) bar.style.transform='scaleX('+p+')';
    if(nav) nav.classList.toggle('scrolled',y>42);
  }
  w.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  var loader=d.getElementById('loader'), pct=d.getElementById('ldPct');
  if(loader){
    if(reduced){ loader.classList.add('done'); loader.style.pointerEvents='none'; }
    else{
      var dur=1500,t0=null;
      function lt(ts){
        if(!t0) t0=ts;
        var p=Math.min(1,(ts-t0)/dur);
        if(pct) pct.textContent=Math.round(p*100);
        if(p<1){ requestAnimationFrame(lt); }
        else{
          setTimeout(function(){ loader.classList.add('done'); loader.style.pointerEvents='none'; },80);
        }
      }
      requestAnimationFrame(lt);
    }
  }

  var rvs=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in w && !reduced){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); }
      });
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    rvs.forEach(function(el){ io.observe(el); });
  } else {
    rvs.forEach(function(el){ el.classList.add('on'); });
  }
  setTimeout(function(){
    rvs.forEach(function(el){ if(!el.classList.contains('on')) el.classList.add('on'); });
  },2600);

  function animateCount(el){
    var target=parseFloat(el.getAttribute('data-count'))||0;
    var start=null,dur=1600;
    function step(ts){
      if(!start) start=ts;
      var p=Math.min(1,(ts-start)/dur);
      var e=1-Math.pow(1-p,3);
      el.textContent=String(Math.round(target*e));
      if(p<1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters=[].slice.call(d.querySelectorAll('[data-count]'));
  if('IntersectionObserver' in w && !reduced){
    var cio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(e.isIntersecting){ animateCount(e.target); cio.unobserve(e.target); }
      });
    },{threshold:.6});
    counters.forEach(function(el){ cio.observe(el); });
  }

  var hero=d.getElementById('top');
  var glow=d.querySelector('.hero-glow');
  var rings=d.querySelector('.rings');
  var title=d.querySelector('.hero-title');
  if(hero && !reduced){
    var raf=null;
    function par(){
      raf=null;
      var y=w.pageYOffset||root.scrollTop;
      if(y<w.innerHeight*1.25){
        if(glow) glow.style.transform='translate(-50%,'+(y*.17)+'px)';
        if(rings) rings.style.transform='translate(-50%,'+(y*.09)+'px)';
        if(title){
          title.style.transform='translateY('+(y*.12)+'px)';
          title.style.opacity=String(Math.max(0,1-y/(w.innerHeight*.92)));
        }
      }
    }
    w.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(par); },{passive:true});
    par();
    hero.addEventListener('pointermove',function(ev){
      var r=hero.getBoundingClientRect();
      hero.style.setProperty('--mx',((ev.clientX-r.left)/r.width*100)+'%');
      hero.style.setProperty('--my',((ev.clientY-r.top)/r.height*100)+'%');
    },{passive:true});
  }

  var toggle=d.getElementById('navToggle');
  var menu=d.getElementById('mobileMenu');
  function closeMenu(){
    if(!toggle||!menu) return;
    toggle.setAttribute('aria-expanded','false');
    menu.classList.remove('open');
    root.classList.remove('menu-open');
  }
  if(toggle&&menu){
    toggle.addEventListener('click',function(){
      var open=toggle.getAttribute('aria-expanded')==='true';
      toggle.setAttribute('aria-expanded',String(!open));
      menu.classList.toggle('open',!open);
      root.classList.toggle('menu-open',!open);
    });
    [].slice.call(menu.querySelectorAll('a')).forEach(function(a){
      a.addEventListener('click',closeMenu);
    });
  }
  d.addEventListener('keydown',function(e){ if(e.key==='Escape') closeMenu(); });

  [].slice.call(d.querySelectorAll('a[href^="#"]')).forEach(function(a){
    a.addEventListener('click',function(e){
      var id=a.getAttribute('href');
      if(!id||id.length<2) return;
      var el=d.getElementById(id.slice(1));
      if(!el) return;
      e.preventDefault();
      var top=id==='#top'?0:(el.getBoundingClientRect().top+(w.pageYOffset||root.scrollTop)-76);
      try{ w.scrollTo({top:top,behavior:reduced?'auto':'smooth'}); }catch(err){ w.scrollTo(0,top); }
      try{ history.replaceState(null,'',id); }catch(err){}
    });
  });

  [].slice.call(d.querySelectorAll('.faq-q')).forEach(function(btn){
    btn.addEventListener('click',function(){
      var item=btn.closest('.faq-item');
      if(!item) return;
      var isOpen=item.classList.contains('open');
      [].slice.call(d.querySelectorAll('.faq-item.open')).forEach(function(o){
        if(o!==item){ o.classList.remove('open'); var q=o.querySelector('.faq-q'); if(q) q.setAttribute('aria-expanded','false'); }
      });
      item.classList.toggle('open',!isOpen);
      btn.setAttribute('aria-expanded',String(!isOpen));
    });
  });

  var form=d.getElementById('resForm');
  if(form){
    var dateInput=d.getElementById('rdate');
    var done=d.getElementById('resDone');
    var summary=d.getElementById('resSummary');
    var again=d.getElementById('resAgain');
    if(dateInput){
      var now=new Date();
      var iso=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
      dateInput.min=iso;
    }
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(!form.checkValidity()){ form.reportValidity(); return; }
      var date=dateInput?dateInput.value:'';
      var guests=(d.getElementById('rguests')||{}).value||'';
      if(summary&&date){
        var pretty=date;
        try{
          var dt=new Date(date+'T12:00:00');
          pretty=dt.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
        }catch(err){}
        summary.textContent='Le '+pretty+' · '+guests+' · nous vous écrivons sous 24 h pour confirmer.';
      }
      form.style.display='none';
      if(done) done.classList.add('on');
    });
    if(again){
      again.addEventListener('click',function(){
        if(done) done.classList.remove('on');
        form.reset();
        form.style.display='';
        if(dateInput && dateInput.min) dateInput.min=dateInput.min;
      });
    }
  }
})();

document.addEventListener("keydown",function(e){if(e.key==="Escape"){try{parent.postMessage({atlasCase:"close"},"*")}catch(x){}}});
