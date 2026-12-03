var KEY="donut4u_tindahan_v1";
function uid(){return Math.random().toString(36).slice(2,9)}
var STORES=[
 {k:"sari",n:"Sari-sari store",items:[["Lucky Me Pancit Canton",14,11.5,24,"Pagkain"],["Piattos 40g",18,14,10,"Pagkain"],["Itlog (piraso)",9,7.5,30,"Pagkain"],["Coke Mismo 295ml",20,16,12,"Inumin"],["Kopiko Brown (sachet)",9,7.5,40,"Inumin"],["Safeguard Sabon",42,36,6,"Gamit"],["Load P20",21,20.2,100,"Load"]]},
 {k:"kainan",n:"Carinderia / Kainan",items:[["Kanin (order)",15,6,50,"Kanin"],["Adobo",45,28,20,"Ulam"],["Sinigang",50,32,15,"Ulam"],["Pritong Isda",40,25,15,"Ulam"],["Gulay",30,15,15,"Ulam"],["Softdrink",20,15,24,"Inumin"]]},
 {k:"tea",n:"Milk tea / Coffee / Meryenda",items:[["Milk Tea Regular",60,22,100,"Milk Tea"],["Milk Tea Large",80,28,100,"Milk Tea"],["Wintermelon",65,24,100,"Milk Tea"],["Pearl add-on",10,3,200,"Extra"],["Fries",50,25,40,"Meryenda"]]},
 {k:"hardware",n:"Hardware / Construction",items:[["Pako 2 pulgada (kilo)",90,70,30,"Pako"],["Pintura puti 1L",220,170,10,"Pintura"],["Semento (bag)",260,235,20,"Semento"],["Tape measure",120,85,8,"Gamit"],["Liha (piraso)",15,9,40,"Gamit"]]},
 {k:"botika",n:"Botika / Health items",items:[["Paracetamol 500mg (tablet)",3,1.8,200,"Gamot"],["Alcohol 70% 60ml",35,26,20,"Gamit"],["Face mask (piraso)",5,2.5,100,"Gamit"],["Vitamin C (tablet)",8,5,150,"Vitamins"]]},
 {k:"damit",n:"Damit / Sapatos / Ukay",items:[["T-shirt",199,110,20,"Pantaas"],["Shorts",179,95,15,"Pambaba"],["Tsinelas",99,55,25,"Sapatos"],["Medyas (pares)",49,25,40,"Iba"]]},
 {k:"iba",n:"Iba pa (blangko)",items:[]}
];
function seed(){return {setup:false,shop:"",sample:false,products:[],sales:[],customers:[],payments:[]}}
function startStore(k,shop){
  var st=STORES.find(function(x){return x.k===k})||STORES[STORES.length-1];
  S.shop=shop||"";S.setup=true;S.sample=st.items.length>0;
  S.products=st.items.map(function(x){return{id:uid(),name:x[0],price:x[1],cost:x[2],stock:x[3],low:5,cat:x[4]}});
  save();
}
function load(){try{var r=localStorage.getItem(KEY);if(r){var d=JSON.parse(r);if(d&&d.products){if(d.setup===undefined)d.setup=true;return d}}}catch(e){}return seed()}
var S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function peso(n){return "₱"+(Math.round(n*100)/100).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2})}
function $(id){return document.getElementById(id)}
function toast(t){var el=$("toast");el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(function(){el.hidden=true},2200)}
function dayStart(){var d=new Date();d.setHours(0,0,0,0);return d.getTime()}
function fmtDate(t){return new Date(t).toLocaleString("en-PH",{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}
function balance(cid){
  var u=0,p=0;
  S.sales.forEach(function(s){if(s.cid===cid)u+=s.total});
  S.payments.forEach(function(x){if(x.cid===cid)p+=x.amt});
  return Math.round((u-p)*100)/100;
}
function prod(id){return S.products.find(function(p){return p.id===id})}


