/* javascript */

// Comments are AI created code is a mix of AI and myself.

// [AI-Assisted: Copilot SDK in VS Code | 2026-11-09]
// Intent: Track the user's cookie choice and timing while the popup is open.
// This script handles the cookie consent modal and builds a simple product list with add-to-cart buttons.

// Cookies
let collected = {
    hoverSeconds: {},
    cart: []
};
let startTime = Date.now();
let cookieChoice = "nothing";
let secondsToDecide = 0;
let popup = document.getElementById("cookies");
let acceptButton = document.getElementById("acceptCookies");
let rejectButton = document.getElementById("rejectCookies");

popup.showModal(); // show the pop-up when page opens

popup.addEventListener("cancel", function (event) {
    event.preventDefault(); // stops Esc from closing the popup
});

acceptButton.onclick = function () {
    cookieChoice = "Accept all";
    secondsToDecide = (Date.now() - startTime) / 1000;
    popup.close();
}

rejectButton.onclick = function () {
    cookieChoice = "Reject all";
    secondsToDecide = (Date.now() - startTime) / 1000;
    popup.close();
};

// [AI-Assisted: Claude Opus | 2026-11-10] this whole chunk that creates the stop page was made in collaboration with AI
// grab the button and the screens
let placeOrderButton = document.getElementById("placeOrder");
let store = document.getElementById("store");
let stopScreen = document.getElementById("stopScreen");
let dataScreen = document.getElementById("dataScreen");

let timer;

function showDataScreen() {
    clearTimeout(timer);
    stopScreen.hidden = true;
    dataScreen.hidden = false;
}

// when they click Place order
placeOrderButton.onclick = function (event) {
    event.stopPropagation();
    // close the cart drawer before showing STOP
    let drawer = bootstrap.Offcanvas.getInstance(document.getElementById("cartDrawer"));
    if (drawer) {
        drawer.hide();
    }
    store.hidden = true;
    stopScreen.hidden = false;

    timer = setTimeout(showDataScreen, 20000);
};

// when they click anywhere on the page
document.onclick = function () {
    // only flip if the stop screen is showing right now
    if (stopScreen.hidden == false) {
        showDataScreen();
    }
};

// [AI-Assisted: Claude Opus 5.5 | 2026-12-01]
// Intent: Render products as cards, with hover tracking and a cart count + total
let cart = collected.cart;
let products = [
    { name: "Wireless earbuds", price: 49, label: "For you", image: "assets/img/..." },
    { name: "Phone charger", price: 15, label: "Did you forget?", image: "assets/img/..." },
    { name: "Coffee maker", price: 89, label: "Buy again", image: "assets/img/..." },
    { name: "Yoga mat", price: 30, label: "Keep shopping for", image: "assets/img/..." }
];

let productList = document.getElementById("products");
let cartText = document.getElementById("cart");
let cartCount = document.getElementById("cartCount");

function updateCart() {
    let names = [];
    let total = 0;
    for (let i = 0; i < cart.length; i++) {
        names.push(cart[i].name);
        total += cart[i].price;
    }
    cartCount.textContent = cart.length;
    if (cart.length === 0) {
        cartText.textContent = "Your cart is empty.";
    } else {
        cartText.textContent = names.join(", ") + " — Total: $" + total;
    }
}

for (let i = 0; i < products.length; i++) {
    let product = products[i];
    let col = document.createElement("div");
    col.className = "col-6 col-md-3";

    let card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
        <h3>${product.label}</h3>
        <img src="${product.image}" alt="${product.name}">
        <p>${product.name} – $${product.price}</p>
    `;

    let button = document.createElement("button");
    button.type = "button";
    button.textContent = "Add to cart";
    button.onclick = function () {
        cart.push(product);
        updateCart();
    };
    card.appendChild(button);


    let hoverStart = 0;
    card.onmouseenter = function () {
        hoverStart = Date.now();
    };
    card.onmouseleave = function () {
        let seconds = (Date.now() - hoverStart) / 1000;
        collected.hoverSeconds[product.name] = (collected.hoverSeconds[product.name] || 0) + seconds;
    };

    col.appendChild(card);
    productList.appendChild(col);
}

let aboutPage = document.getElementById("about");

document.getElementById("aboutLink").onclick = function (event) {
    event.preventDefault();
    store.hidden = true;
    aboutPage.hidden = false;
};

document.getElementById("backToStore").onclick = function () {
    aboutPage.hidden = true;
    store.hidden = false;
};