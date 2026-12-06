
// Giftify Default Product Collection

const defaultProducts = [
    {
        id: 1,
        name: "Birthday Surprise Box",
        category: "Birthday",
        price: 799,
        image: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=500"
    },
    {
        id: 2,
        name: "Romantic Rose Bouquet",
        category: "Anniversary",
        price: 999,
        image: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=500"
    },
    {
        id: 3,
        name: "Wedding Gift Hamper",
        category: "Wedding",
        price: 1499,
        image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=500"
    },
    {
        id: 4,
        name: "Festival Gift Box",
        category: "Festival",
        price: 899,
        image: "https://images.unsplash.com/photo-1603905179139-ec7e6a34b6d5?w=500"
    },
    {
        id: 5,
        name: "Love Chocolate Box",
        category: "Valentine",
        price: 599,
        image: "https://images.unsplash.com/photo-1548907040-4d42bfc6a4c1?w=500"
    },
    {
        id: 6,
        name: "Personalized Gift Box",
        category: "Personalized",
        price: 1199,
        image: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=500"
    },
    {
        id: 7,
        name: "Birthday Flower Basket",
        category: "Birthday",
        price: 699,
        image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=500"
    },
    {
        id: 8,
        name: "Anniversary Gift Set",
        category: "Anniversary",
        price: 1299,
        image: "https://images.unsplash.com/photo-1512909006721-3d6018887383?w=500"
    }
];

// Load products added from the existing Admin Dashboard
const adminProducts =
    JSON.parse(localStorage.getItem("giftifyAdminProducts")) || [];

// Load products from MongoDB
let databaseProducts = [];

// Combine all products
let products = [...defaultProducts, ...adminProducts];

// Shopping cart
let cart = JSON.parse(localStorage.getItem("giftifyCart")) || [];


// Fetch products from MongoDB
async function loadProductsFromDatabase() {

    try {

        const response = await fetch(
            "https://gitfshop.onrender.com/api/products"
        );

        if (!response.ok) {
            throw new Error("Unable to fetch products");
        }

        const data = await response.json();

        databaseProducts = data.map(product => ({
            ...product,
            id: product._id
        }));

        products = [
            ...defaultProducts,
            ...adminProducts,
            ...databaseProducts
        ];

        displayProducts(products);

        console.log("MongoDB products loaded successfully!");

    } catch (error) {

        console.error("MongoDB Product Error:", error);

        console.log("Showing default and locally saved products.");

    }
}


// Display products
function displayProducts(productList) {

    const productContainer = document.getElementById("product-list");

    if (!productContainer) return;

    productContainer.innerHTML = "";

    if (productList.length === 0) {

        productContainer.innerHTML =
            '<p class="no-products">No gifts found. Try another search.</p>';

        return;
    }

    productList.forEach(product => {

        const productCard = document.createElement("div");

        productCard.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image || "";
        image.alt = product.name;

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = "₹" + product.price;

        const button = document.createElement("button");
        button.className = "add-cart-btn";
        button.textContent = "Add to Cart +";

        button.addEventListener("click", function () {
            addToCart(product.id);
        });

        info.appendChild(category);
        info.appendChild(name);
        info.appendChild(price);
        info.appendChild(button);

        productCard.appendChild(image);
        productCard.appendChild(info);

        productContainer.appendChild(productCard);

    });
}


// Add products to cart
function addToCart(productId) {

    const selectedProduct = products.find(
        product => String(product.id) === String(productId)
    );

    if (!selectedProduct) {
        alert("Product not found!");
        return;
    }

    const existingProduct = cart.find(
        item => String(item.id) === String(productId)
    );

    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({
            ...selectedProduct,
            quantity: 1
        });

    }

    localStorage.setItem("giftifyCart", JSON.stringify(cart));

    updateCartCount();

    alert(selectedProduct.name + " added to your cart!");
}


// Update cart count
function updateCartCount() {

    const count = cart.reduce(
        (sum, item) => sum + (Number(item.quantity) || 1),
        0
    );

    const cartCount = document.getElementById("cart-count");

    if (cartCount) {
        cartCount.textContent = count;
    }
}


// Search products
const searchInput = document.getElementById("search-input");

if (searchInput) {

    searchInput.addEventListener("input", function () {

        const searchText = this.value.toLowerCase();

        const selectedCategory =
            document.getElementById("category-filter").value;

        filterProducts(searchText, selectedCategory);

    });

}


// Filter products by category
const categoryFilter = document.getElementById("category-filter");

if (categoryFilter) {

    categoryFilter.addEventListener("change", function () {

        const selectedCategory = this.value;

        const searchText =
            document.getElementById("search-input").value.toLowerCase();

        filterProducts(searchText, selectedCategory);

    });

}


// Filter function
function filterProducts(searchText, category) {

    const filteredProducts = products.filter(product => {

        const matchesSearch =
            product.name.toLowerCase().includes(searchText);

        const matchesCategory =
            category === "All" || product.category === category;

        return matchesSearch && matchesCategory;

    });

    displayProducts(filteredProducts);

}


// Category card click
document.querySelectorAll(".category-card").forEach(card => {

    card.addEventListener("click", function () {

        const category = this.dataset.category;

        document.getElementById("category-filter").value = category;

        document.getElementById("search-input").value = "";

        filterProducts("", category);

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });

    });

});


// Show products when website opens
displayProducts(products);

updateCartCount();

// Load MongoDB products
loadProductsFromDatabase();
