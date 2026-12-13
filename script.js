const products = {
  home: {
    name: 'ATLAS LEGEND',
    ref: 'Produit 1 · Collection Maroc',
    image: 'assets/maroc-home.jpg',
    price: 199,
    currency: 'DH',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Un maillot sportif et dynamique inspiré des couleurs du Maroc.',
    specs: [
      ['Couleurs', 'Rouge, vert et doré'],
      ['Design', 'Numéro 10, étoile marocaine et motifs géométriques'],
      ['Style', 'Sportif et dynamique'],
      ['Paiement', 'À la livraison (COD)']
    ]
  },
  away: {
    name: 'Maillot Blanc – Away',
    ref: 'Produit 2 · Réf. LDA-001',
    image: 'assets/maroc-away.jpg',
    price: 250,
    currency: 'MAD',
    description: 'Un maillot qui représente l’élégance et la fierté marocaine.',
    specs: [
      ['Couleur', 'Blanc, rouge et vert'],
      ['Design', 'Bande rouge sur la poitrine, col vert et détails inspirés de l’art marocain'],
      ['Paiement', 'À la livraison (COD)'],
      ['Public cible', 'Supporters et amateurs de football']
    ]
  },
  black: {
    name: 'ATLAS NIGHT',
    ref: 'Produit 3 · Édition Luxe',
    image: 'assets/maroc-black.jpg',
    price: 229,
    currency: 'DH',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Style élégant, sportif et luxueux.',
    specs: [
      ['Couleur', 'Noir, vert émeraude et doré'],
      ['Design', 'Grande étoile marocaine au centre du T-shirt'],
      ['Motifs', 'Décorations géométriques marocaines'],
      ['Col', 'Vert avec des détails dorés'],
      ['Style', 'Élégant, sportif et luxueux']
    ]
  }
};
const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
const delivery = 30;
const storageKey = 'norivai-cart-v1';
const byId = (id) => document.getElementById(id);
const money = (amount, currency = 'MAD') => `${amount.toLocaleString('fr-MA')} ${currency}`;
const lineTotal = (item) => products[item.productId].price * item.quantity;
const subtotal = () => cart.reduce((sum, item) => sum + lineTotal(item), 0);
const productDialog = byId('product-dialog');
const productForm = byId('product-form');
const cartDialog = byId('cart-dialog');
const cartItems = byId('cart-items');
const checkoutForm = byId('checkout-stage');
let cart = restoreCart();
let selectedProductId;
let isInitialRender = true;
let toastTimer;

function showToast(message) {
  const toast = byId('toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add('is-visible'));
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => {
      if (!toast.classList.contains('is-visible')) toast.hidden = true;
    }, 300);
  }, 2800);
}

function restoreCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((item) =>
      item && Object.hasOwn(products, item.productId) && sizes.includes(item.size) &&
      Number.isSafeInteger(item.quantity) && item.quantity > 0
    );
  } catch {
    return [];
  }
}

function updateCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    // The current cart still works when the browser blocks local storage.
  }
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  const countEl = byId('cart-count');
  countEl.textContent = count;
  if (!isInitialRender) {
    countEl.classList.remove('is-bumped');
    void countEl.offsetWidth;
    countEl.classList.add('is-bumped');
  }
  isInitialRender = false;
  byId('cart-toggle').setAttribute('aria-label', `Panier, ${count} article${count === 1 ? '' : 's'}`);
  renderCart();
}

function openProduct(productId) {
  selectedProductId = productId;
  const product = products[productId];
  const image = byId('product-image');
  image.src = product.image;
  image.alt = `Maillot ${product.name}`;
  byId('product-ref').textContent = product.ref || 'Collection Maroc';
  byId('product-title').textContent = product.name;
  byId('product-description').textContent = product.description;
  byId('product-specs').innerHTML = (product.specs || [])
    .map(([label, val]) => `<li><strong>${label} :</strong> ${val}</li>`)
    .join('');
  byId('product-price').textContent = money(product.price, product.currency);
  const productSizes = product.sizes || sizes;
  byId('product-sizes').innerHTML = productSizes.map((size) => `
    <label class="size-option">
      <input class="sr-only" type="radio" name="size" value="${size}" required>
      <span>${size}</span>
    </label>
  `).join('');
  productDialog.showModal();
}

