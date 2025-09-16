/* MiniShop - script.js */
/* Simple, dependency-free cart + localStorage + lazy loading sample. */

const PRODUCTS = [
  {id:1,title:'Trail Backpack',price:2499,image:'images/backpack.svg',desc:'Lightweight 30L backpack'},
  {id:2,title:'Camp Tent',price:5999,image:'images/tent.svg',desc:'2-person waterproof tent'},
  {id:3,title:'Sleeping Bag',price:1999,image:'images/sleepingbag.svg',desc:'Comfortable -5°C sleeping bag'},
  {id:4,title:'Camping Stove',price:899,image:'images/stove.svg',desc:'Portable lightweight stove'}
];

const $ = sel => document.querySelector(sel);
const $$ = sel => document.querySelectorAll(sel);

function formatPrice(n){ return '₹' + n.toFixed(2); }

/* Render product cards */
function renderProducts(){
  const container = $('#products');
  container.innerHTML = PRODUCTS.map(p => `
    <article class="card" data-id="${p.id}">
      <img data-src="${p.image}" alt="${p.title}" class="lazy" width="300" height="160" loading="lazy">
      <h4>${p.title}</h4>
      <p class="muted">${p.desc}</p>
      <div class="controls">
        <div class="price">${formatPrice(p.price)}</div>
        <div style="margin-left:auto"><button class="btn add" data-id="${p.id}">Add</button></div>
      </div>
    </article>
  `).join('');
  enableLazyLoading();
}

/* Lazy load images using IntersectionObserver with fallback */
function enableLazyLoading(){
  const lazyImages = document.querySelectorAll('img.lazy');
  if('IntersectionObserver' in window){
    const obs = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.remove('lazy');
          observer.unobserve(img);
        }
      });
    }, {rootMargin:'100px'});
    lazyImages.forEach(img => obs.observe(img));
  } else {
    // fallback: load all immediately
    lazyImages.forEach(img => img.src = img.dataset.src);
  }
}

/* Cart management */
const CART_KEY = 'minishop_cart_v1';
let cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}');

function saveCart(){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartUI(); }

function addToCart(prodId){
  const id = String(prodId);
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
}

function removeFromCart(prodId){
  const id = String(prodId);
  delete cart[id];
  saveCart();
}

function changeQty(prodId, delta){
  const id = String(prodId);
  cart[id] = Math.max((cart[id]||0) + delta, 0);
  if(cart[id] === 0) delete cart[id];
  saveCart();
}

function clearCart(){ cart = {}; saveCart(); }

function getCartItems(){
  return Object.keys(cart).map(id => {
    const p = PRODUCTS.find(x=>x.id===Number(id));
    return { ...p, qty: cart[id] };
  });
}

function subtotal(){
  return getCartItems().reduce((s,i)=> s + i.price * i.qty, 0);
}

/* UI updates */
function updateCartUI(){
  const items = getCartItems();
  $('#cart-count').textContent = items.reduce((s,i)=> s + i.qty,0);
  const ul = $('#cartItems');
  if(items.length === 0){
    ul.innerHTML = '<li class="cart-item"><em>Your cart is empty.</em></li>';
  } else {
    ul.innerHTML = items.map(it => `
      <li class="cart-item">
        <img src="${it.image}" alt="${it.title}" width="48" height="48">
        <div style="flex:1">
          <div style="font-size:0.95rem">${it.title}</div>
          <div style="font-size:0.9rem;color:#64748b">${formatPrice(it.price)} × ${it.qty}</div>
        </div>
        <div class="qty">
          <button class="btn small dec" data-id="${it.id}">−</button>
          <div>${it.qty}</div>
          <button class="btn small inc" data-id="${it.id}">+</button>
        </div>
        <button class="btn remove" data-id="${it.id}" title="Remove">✕</button>
      </li>
    `).join('');
  }
  $('#subtotal').textContent = formatPrice(subtotal());
  bindCartButtons();
}

/* Bind buttons inside cart */
function bindCartButtons(){
  $$('.inc').forEach(b=>b.onclick = e=>{ changeQty(b.dataset.id, 1); });
  $$('.dec').forEach(b=>b.onclick = e=>{ changeQty(b.dataset.id, -1); });
  $$('.remove').forEach(b=>b.onclick = e=>{ removeFromCart(b.dataset.id); });
}

/* Setup event listeners */
function setupUI(){
  renderProducts();
  document.body.addEventListener('click', e=>{
    if(e.target.matches('.add')) addToCart(e.target.dataset.id);
    if(e.target.id === 'cartBtn') toggleCart(true);
    if(e.target.id === 'closeCart') toggleCart(false);
    if(e.target.id === 'clearCart') clearCart();
    if(e.target.id === 'checkout') alert('Checkout demo - integrate payment backend here.');
  });
  // close cart when clicking outside on small screens
  window.addEventListener('keydown', e=>{ if(e.key === 'Escape') toggleCart(false); });
  updateCartUI();
}

/* Cart panel open/close */
function toggleCart(open){
  const panel = document.getElementById('cartPanel');
  if(open){ panel.classList.add('open'); panel.setAttribute('aria-hidden','false'); }
  else { panel.classList.remove('open'); panel.setAttribute('aria-hidden','true'); }
}

/* Init */
document.addEventListener('DOMContentLoaded', setupUI);
