(function(){
  try{
    var l = localStorage.getItem("ap-lang") || "fr";
    if(["fr","ar","en"].indexOf(l) < 0) l = "fr";
    document.documentElement.lang = l;
    document.documentElement.dir = (l === "ar") ? "rtl" : "ltr";
  }catch(e){ document.documentElement.lang = "fr"; }
})();
