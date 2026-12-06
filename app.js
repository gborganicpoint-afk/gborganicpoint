document.addEventListener("DOMContentLoaded", () => {
    loadProducts();
    loadHappyCustomers();
});

// --- 1. Load Products ---
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const data = await response.json();
        const container = document.getElementById('products-container');
        container.innerHTML = '';

        if (!data.catalog || data.catalog.length === 0) {
            container.innerHTML = '<p style="text-align:center; width:100%;">No products found.</p>';
            return;
        }

        data.catalog.forEach(product => {
            const imgSrc = product.image || 'https://via.placeholder.com/300x200?text=GB+Organic+Point';
            
            let displayPrice = "Out of Stock";
            if (product.packPrices && Object.keys(product.packPrices).length > 0) {
                const prices = Object.values(product.packPrices);
                const minPrice = Math.min(...prices);
                displayPrice = Rs. ${minPrice};
            }

            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${imgSrc}" alt="${product.name}" class="product-image">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    <p class="product-desc">${product.description || ''}</p>
                    <div class="product-price">${displayPrice}</div>
                    <button class="add-to-cart" onclick="addToCart(${product.id}, '${product.name}', ${displayPrice.replace('Rs. ', '')})">Add to Cart</button>
                </div>
            `;
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Error loading products:", error);
        document.getElementById('products-container').innerHTML = '<p style="text-align:center; width:100%; color:red;">Failed to load products. Please try again later.</p>';
    }
}

// --- 2. Simple Cart Logic ---
let cart = [];

function addToCart(id, name, price) {
    cart.push({ id, name, price });
    alert(${name} added to cart!);
    updateCartUI();
}

function updateCartUI() {
    const cartBtn = document.getElementById('cartOpen');
    cartBtn.innerText = Cart (${cart.length});
}

// Open/Close Cart
document.getElementById('cartOpen').addEventListener('click', () => {
    document.getElementById('cartModal').style.display = 'block';
    const cartItemsDiv = document.getElementById('cartItems');
    const totalDiv = document.getElementById('cartTotal');
    
    cartItemsDiv.innerHTML = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        total += item.price;
        cartItemsDiv.innerHTML += `<div style="display:flex; justify-content:space-between; margin-bottom:10px; border-bottom:1px solid #ccc; padding-bottom:5px;">
            <span>${item.name}</span>
            <span>Rs. ${item.price}</span>
        </div>`;
    });
    
    totalDiv.innerText = Total: Rs. ${total};
});

document.getElementById('closeCart').addEventListener('click', () => {
    document.getElementById('cartModal').style.display = 'none';
});

// Checkout via WhatsApp
document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    let message = "Assalam o Alaikum, I want to order:\n";
    let total = 0;
    cart.forEach(item => {
        message += - ${item.name} (Rs. ${item.price})\n;
        total += item.price;
    });
    message += \nTotal: Rs. ${total};
    
    const phone = "923000000000"; // 👈 APNA WHATSAPP NUMBER YAHAN DALEIN (Bina + ke)
    window.open(https://wa.me/${phone}?text=${encodeURIComponent(message)}, '_blank');
});

// --- 3. Happy Customers Sticker Logic ---
async function loadHappyCustomers() {
    try {
        const cartContainer = document.querySelector('.cart-container');
        if (!cartContainer) return;

        const box = document.createElement('div');
        box.id = 'happyCustomerSticker';
        box.innerHTML = `
            <span aria-hidden="true" style="font-size: 16px; color: #d13c3c;">♥️</span>
            <span class="hc-copy">
                <span class="hc-label">HAPPY CUSTOMERS</span>
                <span class="hc-number" id="happyCustomerCount">1,890</span>
            </span>
            <button type="button" id="happyCustomerPlus" title="Admin: add one happy customer">+</button>
        `;
        cartContainer.appendChild(box);

        const number = document.getElementById('happyCustomerCount');
        const plus = document.getElementById('happyCustomerPlus');

        const res = await fetch('/api/happy-customers');
        if (res.ok) {
            const data = await res.json();
            number.textContent = Number(data.count).toLocaleString('en-US');
        }

        plus.addEventListener('click', async () => {
            const password = prompt('Admin password to increase Happy Customer counter:');
            if (!password) return;
            plus.disabled = true;
            try {
                const login = await fetch('/api/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password })
                });
                if (!login.ok) throw new Error('Incorrect admin password.');
                const auth = await login.json();
                
                const result = await fetch('/api/admin/happy-customers/increment', {
                    method: 'POST',
                    headers: { 'Authorization': 'Bearer ' + auth.token }
                });
                const data = await result.json();
                if (!result.ok) throw new Error(data.error || 'Could not update counter.');
                
                number.textContent = Number(data.count).toLocaleString('en-US');
            } catch (e) {
                alert(e.message || 'Counter update failed.');
            } finally {
                plus.disabled = false;
            }
        });
    } catch (err) {
        console.error("Sticker error:", err);
    }
}