function renderCart() {
  byId('cart-summary').hidden = !cart.length;
  byId('cart-subtotal').textContent = money(subtotal());

  if (!cart.length) {
    cartItems.innerHTML = '<div><p class="cart-empty">Votre panier est vide.</p><button class="button button-outline" type="button" data-close>Continuer mes achats</button></div>';
    return;
  }

  cartItems.innerHTML = cart.map((item, index) => {
    const product = products[item.productId];
    const label = `${product.name}, taille ${item.size}`;
    return `
      <article class="cart-item">
        <img src="${product.image}" alt="" width="72" height="72">
        <div>
          <h3>${product.name}</h3>
          <p>Taille ${item.size}</p>
          <div class="cart-item-tools">
            <div class="quantity" role="group" aria-label="Quantité, ${label}">
              <button type="button" data-index="${index}" data-action="decrease" aria-label="Diminuer la quantité de ${label}">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-index="${index}" data-action="increase" aria-label="Augmenter la quantité de ${label}">+</button>
            </div>
            <button type="button" class="text-button" data-index="${index}" data-action="remove" aria-label="Retirer ${label} du panier">Retirer</button>
          </div>
        </div>
        <strong>${money(lineTotal(item))}</strong>
      </article>
    `;
  }).join('');
}

function showCartStage(stage) {
  const titles = { cart: 'Votre panier', checkout: 'Votre commande', success: 'Commande confirmée' };
  byId('cart-title').textContent = titles[stage];
  byId('cart-stage').hidden = stage !== 'cart';
  checkoutForm.hidden = stage !== 'checkout';
  byId('success-stage').hidden = stage !== 'success';
  if (cartDialog.open) byId('cart-title').focus();
}

function openCart() {
  showCartStage('cart');
  cartDialog.showModal();
  byId('cart-title').focus();
}

document.querySelectorAll('[data-product]').forEach((button) => {
  button.addEventListener('click', () => openProduct(button.dataset.product));
});

for (const dialog of [productDialog, cartDialog]) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
  });
}

productForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const size = new FormData(productForm).get('size');
  const allowedSizes = (products[selectedProductId] && products[selectedProductId].sizes) || sizes;
  if (!allowedSizes.includes(size)) return;
  const existing = cart.find((item) => item.productId === selectedProductId && item.size === size);
  if (existing) existing.quantity++;
  else cart.push({ productId: selectedProductId, size, quantity: 1 });
  updateCart();
  productDialog.close();
  openCart();
  const addedMessage = `${products[selectedProductId].name}, taille ${size}, ajouté au panier.`;
  byId('shop-status').textContent = addedMessage;
  showToast(addedMessage);
});

byId('cart-toggle').addEventListener('click', openCart);

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const index = Number(button.dataset.index);
  const item = cart[index];
  const action = button.dataset.action;
  if (action === 'remove') item.quantity = 0;
  else item.quantity += action === 'increase' ? 1 : -1;

  if (!item.quantity) cart.splice(index, 1);
  updateCart();
  const focusIndex = Math.min(index, cart.length - 1);
  const nextButton = cartItems.querySelector(`[data-index="${focusIndex}"][data-action="${action}"]`);
  (nextButton || cartItems.querySelector('button') || byId('cart-title')).focus();
  byId('shop-status').textContent = item.quantity
    ? `Quantité de ${products[item.productId].name}, taille ${item.size} : ${item.quantity}.`
    : `${products[item.productId].name}, taille ${item.size}, retiré du panier.`;
});

byId('checkout-toggle').addEventListener('click', () => {
  if (!cart.length) return;
  byId('checkout-subtotal').textContent = money(subtotal());
  byId('checkout-delivery').textContent = money(delivery);
  byId('checkout-total').textContent = money(subtotal() + delivery);
  showCartStage('checkout');
});

