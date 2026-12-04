const T={
fr:{title:"Atlas Pixel — Sites pour salons",logo:"ATLAS PIXEL",nav1:"Ce qu'on fait",nav2:"Démo",nav3:"Tarifs",lang:"العربية",heroEyebrow:"Sites pour salons de coiffure",heroTitle:"Votre salon, <em>en ligne</em> en quelques jours.",heroSub:"Une page claire, mobile, en français et en arabe, avec réservation sur WhatsApp.",heroBtn1:"Voir les tarifs",heroBtn2:"Voir la démo",stat1:"1 page",stat1c:"Tout sur une page",stat2:"FR + AR",stat2c:"Deux langues",stat3:"WhatsApp",stat3c:"Réservation directe",heroCap:"Une grille vide devient votre site.",hmeta1:"Résolution",hmeta2:"Mobile",whatTitle:"Ce qu'on fait",whatLead:"Une seule page, faite pour convertir : réserver, trouver, comprendre.",card1t:"Réservation WhatsApp",card1p:"Un bouton direct, sans formulaire compliqué.",card2t:"Adresse, horaires, prix",card2p:"Tout ce que le client cherche en premier.",card3t:"Français et arabe",card3p:"Deux langues, un seul site, un vrai confort.",demoTitle:"Votre site, pixel par pixel.",demoLead:"Glissez pour voir la page se construire, du flou au net.",resLabel:"Résolution",chip1:"Mobile d'abord",chip2:"Chargement rapide",chip3:"Sans abonnement caché",step1t:"On cadre",step1p:"Un échange court sur votre salon et vos services.",step2t:"On construit",step2p:"La page prend forme, en texte et en pixels.",step3t:"On met en ligne",step3p:"Vous partagez le lien, les clients réservent.",priceTitle:"Tarifs",plan1t:"Essentiel",price1:"[ prix a fixer ] DH",plan1a:"Une page mobile",plan1b:"Français et arabe",plan1c:"Bouton WhatsApp",plan2t:"Complet",price2:"[ prix a fixer ] DH",plan2a:"Tout l'essentiel",plan2b:"Prix et horaires",plan2c:"Mise en ligne accompagnée",priceNote:"Prix fixe annoncé avant de commencer.",ctaTitle:"Prêt à avoir votre site ?",ctaSub:"Un message suffit pour commencer votre page.",ctaBtn:"Écrire sur WhatsApp",foot1:"© Atlas Pixel",foot2:"Meknès, Maroc"},
ar:{title:"أطلس بيكسل — مواقع لصالونات الحلاقة",logo:"أطلس بيكسل",nav1:"خدماتنا",nav2:"نموذج",nav3:"الأسعار",lang:"Français",heroEyebrow:"مواقع لصالونات الحلاقة",heroTitle:"صالونك <em>على الإنترنت</em> في أيام قليلة.",heroSub:"صفحة واضحة وسريعة على الهاتف، بالفرنسية والعربية، مع الحجز عبر واتساب.",heroBtn1:"اطلع على الأسعار",heroBtn2:"شاهد النموذج",stat1:"صفحة واحدة",stat1c:"كل شيء في صفحة",stat2:"فرنسية + عربية",stat2c:"لغتان",stat3:"واتساب",stat3c:"حجز مباشر",heroCap:"شبكة فارغة تصبح موقعك.",hmeta1:"الدقة",hmeta2:"الهاتف",whatTitle:"ما نقوم به",whatLead:"صفحة واحدة مصممة لتحقيق هدفها: الحجز، الوصول، والفهم.",card1t:"الحجز عبر واتساب",card1p:"زر مباشر، دون أي استمارة معقدة.",card2t:"العنوان، المواعيد، الأسعار",card2p:"كل ما يبحث عنه الزبون أولا.",card3t:"الفرنسية والعربية",card3p:"لغتان، موقع واحد، وراحة حقيقية.",demoTitle:"موقعك، بكسل ببكسل.",demoLead:"اسحب لترى الصفحة تتشكل، من الضبابي إلى الواضح.",resLabel:"الدقة",chip1:"الهاتف أولا",chip2:"تحميل سريع",chip3:"بدون اشتراك خفي",step1t:"نحدد",step1p:"حديث قصير عن صالونك وخدماتك.",step2t:"نبني",step2p:"تأخذ الصفحة شكلها، نصا وبكسلا.",step3t:"ننشر",step3p:"تشارك الرابط، والزبائن يحجزون.",priceTitle:"الأسعار",plan1t:"الأساسي",price1:"[ prix a fixer ] DH",plan1a:"صفحة للهاتف",plan1b:"الفرنسية والعربية",plan1c:"زر واتساب",plan2t:"الشامل",price2:"[ prix a fixer ] DH",plan2a:"كل الأساسيات",plan2b:"الأسعار والمواعيد",plan2c:"نشر ومرافقة",priceNote:"ثمن ثابت يعلن قبل البدء.",ctaTitle:"مستعد لموقعك؟",ctaSub:"رسالة واحدة تكفي لبدء صفحتك.",ctaBtn:"راسلنا على واتساب",foot1:"© أطلس بيكسل",foot2:"مكناس، المغرب"}};

