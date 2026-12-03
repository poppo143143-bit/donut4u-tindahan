var askQty=null;
var tab="benta", cart={}, q="", catSel="", editId=null, delArm=false, openCust=null, restoreArm=false, clearArm=false;
var TABS=[["benta","Benta"],["produkto","Produkto"],["utang","Utang"],["ulat","Ulat"]];

function renderTabs(){
  $("tabs").innerHTML=TABS.map(function(t){return '<button data-tab="'+t[0]+'" aria-current="'+(tab===t[0])+'">'+t[1]+'</button>'}).join("");
  $("shopname").textContent=(S.shop||"")+(LIC?"":(S.shop?" \u00b7 ":"")+"Trial: "+trialDays()+" araw");
}
var pickStore="sari";
function vSetup(){
  return '<div class="card"><h2>Anong klase ng tindahan mo?</h2><div class="sub">Pipili tayo ng halimbawang produkto. Mapapalitan mo lahat mamaya.</div><div style="height:10px"></div>'
  +STORES.map(function(x){return '<button class="btn '+(pickStore===x.k?'':'alt')+'" style="margin-bottom:8px;text-align:left" data-store="'+x.k+'" aria-pressed="'+(pickStore===x.k)+'">'+x.n+'</button>'}).join("")
  +'<label for="setshop">Pangalan ng tindahan</label><input id="setshop" placeholder="Hal. Tindahan ni Aling Rosa" value="'+esc(setShop)+'"><div style="height:12px"></div><button class="btn tag" data-start="1">Simulan</button></div>';
}
var setShop="";
function render(){
  var tl=trialLeftMs();
  if(!LIC&&(tl<=0||showBuy)){renderLock(tl);return}
  if(!S.setup){updateBar();$("tabs").innerHTML="";$("shopname").textContent="";$("view").innerHTML=vSetup();return}
  renderTabs();
  var v=$("view");
  if(tab==="benta")v.innerHTML=vBenta();
  if(tab==="produkto")v.innerHTML=vProdukto();
  if(tab==="utang")v.innerHTML=vUtang();
  if(tab==="ulat")v.innerHTML=vUlat();
  if(tab==="benta"){renderGrid();renderCart()}
  updateBar();
}

