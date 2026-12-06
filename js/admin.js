
// Check admin login
const ADMIN_TOKEN = localStorage.getItem("giftifyAdminToken");

if (
    sessionStorage.getItem("giftifyAdminLoggedIn") !== "true" ||
    !ADMIN_TOKEN
) {
    window.location.replace("admin-login.html");
}

// Giftify Admin Dashboard

const API_URL = "https://gitfshop.onrender.com/api/products";
const ORDER_API = "https://gitfshop.onrender.com/api/orders";

// Admin authentication headers
function getAdminHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + ADMIN_TOKEN
    };
}

// Old products saved in localStorage
let adminProducts =
    JSON.parse(localStorage.getItem("giftifyAdminProducts")) || [];

// Products loaded from MongoDB
let databaseProducts = [];

// Orders loaded from MongoDB
let adminOrders = [];


// Save old localStorage products
function saveProducts() {
    localStorage.setItem(
        "giftifyAdminProducts",
        JSON.stringify(adminProducts)
    );
}


// Load products from MongoDB (Public API)
async function loadDatabaseProducts() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Could not load products from MongoDB.");
        }

        databaseProducts = await response.json();

        displayProducts();
        updateDashboard();

    } catch (error) {
        console.error("Product loading error:", error);
        alert("Could not connect to the product database.");
    }
}


// Display products
function displayProducts() {
    const container = document.getElementById("admin-products");

    container.innerHTML = "";

    if (adminProducts.length === 0 && databaseProducts.length === 0) {
        container.innerHTML =
            '<tr><td colspan="4">No products available.</td></tr>';
    }

    // Display old localStorage products
    adminProducts.forEach((product, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td>
                <button class="admin-edit-btn" data-source="local" data-index="${index}">
                    Edit
                </button>
                <button class="admin-delete-btn" data-source="local" data-index="${index}">
                    Delete
                </button>
            </td>
        `;

        row.cells[0].textContent = product.name;
        row.cells[1].textContent = "₹" + product.price;
        row.cells[2].textContent = product.category;

        container.appendChild(row);
    });

    // Display MongoDB products
    databaseProducts.forEach((product) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td>
                <button class="admin-edit-btn" data-source="database" data-id="${product._id}">
                    Edit
                </button>
                <button class="admin-delete-btn" data-source="database" data-id="${product._id}">
                    Delete
                </button>
            </td>
        `;

        row.cells[0].textContent = product.name;
        row.cells[1].textContent = "₹" + product.price;
        row.cells[2].textContent = product.category;

        container.appendChild(row);
    });

    document.getElementById("total-products").textContent =
        adminProducts.length + databaseProducts.length;
}


// Add a new product to MongoDB
async function addProduct(event) {
    event.preventDefault();

    const product = {
        name: document.getElementById("product-name").value.trim(),
        price: Number(document.getElementById("product-price").value),
        category: document.getElementById("product-category").value.trim(),
        image: document.getElementById("product-image").value.trim()
    };

    if (
        !product.name ||
        !product.category ||
        !product.image ||
        !Number.isFinite(product.price) ||
        product.price <= 0
    ) {
        alert("Please enter valid product details.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: getAdminHeaders(),
            body: JSON.stringify(product)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not add product.");
        }

        document.getElementById("product-form").reset();

        await loadDatabaseProducts();

        alert("Product added successfully to MongoDB!");

    } catch (error) {
        console.error("Add product error:", error);
        alert(error.message || "Could not add product.");
    }
}


