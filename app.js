// Complete Universal Catalogue Inventory Engine
const products = [
    { 
        id: 1, 
        name: "Luxury Leather Tote Bag", 
        category: "handbags", 
        price: "TZS 185,000", 
        available: true, 
        images: [
            "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=400",
            "https://images.unsplash.com/photo-1547949003-9792a18a2601?q=80&w=400"
        ]
    },
    { 
        id: 2, 
        name: "Classic Chain Shoulder Bag", 
        category: "handbags", 
        price: "TZS 140,000", 
        available: true, 
        images: [
            "https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=400"
        ]
    },
    { 
        id: 3, 
        name: "Elegant Satin Evening Gown", 
        category: "dresses", 
        price: "TZS 220,000", 
        available: true, 
        images: [
            "https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=400"
        ]
    },
    { 
        id: 4, 
        name: "Gold Non-Stick Cookware Set", 
        category: "utensils", 
        price: "TZS 320,000", 
        available: true, 
        images: [
            "https://images.unsplash.com/photo-1584269600464-37b1b58a9fe7?q=80&w=400"
        ]
    }
];

let sliderPositions = {};
let selectedCart = [];

function initializeSliderIndices(items) {
    items.forEach(item => {
        if (sliderPositions[item.id] === undefined) {
            sliderPositions[item.id] = 0;
        }
    });
}

// Master Render Engine supporting multi-image sliders
function renderGrid(containerId, itemsToDisplay) {
    const container = document.getElementById(containerId);
    if (!container) return;

    initializeSliderIndices(itemsToDisplay);

    container.innerHTML = itemsToDisplay.map(product => {
        const activeIdx = sliderPositions[product.id] || 0;
        const stockClass = product.available ? 'instock' : 'outofstock';
        const stockLabel = product.available ? 'Available' : 'Sold Out';
        
        const dots = product.images.map((_, i) => `<div class="dot ${i === activeIdx ? 'active' : ''}"></div>`).join('');
        const buyBtn = product.available 
            ? `<button class="add-to-cart-btn" onclick="addItemToBag(${product.id})">Add to Order</button>`
            : `<button class="add-to-cart-btn" style="background:#ccc;" disabled>Sold Out</button>`;

        return `
            <div class="product-card" id="card-${product.id}">
                <div class="product-slider-wrapper">
                    <button class="slider-arrow left" onclick="shiftSlide(${product.id}, -1)"><i class="fas fa-chevron-left"></i></button>
                    <button class="slider-arrow right" onclick="shiftSlide(${product.id}, 1)"><i class="fas fa-chevron-right"></i></button>
                    <div class="slider-track" style="transform: translateX(-${activeIdx * 100}%);">
                        ${product.images.map(src => `<img src="${src}" alt="product">`).join('')}
                    </div>
                    <div class="slider-dots">${dots}</div>
                </div>
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="stock-status ${stockClass}">${stockLabel}</p>
                    <p class="price">${product.price}</p>
                </div>
                ${buyBtn}
            </div>
        `;
    }).join('');
}

function shiftSlide(productId, dir) {
    event.stopPropagation();
    const item = products.find(p => p.id === productId);
    if (!item) return;

    let idx = sliderPositions[productId] + dir;
    if (idx >= item.images.length) idx = 0;
    if (idx < 0) idx = item.images.length - 1;

    sliderPositions[productId] = idx;
    const card = document.getElementById(`card-${productId}`);
    if (card) {
        card.querySelector('.slider-track').style.transform = `translateX(-${idx * 100}%)`;
        const dots = card.querySelectorAll('.dot');
        dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
    }
}

// Redirect home category cards over to shop selection
function filterCategory(cat) {
    window.location.href = `shop.html?filter=${cat}`;
}

function handleDropdownFilter(val) {
    const filtered = (val === 'all') ? products : products.filter(p => p.category === val);
    renderGrid('shop-container', filtered);
}

// Global Order State
function addItemToBag(id) {
    const item = products.find(p => p.id === id);
    if (item) { selectedCart.push(item); updateCart(); }
}

function updateCart() {
    const cCount = document.getElementById('cart-count');
    const mQty = document.getElementById('modal-total-qty');
    const list = document.getElementById('cart-items-list');

    if (cCount) cCount.innerText = selectedCart.length;
    if (mQty) mQty.innerText = selectedCart.length;
    if (list) {
        list.innerHTML = selectedCart.length === 0 
            ? '<p style="color:#777;text-align:center;padding:20px 0;">Bag is empty.</p>'
            : selectedCart.map(item => `<div class="cart-item-row"><span>${item.name}</span><strong>${item.price}</strong></div>`).join('');
    }
}

function toggleCartModal() {
    const m = document.getElementById('cart-modal');
    if (m) m.style.display = (m.style.display === 'block') ? 'none' : 'block';
}

function sendWhatsAppOrder() {
    if (selectedCart.length === 0) return alert("Bag is empty.");
    let msg = `Habari TETE_STORE TZ, ningependa kuagiza hizi bidhaa:\n\n`;
    selectedCart.forEach((item, i) => msg += `${i + 1}. ${item.name} (${item.price})\n`);
    window.open(`https://wa.me/255743110417?text=${encodeURIComponent(msg)}`, '_blank');
}

window.onload = () => {
    // Check URL query parameters for cross-page navigation filtering
    const urlParams = new URLSearchParams(window.location.search);
    const filterParam = urlParams.get('filter');

    if (document.getElementById('shop-container')) {
        if (filterParam) {
            const selectEl = document.getElementById('category-select');
            if (selectEl) selectEl.value = filterParam;
            renderGrid('shop-container', products.filter(p => p.category === filterParam));
        } else {
            renderGrid('shop-container', products);
        }
    }
    
    renderGrid('product-container', products);
    updateCart();
};