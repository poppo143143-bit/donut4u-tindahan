/* ---------- ULAT ---------- */
function vUlat(){
  var t0=dayStart(),sales=0,profit=0,n=0,utangToday=0;
  S.sales.forEach(function(s){if(s.t>=t0){n++;profit+=s.profit;if(s.cid)utangToday+=s.total;else sales+=s.total}});
  var low=S.products.filter(function(p){return p.stock<=p.low});
  var recent=S.sales.slice(-8).reverse();
  var data=JSON.stringify(S);
  return '<div class="stats"><div class="stat"><div class="sub">Benta ngayon (cash)</div><div class="big">'+peso(sales)+'</div></div>'
  +'<div class="stat"><div class="sub">Tubo ngayon</div><div class="big good">'+peso(profit)+'</div></div>'
  +'<div class="stat"><div class="sub">Naitalang utang ngayon</div><div class="big">'+peso(utangToday)+'</div></div>'
  +'<div class="stat"><div class="sub">Bilang ng benta</div><div class="big">'+n+'</div></div></div>'
  +'<div class="card"><h2>Paubos na ang stock</h2>'+(low.length?low.map(function(p){return '<div class="line"><span>'+esc(p.name)+'</span><span class="num bad">'+p.stock+' na lang</span></div>'}).join(""):'<div class="sub">Maayos pa ang lahat ng stock.</div>')+'</div>'
  +'<div class="card"><h2>Huling mga benta</h2>'+(recent.length?recent.map(function(s){return '<div class="line"><div class="grow"><div>'+esc(s.items.map(function(i){return i.qty+"× "+i.name}).join(", "))+'</div><div class="sub">'+fmtDate(s.t)+(s.cid?' <span class="pill u">Utang</span>':'')+'</div></div><div class="num">'+peso(s.total)+'</div></div>'}).join(""):'<div class="sub">Wala pang benta.</div>')+'</div>'
  +'<div class="card"><h2>Lisensya</h2>'+(LIC?'<div class="good"><b>Naka-activate na. Salamat!</b></div>':'<div class="sub">Libreng trial: '+trialDays()+' araw na lang.</div><div style="height:8px"></div><button class="btn tag" data-buy="1">Bilhin / I-activate (\u20B1'+PRICE+')</button>')+'</div>'
  +'<div class="card"><h2>Kapag tinap ang produkto</h2><div class="sub">Piliin kung ano ang mangyayari sa Benta.</div><div style="height:8px"></div><button class="btn '+((S.tapMode||"add")==="add"?'':'alt')+'" data-tapmode="add" style="margin-bottom:8px">Idagdag agad sa cart (1)</button><button class="btn '+(S.tapMode==="qty"?'':'alt')+'" data-tapmode="qty">Itanong muna ang dami</button></div>'
  +'<div class="card"><h2>Pangalan ng tindahan</h2><div class="row"><input id="shop" placeholder="Hal. Tindahan ni Aling Rosa" value="'+esc(S.shop||"")+'"><button class="btn small" data-saveshop="1">I-save</button></div></div>'
  +'<div class="card"><h2>Backup</h2><div class="sub">Naka-save ang datos sa phone na ito. Kopyahin ang backup at itago sa Notes o ipadala sa sarili mo.</div>'
  +'<label for="bk">Backup code</label><textarea id="bk" readonly>'+esc(data)+'</textarea><div style="height:8px"></div><button class="btn" data-copybk="1">Kopyahin ang backup</button>'
  +'<label for="rs">I-paste dito ang backup para ibalik</label><textarea id="rs" placeholder="I-paste ang backup code"></textarea><div style="height:8px"></div><button class="btn alt" data-restore="1">'+(restoreArm?'Sigurado ka ba? Tap ulit para ibalik':'Ibalik ang backup')+'</button></div>'
  +(S.sample?'<button class="btn bad" data-clearsample="1">'+(clearArm?'Sigurado ka ba? Tap ulit':'Burahin ang halimbawa')+'</button>':'');
}

