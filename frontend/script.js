
const API_URL = "http://localhost:3000/api/fruits";

let allFruits = [];
let cart = [];

// NAVBAR ACTIVE LINK
const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});

// LOAD FRUITS FROM DATABASE
async function loadFruits() {
    const fruitList = document.getElementById("fruitList");

    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Unable to load fruits");
        }

        allFruits = Array.isArray(result)
            ? result
            : result.data;

        if (!Array.isArray(allFruits)) {
            throw new Error("Invalid fruit data received");
        }

        displayFruits(allFruits);

    } catch (error) {
        console.error("Fruit Loading Error:", error);
        fruitList.textContent = "Unable to load fruits. Please try again.";
    }
}

// DISPLAY FRUITS

// DISPLAY FRUITS
function displayFruits(fruits) {
    const fruitList = document.getElementById("fruitList");

    fruitList.replaceChildren();

    if (fruits.length === 0) {
        fruitList.textContent = "No fruits found.";
        return;
    }

    fruits.forEach(fruit => {
        const card = document.createElement("div");
        card.className = "fruit-card";

        // FRUIT IMAGE CONTAINER
        const imageContainer = document.createElement("div");
        imageContainer.className = "fruit-image";

        if (fruit.image) {
            const image = document.createElement("img");

            image.src =
                `http://localhost:3000/uploads/${encodeURIComponent(fruit.image)}`;

            image.alt = fruit.name;
            image.loading = "lazy";

            image.onerror = function () {
                imageContainer.textContent = "Image unavailable";
            };

            imageContainer.appendChild(image);
        } else {
            imageContainer.textContent = "Image not available";
        }

        // FRUIT NAME
        const name = document.createElement("h3");
        name.textContent = fruit.name;

        // FRUIT PRICE
        const price = document.createElement("p");
        price.className = "fruit-price";
        price.textContent = `₹${Number(fruit.price).toFixed(2)}`;

        // DESCRIPTION
        const description = document.createElement("p");
        description.textContent = "Fresh and natural fruit";

        // ADD TO CART BUTTON
        const addButton = document.createElement("button");
        addButton.className = "add-cart-btn";
        addButton.textContent = "Add to Cart";

        addButton.addEventListener("click", () => {
            addToCart(fruit);
        });

        card.append(
            imageContainer,
            name,
            description,
            price,
            addButton
        );

        fruitList.appendChild(card);
    });
}


// SEARCH FRUITS
const fruitSearch = document.getElementById("fruitSearch");
const searchBtn = document.getElementById("searchBtn");

function searchFruits() {
    const searchValue = fruitSearch.value.trim().toLowerCase();

    const filteredFruits = allFruits.filter(fruit =>
        fruit.name.toLowerCase().includes(searchValue)
    );

    displayFruits(filteredFruits);
}

searchBtn.addEventListener("click", searchFruits);

fruitSearch.addEventListener("input", searchFruits);

// ADD TO CART
function addToCart(fruit) {
    const existingItem = cart.find(item => item.id === fruit.id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
    id: fruit.id,
    name: fruit.name,
    price: Number(fruit.price),
    image: fruit.image || null,
    quantity: 1
});
    }

    renderCart();
}

// DISPLAY CART
function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");
    const checkoutBtn = document.getElementById("checkoutBtn");

    cartItems.replaceChildren();

    let total = 0;
    let totalQuantity = 0;

    if (cart.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Your cart is empty.";
        cartItems.appendChild(emptyMessage);
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;

        total += itemTotal;
        totalQuantity += item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        // CART FRUIT IMAGE
const image = document.createElement("img");

image.className = "cart-fruit-image";
image.alt = item.name;

if (item.image) {
    image.src =
        `http://localhost:3000/uploads/${encodeURIComponent(item.image)}`;

    image.onerror = function () {
        this.style.display = "none";
    };
} else {
    image.style.display = "none";
}

        const details = document.createElement("div");

        const name = document.createElement("strong");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = `₹${item.price.toFixed(2)} each`;

        details.append(name, price);

        const quantityControls = document.createElement("div");
quantityControls.className = "quantity-controls";

        const decreaseBtn = document.createElement("button");
        decreaseBtn.textContent = "−";
        decreaseBtn.addEventListener("click", () => {
            updateQuantity(item.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = ` ${item.quantity} `;

        const increaseBtn = document.createElement("button");
        increaseBtn.textContent = "+";
        increaseBtn.addEventListener("click", () => {
            updateQuantity(item.id, 1);
        });

        quantityControls.append(
            decreaseBtn,
            quantity,
            increaseBtn
        );

        const subtotal = document.createElement("strong");
        subtotal.textContent = `₹${itemTotal.toFixed(2)}`;

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
            removeFromCart(item.id);
        });

        row.append(image, details, quantityControls, subtotal, removeBtn);
        cartItems.appendChild(row);
    });

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = total.toFixed(2);

    checkoutBtn.disabled = cart.length === 0;
}

// UPDATE QUANTITY
function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    renderCart();
}

// REMOVE FROM CART
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    renderCart();
}

// INITIALIZE
loadFruits();
renderCart();


// CHECK LOGIN STATUS FOR HOMEPAGE

// CHECK LOGIN STATUS FOR HOMEPAGE
async function updateNavbar() {
    const loginButton = document.getElementById("loginButton");
    const profileButton = document.getElementById("profileButton");
    const cartButton = document.querySelector(".cart-button");

    try {
        const response = await fetch(
            "http://localhost:3000/api/auth/me",
            {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            }
        );

        const result = await response.json();

        if (
            response.ok &&
            result.success &&
            result.user.role === "customer"
        ) {
            // CUSTOMER LOGGED IN
            loginButton.hidden = true;
            profileButton.hidden = false;

            // Profile first, Cart at right
            profileButton.style.order = "1";
            cartButton.style.order = "2";

        } else {
            // CUSTOMER NOT LOGGED IN
            loginButton.hidden = false;
            profileButton.hidden = true;

            // Cart first, Login next
            cartButton.style.order = "1";
            loginButton.style.order = "2";
        }

    } catch (error) {
        console.error("Navbar Authentication Error:", error);

        // DEFAULT: NOT LOGGED IN
        loginButton.hidden = false;
        profileButton.hidden = true;

        cartButton.style.order = "1";
        loginButton.style.order = "2";
    }
}

// RUN NAVBAR CHECK
updateNavbar();

 

// CART DRAWER OPEN AND CLOSE

const cartButton = document.querySelector(".cart-button");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const closeCartBtn = document.getElementById("closeCartBtn");

// OPEN CART
function openCart() {
    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
}

// CLOSE CART
function closeCart() {
    cartDrawer.classList.remove("active");
    cartOverlay.classList.remove("active");
    document.body.style.overflow = "";
}

// CART ICON CLICK
cartButton.addEventListener("click", function (event) {
    event.preventDefault();
    openCart();
});

// CLOSE BUTTON CLICK
closeCartBtn.addEventListener("click", closeCart);

// OUTSIDE CLICK
cartOverlay.addEventListener("click", closeCart);

// ESCAPE KEY
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeCart();
    }
});
