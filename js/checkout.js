
// =====================================
// 1. PROTECT CHECKOUT PAGE
// =====================================

if (!protectCustomerPage()) {
    throw new Error("Customer login required.");
}


// =====================================
// 2. GET LOGGED-IN CUSTOMER
// =====================================

const currentUser = JSON.parse(
    localStorage.getItem("giftifyCurrentUser")
);

// Automatically fill customer details
if (currentUser) {
    document.getElementById("customer-name").value =
        currentUser.name || "";

    document.getElementById("customer-email").value =
        currentUser.email || "";
}


// =====================================
// 3. GET SAVED CART PRODUCTS
// =====================================

let cart = JSON.parse(
    localStorage.getItem("giftifyCart")
) || [];

const ORDER_API = "https://gitfshop.onrender.com/api/orders";


// =====================================
// 4. CALCULATE SUBTOTAL
// =====================================

function getSubtotal() {
    return cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );
}


// =====================================
// 5. CALCULATE DELIVERY CHARGE
// =====================================

function getDelivery() {
    const subtotal = getSubtotal();

    if (subtotal === 0 || subtotal >= 2000) {
        return 0;
    }

    return 50;
}


// =====================================
// 6. DISPLAY ORDER SUMMARY
// =====================================

function displayCheckout() {

    const container = document.getElementById("checkout-products");

    container.innerHTML = "";

    if (cart.length === 0) {

        container.innerHTML = "<p>Your cart is empty.</p>";

    } else {

        cart.forEach(item => {

            const product = document.createElement("div");

            product.className = "checkout-product";

            const name = document.createElement("span");

            name.textContent =
                `${item.name} × ${item.quantity}`;

            const price = document.createElement("span");

            price.textContent =
                "₹" + (item.price * item.quantity);

            product.append(name, price);

            container.appendChild(product);

        });

    }

    const subtotal = getSubtotal();

    const delivery = getDelivery();

    const total = subtotal + delivery;

    document.getElementById("checkout-subtotal").textContent =
        "₹" + subtotal;

    document.getElementById("checkout-delivery").textContent =
        delivery === 0 && subtotal > 0
            ? "FREE"
            : "₹" + delivery;

    document.getElementById("checkout-total").textContent =
        "₹" + total;

}


// =====================================
// 7. PLACE ORDER IN MONGODB
// =====================================

document.getElementById("checkout-form")
    .addEventListener("submit", async function(event) {

        event.preventDefault();

        // Check login again before placing order
        if (!localStorage.getItem("giftifyToken")) {
            alert("Please login before placing an order.");

            window.location.href = "login.html";

            return;
        }

        if (cart.length === 0) {

            alert("Your cart is empty. Please add gifts first.");

            return;

        }

        const paymentOption = document.querySelector(
            'input[name="payment"]:checked'
        );

        if (!paymentOption) {

            alert("Please select a payment method.");

            return;

        }

        // Customer information
        const customer = {

            name: document.getElementById("customer-name").value.trim(),

            email: document.getElementById("customer-email").value.trim(),

            phone: document.getElementById("customer-phone").value.trim(),

            address: document.getElementById("customer-address").value.trim(),

            city: document.getElementById("customer-city").value.trim(),

            postal: document.getElementById("customer-postal").value.trim()

        };


        // Order information
        const order = {

            orderId: "GFT" + Date.now(),

            customer: customer,

            products: cart,

            subtotal: getSubtotal(),

            delivery: getDelivery(),

            total: getSubtotal() + getDelivery(),

            payment: paymentOption.value,

            date: new Date().toLocaleString()

        };


        const submitButton = event.submitter;

        if (submitButton) {
            submitButton.disabled = true;
        }


        try {

            const response = await fetch(ORDER_API, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " +
                        localStorage.getItem("giftifyToken")
                },

                body: JSON.stringify(order)

            });


            const data = await response.json();

            if (!response.ok) {

                throw new Error(
                    data.message || "Could not place order."
                );

            }


            // Save order locally for temporary compatibility
            let orders = JSON.parse(
                localStorage.getItem("giftifyOrders")
            ) || [];

            orders.push(data.order);

            localStorage.setItem(
                "giftifyOrders",
                JSON.stringify(orders)
            );


            // Clear shopping cart after successful order
            localStorage.removeItem("giftifyCart");

            cart = [];


            // Display order confirmation
            document.getElementById("order-id").textContent =
                data.order.orderId;

            document.getElementById("order-success")
                .classList.remove("hidden");


            displayCheckout();


        } catch (error) {

            console.error("Order error:", error);

            alert(
                "Could not place your order. Please check your backend connection and try again."
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });


// =====================================
// 8. LOAD ORDER SUMMARY
// =====================================

displayCheckout();