// Edit a product
async function editProduct(source, indexOrId) {

    let product;

    if (source === "local") {
        product = adminProducts[indexOrId];
    } else {
        product = databaseProducts.find(
            item => item._id === indexOrId
        );
    }

    if (!product) {
        alert("Product not found.");
        return;
    }

    const newName = prompt("Enter new product name:", product.name);

    if (newName === null) return;

    const newPrice = prompt("Enter new product price:", product.price);

    if (newPrice === null) return;

    const newCategory = prompt(
        "Enter new product category:",
        product.category
    );

    if (newCategory === null) return;

    const newImage = prompt(
        "Enter new product image URL:",
        product.image || ""
    );

    if (newImage === null) return;

    const updatedProduct = {
        name: newName.trim(),
        price: Number(newPrice),
        category: newCategory.trim(),
        image: newImage.trim()
    };

    if (
        !updatedProduct.name ||
        !updatedProduct.category ||
        !updatedProduct.image ||
        !Number.isFinite(updatedProduct.price) ||
        updatedProduct.price <= 0
    ) {
        alert("Please enter valid product details.");
        return;
    }

    // Update old localStorage product
    if (source === "local") {
        adminProducts[indexOrId] = {
            ...product,
            ...updatedProduct
        };

        saveProducts();
        displayProducts();
        updateDashboard();

        alert("Product updated successfully!");
        return;
    }

    // Update MongoDB product
    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(indexOrId)}`,
            {
                method: "PUT",
                headers: getAdminHeaders(),
                body: JSON.stringify(updatedProduct)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not update product.");
        }

        await loadDatabaseProducts();

        alert("Product updated successfully in MongoDB!");

    } catch (error) {
        console.error("Update product error:", error);
        alert(error.message || "Could not update product.");
    }
}


// Delete a product
async function deleteProduct(source, indexOrId) {

    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    // Delete old localStorage product
    if (source === "local") {
        adminProducts.splice(indexOrId, 1);

        saveProducts();
        displayProducts();
        updateDashboard();

        alert("Product deleted successfully!");
        return;
    }

    // Delete MongoDB product
    try {
        const response = await fetch(
            `${API_URL}/${encodeURIComponent(indexOrId)}`,
            {
                method: "DELETE",
                headers: getAdminHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not delete product.");
        }

        await loadDatabaseProducts();

        alert("Product deleted successfully from MongoDB!");

    } catch (error) {
        console.error("Delete product error:", error);
        alert(error.message || "Could not delete product.");
    }
}


// Handle product Edit and Delete button clicks
document.getElementById("admin-products").addEventListener(
    "click",
    function(event) {

        const button = event.target;

        if (button.classList.contains("admin-edit-btn")) {
            const source = button.dataset.source;

            if (source === "local") {
                editProduct("local", Number(button.dataset.index));
            } else {
                editProduct("database", button.dataset.id);
            }
        }

        if (button.classList.contains("admin-delete-btn")) {
            const source = button.dataset.source;

            if (source === "local") {
                deleteProduct("local", Number(button.dataset.index));
            } else {
                deleteProduct("database", button.dataset.id);
            }
        }
    }
);


// Load customer orders from MongoDB (Admin only)
async function loadOrdersFromDatabase() {

    try {
        const response = await fetch(ORDER_API, {
            headers: getAdminHeaders()
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not load orders.");
        }

        adminOrders = data;

        displayOrders();
        updateDashboard();

    } catch (error) {
        console.error("Order loading error:", error);

        const container = document.getElementById("admin-orders");

        container.innerHTML =
            '<tr><td colspan="5">Could not load orders. Please check admin authentication.</td></tr>';
    }
}


// Display customer orders
function displayOrders() {

    const container = document.getElementById("admin-orders");

    container.innerHTML = "";

    if (adminOrders.length === 0) {
        container.innerHTML =
            '<tr><td colspan="5">No orders found yet.</td></tr>';
        return;
    }

    adminOrders.forEach((order) => {

        const row = document.createElement("tr");

        const orderIdCell = document.createElement("td");
        orderIdCell.textContent = order.orderId || "";

        const customerCell = document.createElement("td");
        customerCell.textContent = order.customer?.name || "";

        const totalCell = document.createElement("td");
        totalCell.textContent =
            "₹" + (Number(order.total) || 0).toLocaleString("en-IN");

        const paymentCell = document.createElement("td");
        paymentCell.textContent = order.payment || "";

        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        ["Pending", "Shipped", "Delivered"].forEach((statusName) => {

            const option = document.createElement("option");

            option.value = statusName;
            option.textContent = statusName;

            statusSelect.appendChild(option);
        });

        statusSelect.value = order.status || "Pending";

        statusSelect.addEventListener("change", function() {
            updateOrderStatus(order._id, this.value, this);
        });

        statusCell.appendChild(statusSelect);

        row.append(
            orderIdCell,
            customerCell,
            totalCell,
            paymentCell,
            statusCell
        );

        container.appendChild(row);
    });
}


// Update order status in MongoDB (Admin only)
async function updateOrderStatus(orderId, newStatus, selectElement) {

    selectElement.disabled = true;

    try {
        const response = await fetch(
            `${ORDER_API}/${encodeURIComponent(orderId)}/status`,
            {
                method: "PUT",
                headers: getAdminHeaders(),
                body: JSON.stringify({
                    status: newStatus
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Could not update order status.");
        }

        const order = adminOrders.find(item => item._id === orderId);

        if (order) {
            order.status = newStatus;
        }

        alert("Order status updated successfully in MongoDB!");

    } catch (error) {
        console.error("Order status error:", error);

        alert(error.message || "Could not update order status.");

        await loadOrdersFromDatabase();

    } finally {
        selectElement.disabled = false;
    }
}


// Dashboard statistics
function updateDashboard() {

    document.getElementById("total-products").textContent =
        adminProducts.length + databaseProducts.length;

    document.getElementById("total-orders").textContent =
        adminOrders.length;

    const sales = adminOrders.reduce((sum, order) => {
        return sum + (Number(order.total) || 0);
    }, 0);

    document.getElementById("total-sales").textContent =
        "₹" + sales.toLocaleString("en-IN");
}


// Form submission
document.getElementById("product-form").addEventListener(
    "submit",
    addProduct
);


// Load dashboard
displayProducts();
displayOrders();
updateDashboard();

loadDatabaseProducts();
loadOrdersFromDatabase();


// Admin logout
function adminLogout() {
    sessionStorage.removeItem("giftifyAdminLoggedIn");
    localStorage.removeItem("giftifyAdminToken");
    localStorage.removeItem("giftifyAdmin");

    window.location.replace("admin-login.html");
}
