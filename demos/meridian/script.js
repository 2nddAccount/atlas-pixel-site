(function(){
  var D=document,W=window;
  D.documentElement.classList.add('js');
  var reduced=W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var io;
  if('IntersectionObserver' in W){
    io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('on'); io.unobserve(en.target); }
      });
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    D.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });
  }else{
    D.querySelectorAll('.rv').forEach(function(el){ el.classList.add('on'); });
  }
  D.querySelectorAll('[data-stagger]').forEach(function(g){
    g.querySelectorAll('.rv').forEach(function(el,i){ el.style.transitionDelay=(Math.min(i,7)*0.1)+'s'; });
  });
  D.querySelectorAll('.hero-copy').forEach(function(g){
    g.querySelectorAll('.rv').forEach(function(el,i){ el.style.transitionDelay=(i*0.12)+'s'; });
  });

  var MONTHS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  var DATA={
    '1J':{vals:[278120,278540,278210,279030,279480,278960,279640,280110,279520,279980,280640,281220,280780,281410,281060,281720,282340,281980,282560,283120,282740,283480,284110,284930]},
    '1S':{vals:[279100,280240,278960,280780,281960,281240,282840,284930]},
    '1M':{vals:[267840,268920,268140,269480,270120,269340,270860,271540,270720,272080,272960,272240,273580,274420,273660,274980,275820,275120,276340,277180,276420,277640,278520,277860,279120,280040,279380,281260,283040,284930]}
  };
  var line=D.getElementById('line'),area=D.getElementById('area'),guide=D.getElementById('guide'),
      dot=D.getElementById('dot'),tip=D.getElementById('tip'),chart=D.getElementById('chart'),
      bal=D.getElementById('bal'),delta=D.getElementById('delta');
  var Wd=600,Hd=260,PAD=18,currentRange='1J',currentPts=[];

  function fmt(v){
    return new Intl.NumberFormat('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(v).replace(/\u202f|\u00a0/g,' ');
  }
  function fmtInt(v){
    return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(v).replace(/\u202f|\u00a0/g,' ');
  }
  function labelsFor(key,n){
    if(key==='1J'){
      return Array.from({length:n},function(_,i){
        var h=9+Math.floor(i/2),m=(i%2)?'30':'00';
        return (h<10?'0':'')+h+':'+m;
      });
    }
    var end=new Date(2026,11,5);
    return Array.from({length:n},function(_,i){
      var d=new Date(end); d.setDate(end.getDate()-(n-1-i));
      return d.getDate()+' '+MONTHS[d.getMonth()];
    });
  }
  function buildPath(pts){
    if(!pts.length) return '';
    var d='M'+pts[0].x.toFixed(1)+','+pts[0].y.toFixed(1);
    for(var i=0;i<pts.length-1;i++){
      var p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;
      var c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6;
      var c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;
      d+=' C'+c1x.toFixed(1)+','+c1y.toFixed(1)+' '+c2x.toFixed(1)+','+c2y.toFixed(1)+' '+p2.x.toFixed(1)+','+p2.y.toFixed(1);
    }
    return d;
  }
  function renderChart(key,animate){
    if(!line||!DATA[key]) return;
    currentRange=key;
    var vals=DATA[key].vals,labels=labelsFor(key,vals.length);
    var min=Math.min.apply(null,vals),max=Math.max.apply(null,vals),span=(max-min)||1;
    currentPts=vals.map(function(v,i){
      var x=PAD+(i/(vals.length-1))*(Wd-2*PAD);
      var y=Hd-PAD-((v-min)/span)*(Hd-2*PAD);
      return {x:x,y:y,v:v,l:labels[i]};
    });
    var path=buildPath(currentPts);
    line.setAttribute('d',path);
    area.setAttribute('d',path+' L'+(Wd-PAD)+','+(Hd-PAD)+' L'+PAD+','+(Hd-PAD)+' Z');
    var first=vals[0],last=vals[vals.length-1];
    var pct=(last-first)/first*100;
    bal.textContent=fmt(last);
    delta.textContent=(pct>=0?'+':'−')+Math.abs(pct).toFixed(2).replace('.',',')+' %';
    delta.className='dash-delta mono '+(pct>=0?'up':'down');
    if(animate&&!reduced){
      var len=line.getTotalLength();
      line.style.transition='none';
      line.style.strokeDasharray=len;
      line.style.strokeDashoffset=len;
      area.style.transition='none';
      area.style.opacity='0';
      void line.getBoundingClientRect();
      line.style.transition='stroke-dashoffset 1.3s cubic-bezier(.22,1,.36,1)';
      line.style.strokeDashoffset='0';
      area.style.transition='opacity .9s ease .45s';
      area.style.opacity='.55';
    }else{
      line.style.strokeDasharray='none';
      line.style.strokeDashoffset='0';
      area.style.opacity='.55';
    }
  }
  function hideTip(){
    if(guide) guide.setAttribute('opacity','0');
    if(dot) dot.setAttribute('opacity','0');
    if(tip) tip.style.opacity='0';
  }
  function showTip(clientX){
    if(!chart||!currentPts.length) return;
    var r=chart.getBoundingClientRect();
    if(!r.width) return;
    var x=((clientX-r.left)/r.width)*Wd;
    x=Math.max(PAD,Math.min(Wd-PAD,x));
    var best=currentPts[0],bd=1e9;
    currentPts.forEach(function(p){ var dd=Math.abs(p.x-x); if(dd<bd){bd=dd;best=p;} });
    guide.setAttribute('x1',best.x);guide.setAttribute('x2',best.x);guide.setAttribute('opacity','.6');
    dot.setAttribute('cx',best.x);dot.setAttribute('cy',best.y);dot.setAttribute('opacity','1');
    var left=Math.max(14,Math.min(86,(best.x/Wd)*100));
    tip.style.left=left+'%';
    tip.style.top=((best.y/Hd)*100)+'%';
    tip.style.opacity='1';
    tip.innerHTML='<b>'+fmt(best.v)+'</b><span>'+best.l+' · MAD</span>';
  }
  if(chart){
    chart.addEventListener('pointermove',function(e){ showTip(e.clientX); });
    chart.addEventListener('pointerleave',hideTip);
  }
  D.querySelectorAll('.rng').forEach(function(btn){
    btn.addEventListener('click',function(){
      D.querySelectorAll('.rng').forEach(function(b){ b.classList.remove('active'); b.setAttribute('aria-pressed','false'); });
      btn.classList.add('active'); btn.setAttribute('aria-pressed','true');
      hideTip();
      renderChart(btn.getAttribute('data-range'),true);
    });
  });

  D.querySelectorAll('.ptab').forEach(function(tab){
    tab.addEventListener('click',function(){
      var target=tab.getAttribute('data-screen');
      D.querySelectorAll('.ptab').forEach(function(t){ t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      tab.classList.add('active'); tab.setAttribute('aria-selected','true');
      D.querySelectorAll('.app-screen').forEach(function(sc){
        sc.classList.toggle('active',sc.getAttribute('data-screen')===target);
      });
    });
  });

  var cycle='m';
  function setCycle(c){
    cycle=c;
    D.querySelectorAll('.ptoggle button').forEach(function(b){ b.classList.toggle('active',b.getAttribute('data-cycle')===c); });
    D.querySelectorAll('.amount').forEach(function(a){
      a.textContent=(c==='m')?a.getAttribute('data-m'):a.getAttribute('data-a');
    });
  }
  D.querySelectorAll('.ptoggle button').forEach(function(b){
    b.addEventListener('click',function(){ setCycle(b.getAttribute('data-cycle')); });
  });

  var pm=D.getElementById('projMonthly'),py=D.getElementById('projYears');
  function updateProj(){
    if(!pm||!py) return;
    var m=+pm.value,y=+py.value,total=m*12*y;
    D.getElementById('projMonthlyOut').textContent=fmtInt(m)+' MAD';
    D.getElementById('projMonthlyVal').textContent=fmtInt(m)+' MAD';
    D.getElementById('projYearsVal').textContent=y+' an'+(y>1?'s':'');
    D.getElementById('projTotal').textContent=fmtInt(total)+' MAD';
    D.getElementById('projHorizon').textContent='SUR '+y+' AN'+(y>1?'S':'')+' · 0 %';
  }
  if(pm&&py){ pm.addEventListener('input',updateProj); py.addEventListener('input',updateProj); updateProj(); }

  var form=D.getElementById('waitForm');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var email=D.getElementById('wfEmail'),msg=D.getElementById('formMsg');
      var val=(email&&email.value||'').trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)){
        if(msg){ msg.textContent='Entrez une adresse email valide pour continuer (démo).'; }
        if(email) email.focus();
        return;
      }
      if(msg) msg.textContent='';
      form.style.display='none';
      var ok=D.getElementById('formOk');
      if(ok) ok.hidden=false;
    });
  }

  function startChart(){ renderChart(currentRange,true); }
  renderChart('1J',false);

  var loader=D.getElementById('loader'),bar=D.getElementById('ldBar'),pct=D.getElementById('ldPct'),log=D.getElementById('ldLog');
  var steps=[
    ["Vérification de l'intégrité","OK"],
    ["Chargement des poches","03"],
    ["Calcul des positions","MAD · EUR · USD"],
    ["Lecture des taux","INDICATIFS"],
    ["Ouverture du tableau de bord",""]
  ];
  var done=false;
  function finish(){
    if(done) return; done=true;
    if(loader){
      if(pct) pct.textContent='PRÊT';
      loader.classList.add('done');
      setTimeout(function(){ loader.style.display='none'; },950);
    }
    startChart();
  }
  if(reduced){
    if(loader) loader.style.display='none';
    startChart();
  }else if(loader){
    var step=0;
    (function next(){
      if(step>=steps.length){ setTimeout(finish,250); return; }
      var row=D.createElement('div');
      row.innerHTML=steps[step][0]+' … <b>'+(steps[step][1]||'OK')+'</b>';
      if(log) log.appendChild(row);
      step++;
      var p=Math.round(step/steps.length*100);
      if(bar) bar.style.width=p+'%';
      if(pct){ pct.textContent=(p<10?'0':'')+p; var head=pct.previousElementSibling; if(head) head.textContent='INITIALISATION — '+p+'%'; }
      setTimeout(next,240);
    })();
    setTimeout(finish,2800);
  }else{
    startChart();
  }
})();

document.addEventListener("keydown",function(e){if(e.key==="Escape"){try{parent.postMessage({atlasCase:"close"},"*")}catch(x){}}});