/* ---------- BENTA ---------- */
function vBenta(){
  var note=S.sample?'<div class="note">Halimbawa lang ang mga produkto. Pumunta sa <b>Ulat</b> at i-tap ang "Burahin ang halimbawa" kapag handa ka nang maglagay ng sarili mong produkto.</div>':"";
  var cats=[];S.products.forEach(function(p){if(p.cat&&cats.indexOf(p.cat)<0)cats.push(p.cat)});
  var chips=cats.length?'<div style="display:flex;gap:6px;overflow-x:auto;padding:10px 0 2px">'+['Lahat'].concat(cats).map(function(c){var on=(c==="Lahat"?!catSel:catSel===c);return '<button class="btn small '+(on?'':'alt')+'" style="white-space:nowrap" data-cat="'+(c==="Lahat"?"":esc(c))+'">'+esc(c)+'</button>'}).join("")+'</div>':'';
  return note+'<input id="q" type="search" placeholder="Hanapin ang produkto" value="'+esc(q)+'" autocomplete="off">'+chips+'<div class="sub" style="margin-top:8px">I-tap ang produkto para idagdag sa cart.</div><div style="height:6px"></div><div class="grid" id="grid"></div><div id="cart" style="margin-top:14px"></div>';
}
function renderGrid(){
  var list=S.products.filter(function(p){return p.name.toLowerCase().indexOf(q.toLowerCase())>=0&&(!catSel||p.cat===catSel)});
  if(!S.products.length){$("grid").innerHTML='<div class="empty" style="grid-column:1/-1">Wala pang produkto. Pumunta sa Produkto para magdagdag.</div>';return}
  if(!list.length){$("grid").innerHTML='<div class="empty" style="grid-column:1/-1">Walang nahanap.</div>';return}
  $("grid").innerHTML=list.map(function(p){
    var inCart=cart[p.id]||0, out=p.stock-inCart<=0;
    return '<button class="prod" data-add="'+p.id+'"'+(out?' disabled':'')+'><b>'+esc(p.name)+'</b><span class="price">'+peso(p.price)+'</span><span class="stock'+(p.stock<=p.low?' low':'')+'">'+(out?'Ubos na':'Stock: '+(p.stock-inCart))+(inCart?' · '+inCart+' sa cart':'')+'</span></button>';
  }).join("");
}
function cartCount(){var n=0;for(var id in cart){if(prod(id))n+=cart[id]}return n}
function updateBar(){
  var el=$("cartbar"),n=cartCount();
  if(tab!=="benta"||!n||!S.setup){el.hidden=true;el.innerHTML="";return}
  el.hidden=false;
  el.innerHTML='<button class="cartbar" data-gocart="1"><span>'+n+' sa cart</span><span>'+peso(cartTotal())+' \u00b7 Tingnan \u203a</span></button>';
}
function addToCart(id,n){
  var p=prod(id);if(!p)return;
  var cur=cart[id]||0;
  if(cur+n>p.stock){toast("Kulang ang stock");return}
  cart[id]=cur+n;toast("+"+n+" "+p.name);renderGrid();renderCart();
}
function renderQty(){
  var el=$("qtysheet");
  if(!askQty||!prod(askQty)){askQty=null;el.hidden=true;el.innerHTML="";return}
  var p=prod(askQty);
  el.hidden=false;
  el.innerHTML='<div class="sheet"><div class="card"><h2>'+esc(p.name)+'</h2><div class="sub">'+peso(p.price)+' \u00b7 Stock: '+(p.stock-(cart[p.id]||0))+'</div><label for="qtyin">Ilan?</label><input id="qtyin" type="number" inputmode="numeric" min="1" value="1"><div style="height:12px"></div><button class="btn" data-qtyok="1">Idagdag sa cart</button><div style="height:8px"></div><button class="btn alt" data-qtyno="1">Kanselahin</button></div></div>';
  setTimeout(function(){var i=$("qtyin");if(i){i.focus();i.select()}},50);
}
function cartTotal(){var t=0;for(var id in cart){var p=prod(id);if(p)t+=p.price*cart[id]}return Math.round(t*100)/100}
function renderCart(){
  updateBar();
  var ids=Object.keys(cart).filter(function(id){return prod(id)});
  var el=$("cart");
  if(!ids.length){el.innerHTML='<div class="empty">Walang laman ang cart. I-tap ang produkto para idagdag.</div>';return}
  var total=cartTotal();
  var opts='<option value="">Pumili ng customer</option>'+S.customers.map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+' ('+peso(balance(c.id))+')</option>'}).join("")+'<option value="new">+ Bagong customer</option>';
  el.innerHTML='<div class="card"><h2>Cart</h2>'+ids.map(function(id){var p=prod(id);return '<div class="line"><div class="grow"><b>'+esc(p.name)+'</b><div class="sub">'+peso(p.price)+' bawat isa</div></div><div class="qty"><button data-dec="'+id+'" aria-label="Bawasan">−</button><span class="num">'+cart[id]+'</span><button data-inc="'+id+'" aria-label="Dagdagan">+</button></div><div class="num" style="min-width:76px;text-align:right">'+peso(p.price*cart[id])+'</div></div>'}).join("")
  +'<div class="line"><span>Kabuuan</span><span class="big">'+peso(total)+'</span></div>'
  +'<label for="cash">Bayad ng customer (cash)</label><input id="cash" type="number" inputmode="decimal" min="0" placeholder="'+total+'">'
  +'<div class="row" style="margin:8px 0"><span>Sukli:</span><b class="big" id="change">'+peso(0)+'</b></div>'
  +'<button class="btn" data-pay="cash">Bayad na (Cash)</button>'
  +'<div style="height:14px"></div><label for="cust">O ilista sa utang</label><select id="cust">'+opts+'</select>'
  +'<div id="newc" hidden><label for="newname">Pangalan ng bagong customer</label><input id="newname" placeholder="Hal. Aling Nena"></div>'
  +'<div style="height:10px"></div><button class="btn tag" data-pay="utang">Ilista sa Utang</button>'
  +'<div style="height:10px"></div><button class="btn alt" data-clearcart="1">Alisin lahat sa cart</button></div>';
}
function updateChange(){
  var el=$("change"),c=$("cash");if(!el||!c)return;
  var paid=parseFloat(c.value);var t=cartTotal();
  if(isNaN(paid)){el.textContent=peso(0);el.className="big";return}
  var ch=paid-t;el.textContent=peso(Math.max(ch,0));
  el.className="big "+(ch<0?"bad":"good");
  if(ch<0)el.textContent="Kulang "+peso(-ch);
}
function checkout(kind){
  var ids=Object.keys(cart).filter(function(id){return prod(id)});
  if(!ids.length)return;
  var cid=null;
  if(kind==="utang"){
    var sel=$("cust").value;
    if(!sel){toast("Pumili muna ng customer");return}
    if(sel==="new"){
      var nm=$("newname").value.trim();
      if(!nm){toast("Isulat ang pangalan");return}
      cid=uid();S.customers.push({id:cid,name:nm});
    } else cid=sel;
  } else {
    var paid=parseFloat($("cash").value);
    if(!isNaN(paid)&&paid<cartTotal()){toast("Kulang pa ang bayad");return}
  }
  var items=ids.map(function(id){var p=prod(id);return{id:id,name:p.name,qty:cart[id],price:p.price,cost:p.cost}});
  var total=0,profit=0;
  items.forEach(function(i){total+=i.price*i.qty;profit+=(i.price-i.cost)*i.qty;var p=prod(i.id);p.stock=Math.max(0,p.stock-i.qty)});
  S.sales.push({id:uid(),t:Date.now(),items:items,total:Math.round(total*100)/100,profit:Math.round(profit*100)/100,cid:cid});
  cart={};save();
  toast(kind==="utang"?"Nailista sa utang":"Tapos na ang benta");
  render();
}

