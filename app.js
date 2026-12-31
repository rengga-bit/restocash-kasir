const defaultProducts = [
  {id:1,name:"Nasi Goreng",category:"Makanan",price:25000,stock:20,emoji:"🍛"},
  {id:2,name:"Ayam Geprek",category:"Makanan",price:22000,stock:16,emoji:"🍗"},
  {id:3,name:"Sate Ayam",category:"Makanan",price:28000,stock:12,emoji:"🍢"},
  {id:4,name:"Mie Goreng",category:"Makanan",price:18000,stock:18,emoji:"🍜"},
  {id:5,name:"Nasi Ayam",category:"Makanan",price:24000,stock:14,emoji:"🍱"},
  {id:6,name:"Salad Buah",category:"Camilan",price:15000,stock:10,emoji:"🥗"},
  {id:7,name:"Es Teh",category:"Minuman",price:8000,stock:40,emoji:"🧋"},
  {id:8,name:"Es Jeruk",category:"Minuman",price:10000,stock:35,emoji:"🍹"},
  {id:9,name:"Kopi Susu",category:"Minuman",price:18000,stock:25,emoji:"☕"},
  {id:10,name:"Matcha Latte",category:"Minuman",price:22000,stock:20,emoji:"🍵"},
  {id:11,name:"French Fries",category:"Camilan",price:15000,stock:22,emoji:"🍟"},
  {id:12,name:"Roti Bakar",category:"Camilan",price:18000,stock:15,emoji:"🥪"}
];

let products = load("restocash-products", defaultProducts);
let cart = [];
let transactions = load("restocash-transactions", []);

const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
function $(selector){ return document.querySelector(selector); }
function $$(selector){ return [...document.querySelectorAll(selector)]; }

function load(key,fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback}catch{return fallback}}
function save(){localStorage.setItem("restocash-products",JSON.stringify(products));localStorage.setItem("restocash-transactions",JSON.stringify(transactions))}

function renderMenu(){
  const category = $(".tab.active")?.dataset.category || "Semua";
  const query = $("#searchInput").value.trim().toLowerCase();
  const filtered = products.filter(p => (category==="Semua"||p.category===category)&&p.name.toLowerCase().includes(query));
  $("#menuGrid").innerHTML = filtered.map(p=>`
    <article class="menu-card ${p.stock<=0?"stock-empty":""}" data-category="${p.category}">
      <span class="stock-tag">Stok ${p.stock}</span>
      <div class="menu-image">${p.emoji||"🍽️"}</div>
      <div class="menu-info"><h3>${escapeHtml(p.name)}</h3><p>${rupiah(p.price)}</p></div>
      <button class="add-menu" data-id="${p.id}" title="Tambah ${escapeHtml(p.name)}" ${p.stock<=0?"disabled":""}>＋</button>
    </article>`).join("") || `<p style="color:#999">Produk tidak ditemukan.</p>`;
}

function renderCart(){
  if(!cart.length){$("#cartList").innerHTML=`<div class="empty-cart"><div><span>▤</span><p>Belum ada item dipilih</p></div></div>`}
  else $("#cartList").innerHTML=cart.map(item=>{
    const p=products.find(x=>x.id===item.id);
    return `<div class="cart-item"><div class="cart-thumb">${p?.emoji||"🍽️"}</div><div class="cart-copy"><strong>${escapeHtml(p.name)}</strong><small>${rupiah(p.price)} × ${item.qty}</small></div><div class="qty-control"><button data-action="minus" data-id="${p.id}">−</button><span>${item.qty}</span><button data-action="plus" data-id="${p.id}">＋</button></div></div>`;
  }).join("");
  const subtotal=cart.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.qty,0);
  const tax=Math.round(subtotal*.1), total=subtotal+tax;
  $("#subtotal").textContent=rupiah(subtotal);$("#tax").textContent=rupiah(tax);$("#total").textContent=rupiah(total);$("#checkoutTotal").textContent=rupiah(total);
  $("#checkoutButton").disabled=!cart.length;
}

function addToCart(id){
  const p=products.find(x=>x.id===id);if(!p||p.stock<=0)return;
  const item=cart.find(x=>x.id===id);
  if(item){if(item.qty<p.stock)item.qty++}else cart.push({id,qty:1});
  renderCart();
}

function escapeHtml(v){const d=document.createElement("div");d.textContent=v;return d.innerHTML}