byId('back-to-cart').addEventListener('click', () => showCartStage('cart'));
cartDialog.addEventListener('close', () => {
  if (!cartDialog.open) checkoutForm.reset();
});

checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!cart.length) return;
  cart = [];
  updateCart();
  checkoutForm.reset();
  showCartStage('success');
  showToast('Commande NORIVAI enregistrée !');
});

function initScrollEffects() {
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const header = document.querySelector('.site-header');
  const progress = byId('scroll-progress');
  let ticking = false;

  const updateScroll = () => {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('is-scrolled', scrollTop > 24);
    if (progress) {
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();
}

updateCart();
initScrollEffects();

const reviewsKey = 'norivai-reviews-v1';
const defaultReviews = [
  {
    author: 'Yassine B.',
    city: 'Casablanca',
    jersey: 'ATLAS LEGEND',
    rating: 5,
    comment: 'Qualité incroyable ! Le tissu est léger, les détails géométriques et le col vert rendent vraiment bien.'
  },
  {
    author: 'Salma E.',
    city: 'Rabat',
    jersey: 'ATLAS NIGHT',
    rating: 5,
    comment: 'Le noir et doré est magnifique en vrai. Reçu en 48h avec paiement à la livraison sans aucun souci.'
  },
  {
    author: 'Hamza K.',
    city: 'Marrakech',
    jersey: 'Maillot Blanc – Away',
    rating: 5,
    comment: 'Coupe sportive parfaite, j’ai pris taille L grâce au guide des tailles. Très fier de le porter.'
  },
  {
    author: 'Mehdi T.',
    city: 'Tanger',
    jersey: 'ATLAS NIGHT',
    rating: 4,
    comment: 'Très belles finitions sur l’étoile marocaine. Service client réactif sur Instagram.'
  }
];

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function restoreReviews() {
  try {
    const saved = JSON.parse(localStorage.getItem(reviewsKey) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // Fallback to default reviews.
  }
  return [...defaultReviews];
}

let reviews = restoreReviews();

function renderReviews() {
  const list = byId('reviews-list');
  if (!list) return;
  list.innerHTML = reviews.map((rev) => {
    const starsCount = Math.min(5, Math.max(1, Number(rev.rating) || 5));
    const stars = '★'.repeat(starsCount) + '☆'.repeat(5 - starsCount);
    return `
      <article class="review-card">
        <div class="review-stars" aria-label="${starsCount} sur 5 étoiles">${stars}</div>
        <p class="review-text">“${escapeHtml(rev.comment)}”</p>
        <div class="review-meta">
          <strong>${escapeHtml(rev.author)} · ${escapeHtml(rev.city)}</strong>
          <span>${escapeHtml(rev.jersey)}</span>
        </div>
      </article>
    `;
  }).join('');
}

const reviewForm = byId('review-form');
if (reviewForm) {
  reviewForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(reviewForm);
    const author = (data.get('author') || '').toString().trim();
    const city = (data.get('city') || '').toString().trim();
    const jersey = (data.get('jersey') || '').toString().trim();
    const comment = (data.get('comment') || '').toString().trim();
    const rating = Number(data.get('rating')) || 5;
    if (!author || !city || !comment) return;

    reviews.unshift({ author, city, jersey, rating, comment });
    try {
      localStorage.setItem(reviewsKey, JSON.stringify(reviews));
    } catch {
      // Ignore storage errors in private mode.
    }
    renderReviews();
    reviewForm.reset();
    byId('star-5').checked = true;
    showToast('Merci ! Votre avis a été publié.');
  });
}

renderReviews();

const menuToggle = byId('menu-toggle');
const siteHeader = document.querySelector('.site-header');
if (menuToggle && siteHeader) {
  menuToggle.addEventListener('click', () => {
    const open = siteHeader.classList.toggle('is-menu-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
}