/* ---------- EVENTS ---------- */
document.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  var d=b.dataset;
  if(d.store){var si=$("setshop");if(si)setShop=si.value;pickStore=d.store;render();return}
  if(d.start){setShop=$("setshop").value.trim();startStore(pickStore,setShop);tab="benta";render();return}
  if(d.cat!==undefined&&b.hasAttribute("data-cat")){catSel=d.cat;render();return}
  if(d.tab){tab=d.tab;editId=null;openCust=null;delArm=false;restoreArm=false;clearArm=false;render();$("view").scrollTop=0;return}
  if(d.buy){showBuy=true;render();$("view").scrollTop=0;return}
  if(d.buyback){showBuy=false;render();return}
  if(d.copydev){try{navigator.clipboard.writeText(getDev()).then(function(){toast("Nakopya ang Device ID")},function(){toast("Hindi makopya. Isulat ito.")})}catch(er){toast("Hindi makopya. Isulat ito.")}return}
  if(d.copybk2){try{navigator.clipboard.writeText(JSON.stringify(S)).then(function(){toast("Nakopya ang backup. I-paste sa Notes.")},function(){toast("Hindi makopya")})}catch(er){toast("Hindi makopya")}return}
  if(d.activate){var code=$("lic").value.trim();if(!code){toast("I-paste muna ang code");return}
    verifyCode(code,getDev()).then(function(ok){
      if(ok){lsSet("donut4u_lic",code);LIC=true;showBuy=false;toast("Salamat! Naka-activate na");render()}
      else toast("Mali ang code. Dapat para sa Device ID na ito.")
    }).catch(function(){toast("Hindi ma-check ang code sa phone na ito")});return}
  if(d.add){var p=prod(d.add);if(!p)return;if(S.tapMode==="qty"){askQty=p.id;renderQty()}else addToCart(p.id,1);return}
  if(d.qtyok){var n=parseInt($("qtyin").value,10);if(isNaN(n)||n<1){toast("Isulat ang dami");return}var qid=askQty;askQty=null;renderQty();addToCart(qid,n);return}
  if(d.qtyno){askQty=null;renderQty();return}
  if(d.gocart){var c=$("cart");if(c)c.scrollIntoView({behavior:"smooth",block:"start"});return}
  if(d.tapmode){S.tapMode=d.tapmode;save();toast("Na-save");render();return}
  if(d.inc){var p2=prod(d.inc);if(p2&&cart[d.inc]<p2.stock)cart[d.inc]++;else toast("Ubos na ang stock");renderGrid();renderCart();return}
  if(d.dec){cart[d.dec]--;if(cart[d.dec]<=0)delete cart[d.dec];renderGrid();renderCart();return}
  if(d.clearcart){cart={};renderGrid();renderCart();return}
  if(d.pay){checkout(d.pay);return}
  if(d.edit){editId=d.edit;delArm=false;render();$("view").scrollTop=0;return}
  if(d.canceledit){editId=null;delArm=false;render();return}
  if(d.saveprod){saveProd();return}
  if(d.delprod){if(!delArm){delArm=true;render();return}S.products=S.products.filter(function(x){return x.id!==d.delprod});delete cart[d.delprod];editId=null;delArm=false;save();toast("Nabura");render();return}
  if(d.addcust){var nm=$("newcust").value.trim();if(!nm){toast("Isulat ang pangalan");return}S.customers.push({id:uid(),name:nm});save();render();return}
  if(d.cust){openCust=d.cust;render();$("view").scrollTop=0;return}
  if(d.back){openCust=null;render();return}
  if(d.paydebt){var amt=parseFloat($("payamt").value);if(isNaN(amt)||amt<=0){toast("Isulat ang halaga");return}S.payments.push({id:uid(),cid:d.paydebt,t:Date.now(),amt:amt});save();toast("Natanggap ang bayad");render();return}
  if(d.saveshop){S.shop=$("shop").value.trim();save();toast("Na-save");renderTabs();return}
  if(d.copybk){var ta=$("bk");ta.select();try{navigator.clipboard.writeText(ta.value).then(function(){toast("Nakopya na")},function(){toast("I-copy mula sa kahon")})}catch(er){toast("I-copy mula sa kahon")}return}
  if(d.restore){
    var txt=$("rs").value.trim();
    if(!txt){toast("I-paste muna ang backup code");return}
    var obj;try{obj=JSON.parse(txt)}catch(er){toast("Hindi tama ang backup code");return}
    if(!obj||!Array.isArray(obj.products)){toast("Hindi tama ang backup code");return}
    if(!restoreArm){restoreArm=true;b.textContent="Sigurado ka ba? Tap ulit para ibalik";return}
    S=obj;S.sales=S.sales||[];S.customers=S.customers||[];S.payments=S.payments||[];restoreArm=false;cart={};save();toast("Naibalik na");render();return}
  if(d.clearsample){if(!clearArm){clearArm=true;render();return}S.products=[];S.sample=false;clearArm=false;cart={};save();toast("Nabura ang halimbawa");render();return}
});
document.addEventListener("input",function(e){
  if(e.target.id==="q"){q=e.target.value;renderGrid()}
  if(e.target.id==="cash")updateChange();
});
document.addEventListener("change",function(e){
  if(e.target.id==="cust"){$("newc").hidden=e.target.value!=="new"}
});
checkLic().then(function(){render()},function(){render()});