function totals(){
  const today=new Date().toISOString().slice(0,10);
  const todayTx=transactions.filter(t=>t.date.slice(0,10)===today);
  const food=transactions.flatMap(t=>t.items).filter(i=>i.category==="Makanan").reduce((s,i)=>s+i.price*i.qty,0);
  const drink=transactions.flatMap(t=>t.items).filter(i=>i.category==="Minuman").reduce((s,i)=>s+i.price*i.qty,0);
  const foodQty=transactions.flatMap(t=>t.items).filter(i=>i.category==="Makanan").reduce((s,i)=>s+i.qty,0);
  const drinkQty=transactions.flatMap(t=>t.items).filter(i=>i.category==="Minuman").reduce((s,i)=>s+i.qty,0);
  $("#todaySales").textContent=rupiah(todayTx.reduce((s,t)=>s+t.total,0));$("#todayCount").textContent=`${todayTx.length} transaksi`;
  $("#foodSales").textContent=rupiah(food);$("#foodCount").textContent=`${foodQty} item`;
  $("#drinkSales").textContent=rupiah(drink);$("#drinkCount").textContent=`${drinkQty} item`;
}

function renderHistory(){
  const filter=$("#historyFilter").value;
  const today=new Date().toISOString().slice(0,10);
  const rows=filter==="Hari Ini"?transactions.filter(t=>t.date.slice(0,10)===today):transactions;
  $("#historyTable").innerHTML=rows.map(t=>{
    const cats=[...new Set(t.items.map(i=>i.category))];
    const type=cats.length>1?"mixed":cats[0]?.toLowerCase()=="makanan"?"food":"drink";
    const label=cats.length>1?"Campuran":cats[0];
    return `<tr><td><strong>${t.number}</strong></td><td>${formatDate(t.date)}</td><td>${t.items.map(i=>`${i.qty}× ${escapeHtml(i.name)}`).join(", ")}</td><td><span class="badge ${type}">${label}</span></td><td><strong>${rupiah(t.total)}</strong></td><td><span class="status-paid">Lunas</span></td></tr>`;
  }).join("")||`<tr><td colspan="6" style="text-align:center;color:#999;padding:30px">Belum ada transaksi</td></tr>`;
  totals();
}

