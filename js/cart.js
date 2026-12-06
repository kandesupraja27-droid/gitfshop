
// Get cart products from browser storage
let cart = JSON.parse(localStorage.getItem("giftifyCart")) || [];

// Save cart products
function saveCart() {
    localStorage.setItem("giftifyCart", JSON.stringify(cart));
}

// Update cart number
function updateCartCount() {

    let count = cart.reduce((sum, item) => sum + item.quantity, 0);

    document.getElementById("cart-count").textContent = count;
}

// Display cart products
function displayCart() {

    const cartContainer = document.getElementById("cart-items");

    cartContainer.innerHTML = "";

    if (cart.length === 0) {

        cartContainer.innerHTML = `
            <div class="empty-cart">
                <h2>Your cart is empty! 🎁</h2>
                <p>You haven't added any gifts yet.</p>
                <a href="index.html#products" class="primary-btn">
                    Explore Gifts
                </a>
            </div>
        `;

        updateSummary();
        return;
    }

    cart.forEach(item => {

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `

            <img src="${item.image}" alt="${item.name}">

            <div class="cart-product-info">

                <h3>${item.name}</h3>

                <p>${item.category}</p>

                <h4>₹${item.price}</h4>

                <div class="quantity-controls">

                    <button onclick="changeQuantity(${item.id}, -1)">−</button>

                    <span>${item.quantity}</span>

                    <button onclick="changeQuantity(${item.id}, 1)">+</button>

                </div>

            </div>

            <button class="remove-btn"
                    onclick="removeItem(${item.id})">
                Remove
            </button>

        `;

        cartContainer.appendChild(cartItem);

    });

    updateSummary();
    updateCartCount();
}

// Change product quantity
function changeQuantity(productId, change) {

    const item = cart.find(product => product.id === productId);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== productId);
    }

    saveCart();
    displayCart();
}

// Remove product
function removeItem(productId) {

    cart = cart.filter(product => product.id !== productId);

    saveCart();
    displayCart();
}

// Calculate prices
function updateSummary() {

    const subtotal = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const delivery = subtotal === 0 ? 0 : (subtotal >= 2000 ? 0 : 50);

    const total = subtotal + delivery;

    document.getElementById("subtotal").textContent = "₹" + subtotal;

    document.getElementById("delivery").textContent =
        delivery === 0 && subtotal > 0 ? "FREE" : "₹" + delivery;

    document.getElementById("total").textContent = "₹" + total;
}

// Checkout
function checkout() {

    if (cart.length === 0) {
        alert("Your cart is empty! Please add some gifts.");
        return;
    }

    alert("Your cart is ready! Checkout page will be created in our next stage.");
}

// Load cart when page opens
displayCart();
updateCartCount();