/* ---------- PRODUKTO ---------- */
function vProdukto(){
  var p=editId&&editId!=="new"?prod(editId):null;
  if(editId){
    return '<div class="card"><h2>'+(p?'I-edit ang produkto':'Bagong produkto')+'</h2>'
    +'<label for="f-name">Pangalan</label><input id="f-name" value="'+esc(p?p.name:"")+'">'
    +'<label for="f-cat">Kategorya (hindi kailangan)</label><input id="f-cat" placeholder="Hal. Inumin, Ulam, Gamit" value="'+esc(p&&p.cat?p.cat:"")+'">'
    +'<label for="f-price">Presyo ng benta (₱)</label><input id="f-price" type="number" inputmode="decimal" min="0" value="'+(p?p.price:"")+'">'
    +'<label for="f-cost">Puhunan bawat isa (₱)</label><input id="f-cost" type="number" inputmode="decimal" min="0" value="'+(p?p.cost:"")+'">'
    +'<label for="f-stock">Stock ngayon</label><input id="f-stock" type="number" inputmode="numeric" min="0" value="'+(p?p.stock:"")+'">'
    +'<label for="f-low">Paalala kapag ang stock ay hanggang</label><input id="f-low" type="number" inputmode="numeric" min="0" value="'+(p?p.low:5)+'">'
    +'<div style="height:14px"></div><button class="btn" data-saveprod="1">I-save</button>'
    +'<div style="height:8px"></div><button class="btn alt" data-canceledit="1">Kanselahin</button>'
    +(p?'<div style="height:8px"></div><button class="btn bad" data-delprod="'+p.id+'">'+(delArm?'Sigurado ka ba? Tap ulit para burahin':'Burahin ang produkto')+'</button>':'')
    +'</div>';
  }
  return '<button class="btn" data-edit="new">+ Magdagdag ng produkto</button><div style="height:12px"></div>'
  +(S.products.length?'<div class="card">'+S.products.map(function(p){
    return '<button class="line" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-edit="'+p.id+'"><div class="grow"><b>'+esc(p.name)+'</b><div class="sub">'+(p.cat?esc(p.cat)+' · ':'')+'Puhunan '+peso(p.cost)+' · Tubo '+peso(p.price-p.cost)+'</div></div><div style="text-align:right"><div class="num">'+peso(p.price)+'</div><div class="stock'+(p.stock<=p.low?' low':'')+'">Stock: '+p.stock+'</div></div></button>';
  }).join("")+'</div>':'<div class="empty">Wala pang produkto.</div>');
}
function saveProd(){
  var name=$("f-name").value.trim(),price=parseFloat($("f-price").value),cost=parseFloat($("f-cost").value),stock=parseInt($("f-stock").value,10),low=parseInt($("f-low").value,10);
  if(!name){toast("Isulat ang pangalan");return}
  if(isNaN(price)||price<0){toast("Isulat ang presyo");return}
  if(isNaN(cost))cost=0; if(isNaN(stock))stock=0; if(isNaN(low))low=5;
  var cat=$("f-cat").value.trim();
  if(editId==="new")S.products.push({id:uid(),name:name,price:price,cost:cost,stock:stock,low:low,cat:cat});
  else{var p=prod(editId);p.name=name;p.cat=cat;p.price=price;p.cost=cost;p.stock=stock;p.low=low}
  editId=null;delArm=false;save();toast("Na-save");render();
}

