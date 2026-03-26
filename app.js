/* ===================================================
   CircuitCore — JavaScript Application Logic
   =================================================== */

'use strict';

// ===== NAVBAR =====
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  updateActiveNav();
});

hamburger?.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  hamburger.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

function updateActiveNav() {
  const sections = ['home','segments','products','features','pricing','about','contact'];
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top <= 120) current = id;
    }
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href').replace('#', '');
    link.classList.toggle('active', href === current);
  });
}

// ===== HERO IMAGE FALLBACK =====
const heroImg = document.getElementById('hero-img');
if (heroImg) {
  heroImg.onerror = () => {
    heroImg.style.display = 'none';
  };
}

// ===== PRODUCT IMAGES FALLBACK (use PCB color blobs) =====
const productColors = {
  single: '#0d4f2b',
  double: '#0d2b4f',
  multi: '#2b0d4f',
  custom: '#4f2b0d'
};
document.querySelectorAll('.product-img').forEach(img => {
  img.onerror = function () {
    this.style.display = 'none';
    this.parentElement.style.background = `linear-gradient(145deg, #0d1a35, #081228)`;
    const ph = document.createElement('div');
    ph.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:3rem;';
    ph.textContent = '🔲';
    this.parentElement.appendChild(ph);
  };
  // Load hero image as product placeholder if no individual images
  img.src = img.src || 'images/pcb_products.png';
});

// Apply same image for all product cards (hero image)
document.querySelectorAll('.product-img').forEach((img, i) => {
  const placeholders = ['images/pcb_single.png','images/pcb_double.png','images/pcb_multi.png','images/pcb_custom.png'];
  img.src = 'images/pcb_products.png'; // use the product showcase for all
});

// ===== ABOUT IMAGE =====
const aboutImg = document.getElementById('about-img');
if (aboutImg) {
  aboutImg.src = 'images/about_team.png';
  aboutImg.onerror = () => {
    aboutImg.style.display = 'none';
  };
}

// ===== PRODUCT FILTER =====
const filterBtns = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    productCards.forEach(card => {
      if (filter === 'all' || card.dataset.category === filter) {
        card.style.display = '';
        card.style.animation = 'fadeIn 0.3s ease';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// Add fadeIn keyframe dynamically
const style = document.createElement('style');
style.textContent = `@keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }`;
document.head.appendChild(style);

// ===== CART =====
let cart = [];

function toggleCart() {
  const sidebar = document.getElementById('cart-sidebar');
  const overlay = document.getElementById('cart-overlay');
  sidebar.classList.toggle('open');
  overlay.classList.toggle('open');
}

function addToCart(product) {
  const prices = {
    'single-layer': { name: 'Single-Layer PCB', price: 2.00 },
    'double-layer': { name: 'Double-Layer PCB', price: 5.00 },
    'multilayer': { name: 'Multilayer PCB', price: 18.00 },
  };
  const item = prices[product];
  if (!item) return;

  const existing = cart.find(c => c.id === product);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id: product, ...item, qty: 1 });
  }
  renderCart();
  showToast(`✓ ${item.name} added to cart!`);
}