const WA_NUMBER="";
let L=localStorage.getItem('ap-lang')||'fr';

function setLang(l){
  L=l;
  localStorage.setItem('ap-lang',l);
  const h=document.documentElement;
  h.lang=l;
  h.dir=l==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(e=>{
    const v=T[l][e.dataset.i];
    if(v===undefined)return;
    if(e.hasAttribute('data-html')||v.indexOf('<')>-1)e.innerHTML=v;
    else e.textContent=v;
  });
  const b=document.getElementById('lang');
  if(b)b.textContent=l==='ar'?'Français':'العربية';
  const msg=l==='ar'?'السلام، أريد موقعا لصالوني':'Bonjour, je voudrais un site pour mon salon';
  const wa=document.getElementById('wa');
  if(wa)wa.href=WA_NUMBER?`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`:'#contact';
}

document.getElementById('lang').onclick=()=>setLang(L==='fr'?'ar':'fr');
setLang(L);

const P={
  chat:["01111110","11111111","11000011","11011011","11000011","11111111","01111110","00011000"],
  pin:["00111100","01111110","11100111","11000011","11100111","01111110","00111100","00011000"],
  dual:[".#..####","#..##..#","#..#.##.","####..#.","#..#..#.","#..#.##.","#..#####","........"]
};
const D={
  1:["..#..",".##..","..#..","..#..","..#..","..#..",".###."],
  2:[".###.","#...#","....#","...#.","..#..",".#...","#####"],
  3:["####.","....#","....#",".###.","....#","....#","####."]
};

document.querySelectorAll('[data-px]').forEach(el=>{
  const k=el.dataset.px;
  if(el.classList.contains('prow')||k==='40'){
    for(let i=0;i<40;i++){
      const s=document.createElement('span');
      s.style.setProperty('--i',i);
      el.appendChild(s);
    }
    return;
  }
  const digit=/^0?[123]$/.test(k);
  const n=digit?+k.slice(-1):0;
  const rows=digit?D[n]:(P[k]||P.chat);
  const cols=digit?5:8;
  rows.forEach((row,ri)=>{
    for(let ci=0;ci<cols;ci++){
      const s=document.createElement('span');
      const lit=row[ci]==='1'||row[ci]==='#';
      if(digit){
        if(!lit)s.className='off';
      }else{
        if(lit)s.className='on';
        s.style.transitionDelay=(ci*30)+'ms';
      }
      el.appendChild(s);
    }
  });
});

const pio=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){
    e.target.classList.add('in');
    pio.unobserve(e.target);
  }
}),{threshold:.2});
document.querySelectorAll('.prow').forEach(e=>pio.observe(e));

const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){
    e.target.classList.add('in');
    io.unobserve(e.target);
  }
}),{threshold:.15});
document.querySelectorAll('.rv').forEach(e=>io.observe(e));
setTimeout(()=>document.querySelectorAll('.rv').forEach(e=>e.classList.add('in')),3000);
