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
    fillReceipt();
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
    { name: "Wireless earbuds", price: 49, label: "For you", image: "assets/img/earbuds.jpg" },
    { name: "Phone charger", price: 15, label: "Did you forget?", image: "assets/img/charger.jpg" },
    { name: "Coffee maker", price: 89, label: "Buy again", image: "assets/img/coffee.jpg" },
    { name: "Yoga mat", price: 30, label: "Keep shopping for", image: "assets/img/yoga-mat.jpg" }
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
        let urgency = document.getElementById("urgency");
        if (cart.length === 0) {
            urgency.hidden = true;
        } else {
            let lastItem = cart[cart.length - 1];
            urgency.textContent = "Hurry! " + lastItem.name + ": only 2 left at this price.";
            urgency.hidden = false;
        }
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

// [AI-Assisted: Claude Opus 5.5 | 2026-12-06]
// Intent: Open About from the store or the receipt, and go back to whichever page they came from
let aboutPage = document.getElementById("about");
let pageBeforeAbout = store;

function showAbout(event) {
    event.preventDefault();
    if (store.hidden == false) {
        pageBeforeAbout = store;
    } else {
        pageBeforeAbout = dataScreen;
    }
    store.hidden = true;
    dataScreen.hidden = true;
    aboutPage.hidden = false;
}

document.getElementById("aboutLink").onclick = showAbout;
document.getElementById("aboutLinkData").onclick = showAbout;

document.getElementById("backToStore").onclick = function () {
    aboutPage.hidden = true;
    pageBeforeAbout.hidden = false;
};

// [AI-Assisted: Claude Opus 5.5 | 2026-12-06]
// Intent: Fill the receipt with the user's cart and the data collected during their visit
function fillReceipt() {
    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;
    let address = document.getElementById("address").value;

    // top of the receipt
    if (name !== "") {
        document.getElementById("receiptName").textContent = ", " + name;
    }
    document.getElementById("receiptDate").textContent = new Date().toLocaleString();

    // items purchased
    let productsBox = document.getElementById("receiptProducts");
    let total = 0;
    if (cart.length === 0) {
        productsBox.textContent = "Nothing. We collected anyway.";
    }
    for (let i = 0; i < cart.length; i++) {
        let line = document.createElement("div");
        line.className = "receipt-line";
        line.innerHTML = "<span>" + cart[i].name + "</span><span>$" + cart[i].price + "</span>";
        productsBox.appendChild(line);
        total += cart[i].price;
    }
    document.getElementById("receiptPaid").textContent = "$" + total;

    // items collected
    document.getElementById("timeValue").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
    document.getElementById("cookieValue").textContent = cookieChoice + " after " + secondsToDecide.toFixed(1) + " seconds";

    // [AI-Assisted: Claude Opus 5.5 | 2026-12-06]
    // Intent: List every product they hovered over, longest first
    let hoverBox = document.getElementById("hoverValue");
    hoverBox.innerHTML = "";

    let hovered = Object.keys(collected.hoverSeconds); // the product names
    hovered.sort(function (a, b) {
        return collected.hoverSeconds[b] - collected.hoverSeconds[a]; // biggest time first
    });

    if (hovered.length === 0) {
        hoverBox.textContent = "Nothing. You kept your mouse still.";
    }

    for (let i = 0; i < hovered.length; i++) {
        let name = hovered[i];
        let line = document.createElement("div");
        line.className = "receipt-line";
        line.innerHTML = "<span>" + name + "</span><span>" + collected.hoverSeconds[name].toFixed(1) + "s</span>";
        hoverBox.appendChild(line);
    }

    document.getElementById("nameValue").textContent = name || "You left this blank";
    document.getElementById("emailValue").textContent = email || "You left this blank";
    document.getElementById("addressValue").textContent = address || "You left this blank";
}