function renderCart() {
  const cartItems = document.getElementById('cart-items');
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');
  const cartBadge = document.getElementById('cart-badge');

  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  const totalPrice = cart.reduce((s, c) => s + c.price * c.qty, 0);

  cartCount.textContent = totalQty;
  cartTotal.textContent = `$${totalPrice.toFixed(2)}`;

  if (totalQty > 0) {
    cartBadge.style.display = 'flex';
    cartBadge.textContent = totalQty;
  } else {
    cartBadge.style.display = 'none';
  }

  if (cart.length === 0) {
    cartItems.innerHTML = `<div class="cart-empty">
      <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
      <p>Your cart is empty</p></div>`;
  } else {
    cartItems.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${item.price.toFixed(2)} × ${item.qty} = $${(item.price * item.qty).toFixed(2)}</div>
        </div>
        <span class="cart-item-remove" onclick="removeFromCart('${item.id}')">🗑</span>
      </div>`).join('');
  }
}

function removeFromCart(id) {
  cart = cart.filter(c => c.id !== id);
  renderCart();
}

function checkout() {
  if (cart.length === 0) {
    showToast('Your cart is empty.', true);
    return;
  }
  showToast('🎉 Order placed successfully! You will receive a confirmation email shortly.');
  cart = [];
  renderCart();
  toggleCart();
}

// ===== PRICING TOGGLE =====
function switchPricing(mode) {
  document.getElementById('toggle-prototyping').classList.toggle('active', mode === 'prototyping');
  document.getElementById('toggle-production').classList.toggle('active', mode === 'production');

  document.querySelectorAll('.plan-amount[data-proto]').forEach(el => {
    const val = mode === 'prototyping' ? el.dataset.proto : el.dataset.prod;
    el.textContent = val;
  });
}

// ===== TESTIMONIALS SLIDER =====
let testiIndex = 0;
const track = document.getElementById('testimonials-track');
const cards = document.querySelectorAll('.testimonial-card');
const dotsContainer = document.getElementById('testi-dots');

function initTestimonials() {
  if (!track || cards.length === 0) return;
  let perView = window.innerWidth > 900 ? 3 : window.innerWidth > 600 ? 2 : 1;
  const maxIndex = Math.max(0, cards.length - perView);

  // Create dots
  dotsContainer.innerHTML = '';
  for (let i = 0; i <= maxIndex; i++) {
    const dot = document.createElement('div');
    dot.className = 'testi-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToTesti(i));
    dotsContainer.appendChild(dot);
  }
  testiIndex = 0;
}

function goToTesti(idx) {
  let perView = window.innerWidth > 900 ? 3 : window.innerWidth > 600 ? 2 : 1;
  const maxIndex = Math.max(0, cards.length - perView);
  testiIndex = Math.max(0, Math.min(idx, maxIndex));
  const cardWidth = cards[0]?.offsetWidth + 24 || 0; // gap
  track.style.transform = `translateX(-${testiIndex * cardWidth}px)`;
  document.querySelectorAll('.testi-dot').forEach((d, i) => {
    d.classList.toggle('active', i === testiIndex);
  });
}

function slideTestimonials(dir) {
  let perView = window.innerWidth > 900 ? 3 : window.innerWidth > 600 ? 2 : 1;
  const maxIndex = Math.max(0, cards.length - perView);
  goToTesti(testiIndex + dir);
}

window.addEventListener('resize', initTestimonials);
initTestimonials();

// Auto-advance testimonials every 5 seconds
setInterval(() => {
  let perView = window.innerWidth > 900 ? 3 : window.innerWidth > 600 ? 2 : 1;
  const maxIndex = Math.max(0, cards.length - perView);
  goToTesti(testiIndex >= maxIndex ? 0 : testiIndex + 1);
}, 5000);

// ===== ORDER TRACKING =====
const mockOrders = {
  'CC-2024-001234': { status: 'Manufacturing', step: 3, name: 'Double-Layer PCB ×10', eta: 'March 28, 2026' },
  'CC-2024-001235': { status: 'Shipped', step: 5, name: 'Single-Layer PCB ×5', eta: 'March 27, 2026' },
  'CC-2024-001236': { status: 'Delivered', step: 6, name: 'Multilayer PCB ×3', eta: 'Delivered Mar 25' },
  'CC-2024-001237': { status: 'DFM Review', step: 2, name: 'Custom PCB', eta: 'March 30, 2026' },
};

function trackOrder(e) {
  e.preventDefault();
  const id = document.getElementById('order-id-input').value.trim().toUpperCase();
  const resultEl = document.getElementById('tracking-result');
  const stepsEl = document.getElementById('tracking-steps');

  if (!id) {
    showToast('Please enter an Order ID', true);
    return;
  }

  const order = mockOrders[id];
  if (!order) {
    resultEl.style.display = 'block';
    resultEl.style.borderLeftColor = '#ef4444';
    resultEl.innerHTML = `<strong>Order Not Found</strong><br>No order found with ID <code style="color:var(--clr-primary)">${id}</code>. Please check your order confirmation email.`;
    stepsEl.style.display = 'none';
    return;
  }

  resultEl.style.display = 'block';
  resultEl.style.borderLeftColor = 'var(--clr-green)';
  resultEl.innerHTML = `<strong>Order Found!</strong><br>
    📦 <strong>${order.name}</strong><br>
    Status: <span style="color:var(--clr-green);font-weight:700">${order.status}</span><br>
    Estimated Delivery: <strong>${order.eta}</strong>`;

  stepsEl.style.display = 'flex';
  for (let i = 1; i <= 6; i++) {
    const step = document.getElementById(`t-step-${i}`);
    step.className = 'track-step';
    if (i < order.step) step.classList.add('completed');
    else if (i === order.step) step.classList.add('active');
  }
  showToast('Order status loaded!');
}

// ===== FILE UPLOAD DRAG & DROP =====
const uploadZone = document.getElementById('upload-zone');
const gerberInput = document.getElementById('gerber-upload');

if (uploadZone && gerberInput) {
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('dragover');
  });
  uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    const files = e.dataTransfer.files;
    handleFiles(files);
  });
  gerberInput.addEventListener('change', () => handleFiles(gerberInput.files));
}

function handleFiles(files) {
  if (!files || files.length === 0) return;
  const names = Array.from(files).map(f => f.name).join(', ');
  const zone = document.getElementById('upload-zone');
  zone.innerHTML = `
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--clr-green)" stroke-width="1.5">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
    <h3 style="color:var(--clr-green)">Files Ready!</h3>
    <p style="color:var(--clr-text-muted);font-size:0.8rem;">${names}</p>
    <button class="btn btn-primary" onclick="submitGerber()">Get Instant Quote</button>`;
  showToast(`✓ ${files.length} file(s) uploaded successfully!`);
}

function submitGerber() {
  showToast('🎉 Your files have been received! We\'ll send your quote within 2 hours.');
  setTimeout(() => scrollToSection('contact'), 1500);
}

// ===== CONTACT FORM =====
function submitContact(e) {
  e.preventDefault();
  const btn = document.getElementById('contact-submit-btn');
  btn.disabled = true;
  btn.innerHTML = '<span style="opacity:0.7">Sending...</span>';

  setTimeout(() => {
    showToast('🎉 Message sent! We\'ll get back to you within 24 hours.');
    document.getElementById('contact-form').reset();
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Send Message`;
  }, 1200);
}

// ===== TOAST =====
function showToast(message, isError = false) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast' + (isError ? ' error' : '');
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'toastIn 0.3s ease reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ===== UTILITY =====
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== INTERSECTION OBSERVER ANIMATIONS =====
const observerOptions = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

const animatables = [
  '.segment-card', '.product-card', '.feature-card',
  '.step-card', '.pricing-card', '.testimonial-card', '.about-stat'
];
animatables.forEach(sel => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
    observer.observe(el);
  });
});

// ===== SMOOTH SCROLL FOR ALL ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== COUNTER ANIMATION =====
function animateCounter(el, target, suffix = '') {
  const start = 0;
  const duration = 1800;
  const startTime = performance.now();
  function update(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * ease).toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const val = el.textContent;
      if (val.includes('10K')) animateCounter(el, 10000, 'K+');
      else if (val.includes('50+')) animateCounter(el, 50, '+');
      else if (val.includes('99.8%')) { el.textContent = '99.8%'; }
      else if (val.includes('2M+')) animateCounter(el, 2000000, '+');
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-value, .about-stat-val').forEach(el => {
  statObserver.observe(el);
});

// Initial call to set active nav
updateActiveNav();