/* ---------- UTANG ---------- */
function vUtang(){
  if(openCust){
    var c=S.customers.find(function(x){return x.id===openCust});
    if(c){
      var hist=[];
      S.sales.forEach(function(s){if(s.cid===c.id)hist.push({t:s.t,txt:s.items.map(function(i){return i.qty+"× "+i.name}).join(", "),amt:s.total,pay:false})});
      S.payments.forEach(function(x){if(x.cid===c.id)hist.push({t:x.t,txt:"Bayad",amt:x.amt,pay:true})});
      hist.sort(function(a,b){return b.t-a.t});
      var b=balance(c.id);
      return '<button class="btn alt small" data-back="1">← Bumalik</button><div style="height:10px"></div><div class="card"><h2>'+esc(c.name)+'</h2><div class="sub">Utang ngayon</div><div class="big '+(b>0?'bad':'good')+'">'+peso(b)+'</div>'
      +'<label for="payamt">Magbabayad ng (₱)</label><div class="row"><input id="payamt" type="number" inputmode="decimal" min="0" placeholder="'+Math.max(b,0)+'"><button class="btn small" data-paydebt="'+c.id+'">Tanggapin</button></div></div>'
      +'<div class="card"><h2>Kasaysayan</h2>'+(hist.length?hist.map(function(h){return '<div class="line"><div class="grow"><div>'+esc(h.txt)+'</div><div class="sub">'+fmtDate(h.t)+'</div></div><div class="num '+(h.pay?'good':'')+'">'+(h.pay?'−':'+')+peso(h.amt)+'</div></div>'}).join(""):'<div class="empty">Wala pang utang.</div>')+'</div>';
    }
  }
  var tot=0;S.customers.forEach(function(c){var b=balance(c.id);if(b>0)tot+=b});
  var rows=S.customers.slice().sort(function(a,b){return balance(b.id)-balance(a.id)});
  return '<div class="stat" style="margin-bottom:12px"><div class="sub">Kabuuang utang ng lahat</div><div class="big bad">'+peso(tot)+'</div></div>'
  +'<div class="card"><h2>Magdagdag ng customer</h2><div class="row"><input id="newcust" placeholder="Pangalan"><button class="btn small" data-addcust="1">Idagdag</button></div></div>'
  +(rows.length?'<div class="card">'+rows.map(function(c){var b=balance(c.id);return '<button class="line" style="width:100%;background:none;border:0;border-bottom:1px solid var(--line);text-align:left" data-cust="'+c.id+'"><b class="grow">'+esc(c.name)+'</b><span class="num '+(b>0?'bad':'good')+'">'+peso(b)+'</span></button>'}).join("")+'</div>':'<div class="empty">Wala pang customer na may utang. Ilista ang utang mula sa Benta.</div>');
}

