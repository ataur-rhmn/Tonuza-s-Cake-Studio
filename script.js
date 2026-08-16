const WHATSAPP_NUMBER = '88017XXXXXXXXX'; // Replace with your real WhatsApp number, country code included.

const products = {
  'pink-love': {name:'Pink Love Celebration Cake', price:1450, image:'assets/pink-cake.jpg'},
  'choco-drip': {name:'Chocolate Drip Fantasy', price:1650, image:'assets/chocolate-cake.jpg'},
  'rose-cupcake': {name:'Rose Cream Cupcake Box', price:650, image:'assets/cupcake.jpg'},
  'fudge-slice': {name:'Fudge Cake Slice Box', price:520, image:'assets/cake-slice.jpg'}
};

let cart = JSON.parse(localStorage.getItem('tonizasCart') || '{}');
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

function money(value){ return `৳ ${value.toLocaleString('en-BD')}`; }
function saveCart(){ localStorage.setItem('tonizasCart', JSON.stringify(cart)); }

function renderCart(){
  const wrap = $('#cartItems');
  const entries = Object.entries(cart).filter(([id,qty]) => qty > 0);
  let count = 0, total = 0;
  entries.forEach(([id,qty])=>{ count += qty; total += products[id].price * qty; });
  $('#cartCount').textContent = count;
  $('#cartTotal').textContent = money(total);
  if(!entries.length){ wrap.innerHTML = '<div class="empty-cart">Your cart is feeling a little too empty. Add a cake ♡</div>'; return; }
  wrap.innerHTML = entries.map(([id,qty])=>{
    const p = products[id];
    return `<div class="cart-line">
      <img src="${p.image}" alt="${p.name}">
      <div><h4>${p.name}</h4><p>${money(p.price)} each</p><div class="qty"><button data-minus="${id}">−</button><b>${qty}</b><button data-plus="${id}">+</button></div></div>
      <div class="line-total">${money(p.price*qty)}</div>
    </div>`;
  }).join('');
}

function openCart(){ $('#cartDrawer').classList.add('open'); $('#cartDrawer').setAttribute('aria-hidden','false'); }
function closeCart(){ $('#cartDrawer').classList.remove('open'); $('#cartDrawer').setAttribute('aria-hidden','true'); }
function toast(msg='Added to your sweet cart ♡'){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),1800); }

$$('.add-btn').forEach(btn=>btn.addEventListener('click',()=>{
  const id=btn.dataset.add; cart[id]=(cart[id]||0)+1; saveCart(); renderCart(); toast(`${products[id].name} added ♡`); btn.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:300});
}));
$('#cartBtn').addEventListener('click',openCart); $('#closeCart').addEventListener('click',closeCart); $('#cartOverlay').addEventListener('click',closeCart);
$('#cartItems').addEventListener('click',e=>{
  const plus=e.target.closest('[data-plus]'), minus=e.target.closest('[data-minus]');
  if(plus){ const id=plus.dataset.plus; cart[id]=(cart[id]||0)+1; }
  if(minus){ const id=minus.dataset.minus; cart[id]=(cart[id]||0)-1; if(cart[id]<=0) delete cart[id]; }
  saveCart(); renderCart();
});

$('#checkoutBtn').addEventListener('click',()=>{
  const entries=Object.entries(cart).filter(([id,qty])=>qty>0);
  if(!entries.length){ toast('Add a cake first ♡'); return; }
  const lines=entries.map(([id,qty])=>`• ${products[id].name} × ${qty} — ${money(products[id].price*qty)}`);
  const total=entries.reduce((sum,[id,qty])=>sum+products[id].price*qty,0);
  const message=`Hello Toniza's Cake Studio ♡\nI would like to order:\n${lines.join('\n')}\n\nSubtotal: ${money(total)}\n\nName:\nPhone:\nDelivery area/address:\nPreferred date/time:`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,'_blank');
});

// Category filters
$$('.filter').forEach(btn=>btn.addEventListener('click',()=>{
  $$('.filter').forEach(b=>b.classList.remove('active')); btn.classList.add('active');
  const filter=btn.dataset.filter;
  $$('.cake-card').forEach(card=>{ card.style.display=(filter==='all'||card.dataset.category===filter)?'block':'none'; });
}));

// Mobile nav
$('.nav-toggle').addEventListener('click',()=>$('.nav-menu').classList.toggle('open'));
$$('.nav-menu a').forEach(a=>a.addEventListener('click',()=>$('.nav-menu').classList.remove('open')));

// Custom cake modal
function openModal(){ $('#orderModal').classList.add('open'); $('#orderModal').setAttribute('aria-hidden','false'); }
function closeModal(){ $('#orderModal').classList.remove('open'); $('#orderModal').setAttribute('aria-hidden','true'); }
$('#customOrderBtn').addEventListener('click',openModal);
$$('[data-close-modal]').forEach(x=>x.addEventListener('click',closeModal));
$('#customForm').addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.currentTarget);
  const message=`Hello Toniza's Cake Studio ♡\nI want a custom cake.\n\nName: ${data.get('name')}\nPhone: ${data.get('phone')}\nDetails: ${data.get('details')}\nPreferred date: ${data.get('date')}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,'_blank');
  closeModal(); e.currentTarget.reset();
});

// Gentle 3D tilt on desktop
$$('.cake-card, .hero-card, .feature-card').forEach(card=>{
  card.addEventListener('pointermove',e=>{
    if(window.innerWidth<900) return;
    const r=card.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`perspective(900px) rotateX(${(-y*4).toFixed(2)}deg) rotateY(${(x*5).toFixed(2)}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave',()=>card.style.transform='');
});

renderCart();