function formatDate(date){return new Intl.DateTimeFormat("id-ID",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"}).format(new Date(date))}

function renderProducts(){
  const q=$("#productSearch").value.trim().toLowerCase();
  const rows=products.filter(p=>p.name.toLowerCase().includes(q));
  $("#productTable").innerHTML=rows.map(p=>`<tr><td><strong>${escapeHtml(p.name)}</strong></td><td>${p.category}</td><td>${rupiah(p.price)}</td><td>${p.stock}</td><td><div class="product-actions"><button class="small-button" data-edit="${p.id}">Edit</button><button class="small-button danger" data-delete="${p.id}">Hapus</button></div></td></tr>`).join("");
}

function showToast(text){const el=$("#toast");el.textContent=text;el.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove("show"),2200)}

$("#categoryTabs").addEventListener("click",e=>{const tab=e.target.closest(".tab");if(!tab)return;$$(".tab").forEach(x=>x.classList.remove("active"));tab.classList.add("active");renderMenu()});
$("#searchInput").addEventListener("input",renderMenu);
$("#menuGrid").addEventListener("click",e=>{const b=e.target.closest(".add-menu");if(b&&!b.disabled)addToCart(+b.dataset.id)});
$("#cartList").addEventListener("click",e=>{const b=e.target.closest("button[data-action]");if(!b)return;const item=cart.find(x=>x.id===+b.dataset.id);if(!item)return;if(b.dataset.action==="plus"){const p=products.find(x=>x.id===item.id);if(item.qty<p.stock)item.qty++}else{item.qty--;if(item.qty<=0)cart=cart.filter(x=>x.id!==item.id)}renderCart()});
$("#clearCart").addEventListener("click",()=>{cart=[];renderCart()});

$$(".nav-item").forEach(btn=>btn.addEventListener("click",()=>{$$(".nav-item").forEach(x=>x.classList.remove("active"));btn.classList.add("active");$$(".view").forEach(v=>v.classList.remove("active-view"));$("#"+btn.dataset.view+"-view").classList.add("active-view");if(btn.dataset.view==="rekap"){renderHistory()}if(btn.dataset.view==="produk")renderProducts()}));

$("#checkoutButton").addEventListener("click",()=>{const subtotal=cart.reduce((s,i)=>s+(products.find(p=>p.id===i.id)?.price||0)*i.qty,0);$("#paymentTotal").textContent=rupiah(subtotal+Math.round(subtotal*.1));$("#cashReceived").value="";$("#changeAmount").textContent=rupiah(0);$("#paymentDialog").showModal()});
$("#paymentMethod").addEventListener("change",()=>{const cash=$("#paymentMethod").value==="Uang Tunai";$("#cashLabel").style.display=cash?"grid":"none"});
$("#cashReceived").addEventListener("input",()=>{const subtotal=cart.reduce((s,i)=>s+(products.find(p=>p.id===i.id)?.price||0)*i.qty,0);const total=subtotal+Math.round(subtotal*.1);$("#changeAmount").textContent=rupiah(Math.max(0,(+$("#cashReceived").value||0)-total))});
$("#paymentForm").addEventListener("submit",e=>{e.preventDefault();const subtotal=cart.reduce((s,i)=>s+(products.find(p=>p.id===i.id)?.price||0)*i.qty,0);const total=subtotal+Math.round(subtotal*.1);if($("#paymentMethod").value==="Uang Tunai"&&(+$("#cashReceived").value||0)<total){showToast("Jumlah uang belum mencukupi");return}const number=`#${String(transactions.length+1).padStart(3,"0")}`;const items=cart.map(i=>{const p=products.find(x=>x.id===i.id);p.stock-=i.qty;return{id:p.id,name:p.name,category:p.category,price:p.price,qty:i.qty}});transactions.unshift({number,date:new Date().toISOString(),items,total,method:$("#paymentMethod").value});save();cart=[];renderCart();renderMenu();renderHistory();$("#paymentDialog").close();$("#orderNumber").textContent=`#${String(transactions.length+1).padStart(3,"0")}`;showToast("Pembayaran berhasil")});

$("#historyFilter").addEventListener("change",renderHistory);
$("#exportButton").addEventListener("click",()=>{const lines=[["No","Waktu","Produk","Kategori","Jumlah","Total"],...transactions.map(t=>[t.number,t.date,t.items.map(i=>i.name).join("; "),t.items.map(i=>i.category).join("; "),t.items.reduce((s,i)=>s+i.qty,0),t.total])];const csv=lines.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download=`rekap-${new Date().toISOString().slice(0,10)}.csv`;a.click();URL.revokeObjectURL(url)});

$("#addProductButton").addEventListener("click",()=>{$("#productForm").reset();$("#productId").value="";$("#productDialogTitle").textContent="Tambah Produk";$("#productDialog").showModal()});
$("#productTable").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const p=products.find(x=>x.id===+edit.dataset.edit);$("#productId").value=p.id;$("#productName").value=p.name;$("#productCategory").value=p.category;$("#productPrice").value=p.price;$("#productStock").value=p.stock;$("#productDialogTitle").textContent="Edit Produk";$("#productDialog").showModal()}if(del){const p=products.find(x=>x.id===+del.dataset.delete);if(confirm(`Hapus ${p.name}?`)){products=products.filter(x=>x.id!==p.id);save();renderProducts();renderMenu();showToast("Produk dihapus")}}});
$("#productSearch").addEventListener("input",renderProducts);
$("#productForm").addEventListener("submit",e=>{e.preventDefault();const id=$("#productId").value?+$("#productId").value:null;const data={name:$("#productName").value.trim(),category:$("#productCategory").value,price:+$("#productPrice").value,stock:+$("#productStock").value};if(id){const p=products.find(x=>x.id===id);Object.assign(p,data)}else{const emoji={Makanan:"🍽️",Minuman:"🥤",Camilan:"🍿"}[data.category];products.push({id:Date.now(),emoji,...data})}save();renderProducts();renderMenu();$("#productDialog").close();showToast("Produk disimpan")});

$("#themeButton").addEventListener("click",()=>document.body.classList.toggle("dark"));
let installPrompt;
$("#installButton").addEventListener("click", async () => {
  if (!installPrompt) {
    showToast("Buka menu browser lalu pilih “Tambahkan ke layar utama”");
    return;
  }
  installPrompt.prompt();
  await installPrompt.userChoice;
  installPrompt = null;
  $("#installButton").hidden = true;
});
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  installPrompt = event;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  $("#installButton").hidden = true;
  showToast("RestoCash berhasil dipasang");
});
setInterval(()=>{$("#clock").textContent=new Date().toLocaleString("id-ID",{weekday:"short",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})},1000);
renderMenu();renderCart();renderHistory();renderProducts();
