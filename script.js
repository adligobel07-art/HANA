const WA = "6285718056221";
const PRODUCTS = [
  {id:"cakalang",name:"Cakalang Bakar Dabu-Dabu",desc:"Ikan cakalang bakar dengan sambal dabu-dabu khas Gorontalo.",options:[["Kecil",70000],["Sedang",85000],["Besar",100000]],min:1},
  {id:"swir",name:"Swir Cakalang",desc:"Olahan cakalang suwir yang praktis, gurih, dan lezat.",options:[["125 gram",30000],["250 gram",60000]],min:1},
  {id:"sagela",name:"Sambal Sagela (Roa)",desc:"Sambal khas Gorontalo dengan cita rasa pedas menggugah selera.",options:[["Botol kecil",35000]],min:1},
  {id:"woku",name:"Ayam Woku",desc:"Ayam dengan bumbu woku khas yang kaya cita rasa.",options:[["1 ekor",85000]],min:1},
  {id:"sate",name:"Sate Balanga",desc:"Sajian khas Gorontalo dengan bumbu rempah istimewa.",options:[["1 kg",350000]],min:1},
  {id:"tobuu",name:"Tobu’u (Kue Perahu)",desc:"Kue tradisional Gorontalo dengan tekstur lembut.",options:[["Per pcs",6500]],min:50},
  {id:"balapisi",name:"Balapisi lo Lambi",desc:"Kue lapis tradisional khas Gorontalo.",options:[["20 × 20 cm",150000]],min:1},
  {id:"lumpur",name:"Kue Lumpur Labu Kuning",desc:"Kue lembut berbahan labu kuning.",options:[["Per pcs",5000]],min:30}
];
function foodImage(name,index){
  const colors=["#9e4c32","#d08a32","#b94b3d","#6d7d43","#b56d38","#dcad63","#c98a64","#e0a84f"];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="620"><rect width="900" height="620" fill="${colors[index%colors.length]}"/><circle cx="450" cy="310" r="230" fill="#f7edcf"/><circle cx="450" cy="310" r="190" fill="${index%2?"#315b45":"#e9d79b"}"/><circle cx="450" cy="310" r="112" fill="#edb84a"/><path d="M355 310c35-75 155-75 190 0-35 75-155 75-190 0z" fill="#fff8df" opacity=".7"/><text x="450" y="535" text-anchor="middle" font-family="Georgia" font-size="38" fill="#fff">${name}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
let cart = JSON.parse(localStorage.getItem("hana_cart") || "[]");
const rupiah = n => "Rp" + Number(n).toLocaleString("id-ID");
function save(){localStorage.setItem("hana_cart",JSON.stringify(cart));updateCount()}
function updateCount(){document.getElementById("cartCount").textContent=cart.reduce((sum,item)=>sum+item.qty,0)}
function renderProducts(){
  document.getElementById("products").innerHTML=PRODUCTS.map(p=>{
    const minPrice=Math.min(...p.options.map(o=>o[1]));
    return `<article class="product">
      <img src="${foodImage(p.name,PRODUCTS.indexOf(p))}" alt="${p.name}" loading="lazy">
      <div class="product-body">
        <h3>${p.name}</h3><p>${p.desc}</p>
        <div class="price" id="price-${p.id}">${p.options.length>1?"Mulai "+rupiah(minPrice):rupiah(p.options[0][1])}</div>
        <select id="opt-${p.id}" aria-label="Pilih variasi" onchange="changePrice('${p.id}')">${p.options.map((o,i)=>`<option value="${i}">${o[0]} — ${rupiah(o[1])}</option>`).join("")}</select>
        ${p.min>1?`<div class="minnote">Minimum pemesanan ${p.min} pcs</div>`:""}
        <button class="btn add" type="button" onclick="addToCart('${p.id}')">＋ Add to Cart</button>
      </div>
    </article>`;
  }).join("");
}
function changePrice(id){const p=PRODUCTS.find(x=>x.id===id),option=p.options[+document.getElementById("opt-"+id).value];document.getElementById("price-"+id).textContent=rupiah(option[1])}
function addToCart(id){const p=PRODUCTS.find(x=>x.id===id),oi=+document.getElementById("opt-"+id).value,key=id+"_"+oi,found=cart.find(x=>x.key===key);if(found)found.qty+=p.min;else cart.push({key,id,oi,qty:p.min});save();renderCart();openCart()}
function openCart(){document.getElementById("drawerBg").classList.add("show");renderCart()}
function closeCart(){document.getElementById("drawerBg").classList.remove("show")}
function total(){return cart.reduce((sum,item)=>sum+PRODUCTS.find(p=>p.id===item.id).options[item.oi][1]*item.qty,0)}
function renderCart(){
  const el=document.getElementById("cartItems");
  if(!cart.length){el.innerHTML=`<div class="empty">Keranjang masih kosong.<br>Yuk, pilih menu favorit HANA.</div>`}
  else el.innerHTML=cart.map(item=>{const p=PRODUCTS.find(p=>p.id===item.id),o=p.options[item.oi];return `<div class="cart-line"><div><b>${p.name}</b><small>${o[0]} · ${rupiah(o[1])} / pilihan</small><div class="qty"><button type="button" onclick="changeQty('${item.key}',-1)">−</button><b>${item.qty}</b><button type="button" onclick="changeQty('${item.key}',1)">+</button><button type="button" onclick="removeItem('${item.key}')">Hapus</button></div><small>Minimum ${p.min} pcs</small></div><b>${rupiah(o[1]*item.qty)}</b></div>`}).join("");
  document.getElementById("cartTotal").textContent=rupiah(total());updateCount();
}
function changeQty(key,delta){const item=cart.find(x=>x.key===key),p=PRODUCTS.find(p=>p.id===item.id);item.qty=Math.max(p.min,item.qty+delta);save();renderCart()}
function removeItem(key){cart=cart.filter(x=>x.key!==key);save();renderCart()}
function startCheckout(){
  if(!cart.length){alert("Keranjang masih kosong.");return}
  closeCart();document.getElementById("modalBg").classList.add("show");
  document.getElementById("checkoutSummary").innerHTML=cart.map(item=>{const p=PRODUCTS.find(p=>p.id===item.id),o=p.options[item.oi];return `${p.name} (${o[0]}) × ${item.qty} — ${rupiah(o[1]*item.qty)}`}).join("<br>")+"<hr><b>Total: "+rupiah(total())+"</b>";
  toggleMethod();
}
function closeCheckout(){document.getElementById("modalBg").classList.remove("show")}
function toggleMethod(){const method=document.querySelector('input[name="method"]:checked').value,take=document.getElementById("pickupFields"),delivery=document.getElementById("deliveryFields"),pickup=document.getElementById("pickup"),address=document.getElementById("address");take.classList.toggle("hidden",method!== "Take Away");delivery.classList.toggle("hidden",method!== "Delivery");pickup.required=method==="Take Away";address.required=method==="Delivery"}
document.getElementById("checkoutForm").addEventListener("submit",e=>{
  e.preventDefault();
  const form=e.currentTarget,data=new FormData(form),method=data.get("method");
  if(!cart.length)return;
  const lines=cart.map(item=>{const p=PRODUCTS.find(p=>p.id===item.id),o=p.options[item.oi];return `• ${p.name}\n  Variasi: ${o[0]}\n  Jumlah: ${item.qty}\n  Subtotal: ${rupiah(o[1]*item.qty)}`}).join("\n\n");
  let message=`*PESANAN HANA*\n\nNama: ${data.get("name")}\nWhatsApp: ${data.get("phone")}\n\n*Daftar Pesanan*\n${lines}\n\n*Total: ${rupiah(total())}*\n(Ongkir belum termasuk)\n\nMetode: ${method}`;
  if(method==="Delivery")message+=`\nAlamat: ${data.get("address")}\nCatatan alamat: ${data.get("addressNote")||"-"}\nBiaya pengiriman: Mohon konfirmasi`;
  else message+=`\nWaktu pengambilan: ${data.get("pickup")}`;
  message+=`\nCatatan: ${data.get("note")||"-"}`;
  window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(message),"_blank");
});
function renderGallery(){document.getElementById("galleryGrid").innerHTML=PRODUCTS.map(p=>`<img src="${foodImage(p.name,PRODUCTS.indexOf(p))}" alt="${p.name}" loading="lazy">`).join("")}
document.querySelector(".menu-toggle").addEventListener("click",e=>{const open=document.querySelector(".navlinks").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",open)})
document.querySelectorAll('.navlinks a').forEach(a=>a.addEventListener("click",()=>document.querySelector(".navlinks").classList.remove("open")));
document.querySelectorAll('input[name="method"]').forEach(r=>r.addEventListener("change",toggleMethod));
document.getElementById("drawerBg").addEventListener("click",e=>{if(e.target===e.currentTarget)closeCart()});
document.getElementById("modalBg").addEventListener("click",e=>{if(e.target===e.currentTarget)closeCheckout()});
renderProducts();renderGallery();updateCount();renderCart();document.getElementById("year").textContent=new Date().getFullYear();
