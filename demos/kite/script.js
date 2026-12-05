(function(){
  var D=document, W=window;
  var reduced=W.matchMedia&&W.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var loader=D.getElementById("loader");
  if(loader){
    setTimeout(function(){loader.classList.add("done");},reduced?0:1500);
  }

  D.documentElement.classList.add("js");
  var rvs=D.querySelectorAll(".rv");
  if("IntersectionObserver" in W){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target);}
      });
    },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    rvs.forEach(function(el){io.observe(el);});
  }else{
    rvs.forEach(function(el){el.classList.add("on");});
  }
  setTimeout(function(){rvs.forEach(function(el){el.classList.add("on");});},2800);

  var counted=false;
  function countUp(el){
    var target=parseFloat(el.getAttribute("data-count"))||0;
    var suffix=el.getAttribute("data-suffix")||"";
    var start=null;
    function tick(ts){
      if(!start)start=ts;
      var p=Math.min(1,(ts-start)/1200);
      var e=1-Math.pow(1-p,3);
      el.textContent=Math.round(target*e)+suffix;
      if(p<1)requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var stats=D.querySelector(".stat-row");
  if(stats){
    var so=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting&&!counted){
          counted=true;
          D.querySelectorAll("[data-count]").forEach(countUp);
          so.disconnect();
        }
      });
    },{threshold:.4});
    so.observe(stats);
  }

  var sun=D.querySelector(".hero-sun"), dots=D.querySelector(".hero-dots");
  if(!reduced&&(sun||dots)){
    var ticking=false;
    var onScroll=function(){
      if(ticking)return;
      ticking=true;
      requestAnimationFrame(function(){
        var y=W.scrollY||W.pageYOffset||0;
        if(sun)sun.style.transform="translate3d(0,"+(y*.12)+"px,0)";
        if(dots)dots.style.transform="translate3d(0,"+(y*-.07)+"px,0)";
        ticking=false;
      });
    };
    W.addEventListener("scroll",onScroll,{passive:true});
  }

  var game=D.getElementById("game");
  if(game){
    var board=D.getElementById("board");
    var token=D.getElementById("token");
    var scoreEl=D.getElementById("score");
    var codeEl=D.getElementById("codeLine");
    var win=D.getElementById("win");
    var resetBtn=D.getElementById("resetGame");
    var starEls=Array.prototype.slice.call(D.querySelectorAll(".board .star"));
    var starPos=[[3,0],[0,1],[6,3]];
    var pos={x:3,y:2};
    var score=0;
    var got=[false,false,false];
    var cols=7,rows=5;
    var dirs={up:[0,-1,"↑"],down:[0,1,"↓"],left:[-1,0,"←"],right:[1,0,"→"]};

    function setCode(dir){
      codeEl.innerHTML='<span class="c-kw">quand</span> flèche <span class="c-str">'+dir+'</span> : héros.<span class="c-fn">avance</span>()';
    }
    function render(){
      token.style.left=(pos.x*100/cols)+"%";
      token.style.top=(pos.y*100/rows)+"%";
    }
    function move(d){
      if(win.classList.contains("show"))return;
      var delta=dirs[d];
      if(!delta)return;
      var nx=Math.max(0,Math.min(cols-1,pos.x+delta[0]));
      var ny=Math.max(0,Math.min(rows-1,pos.y+delta[1]));
      if(nx===pos.x&&ny===pos.y)return;
      pos.x=nx;pos.y=ny;
      render();
      setCode(delta[2]);
      for(var i=0;i<starPos.length;i++){
        if(!got[i]&&starPos[i][0]===pos.x&&starPos[i][1]===pos.y){
          got[i]=true;
          starEls[i].classList.add("got");
          score++;
          scoreEl.textContent=score;
          if(score===starPos.length)win.classList.add("show");
        }
      }
    }
    function reset(){
      pos={x:3,y:2};
      score=0;
      got=[false,false,false];
      starEls.forEach(function(s){s.classList.remove("got");});
      scoreEl.textContent="0";
      win.classList.remove("show");
      setCode("→");
      render();
    }
    game.addEventListener("click",function(){game.focus();});
    game.addEventListener("keydown",function(e){
      var map={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right"};
      if(map[e.key]){e.preventDefault();move(map[e.key]);}
    });
    Array.prototype.forEach.call(D.querySelectorAll(".dpad button"),function(btn){
      btn.addEventListener("click",function(){
        move(btn.getAttribute("data-move"));
        game.focus();
      });
    });
    if(resetBtn)resetBtn.addEventListener("click",reset);
    render();
  }

  var form=D.getElementById("trialForm");
  var success=D.getElementById("formSuccess");
  if(form&&success){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      if(!form.checkValidity()){form.reportValidity();return;}
      form.style.display="none";
      success.classList.add("show");
      success.scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});
    });
  }
  var resetForm=D.getElementById("resetForm");
  if(resetForm&&form&&success){
    resetForm.addEventListener("click",function(){
      success.classList.remove("show");
      form.style.display="";
      form.reset();
      form.scrollIntoView({behavior:reduced?"auto":"smooth",block:"center"});
    });
  }
})();

document.addEventListener("keydown",function(e){if(e.key==="Escape"){try{parent.postMessage({atlasCase:"close"},"*")}catch(x){}}});
