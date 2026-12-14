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
    startShopTimer();
}

rejectButton.onclick = function () {
    cookieChoice = "Reject all";
    secondsToDecide = (Date.now() - startTime) / 1000;
    popup.close();
    startShopTimer();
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
    clearTimeout(shopTimer);
    // close the cart drawer before showing STOP
    let drawer = bootstrap.Offcanvas.getInstance(document.getElementById("cartDrawer"));
    if (drawer) {
        drawer.hide();
    }
    store.hidden = true;
    stopScreen.hidden = false;

    timer = setTimeout(showDataScreen, 20000);
};

// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Hidden shopping timer. After 40 seconds the store cuts the user off and shows STOP.
let SHOP_SECONDS = 40;
let shopTimer;
let cutOff = false; // becomes true only if the timer ended their visit

function startShopTimer() {
    shopTimer = setTimeout(function () {
        cutOff = true;

        // same steps as Place order
        let drawer = bootstrap.Offcanvas.getInstance(document.getElementById("cartDrawer"));
        if (drawer) {
            drawer.hide();
        }
        store.hidden = true;
        document.getElementById("about").hidden = true; // in case time runs out while they're on About
        stopScreen.hidden = false;

        timer = setTimeout(showDataScreen, 20000);
    }, SHOP_SECONDS * 1000);
}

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
    { name: "Wireless earbuds", price: 49, label: "For you", image: "assets/img/earbuds.jpg", categories: ["tech"] },
    { name: "Phone charger", price: 15, label: "Did you forget?", image: "assets/img/charger.jpg", categories: ["tech", "gifts"] },
    { name: "Coffee maker", price: 89, label: "Buy again", image: "assets/img/coffee.jpg", categories: ["new"] },
    { name: "Yoga mat", price: 30, label: "Keep shopping for", image: "assets/img/yoga-mat.jpg", categories: ["new"] },
    { name: "Wool sweater", price: 45, label: "New arrival", image: "assets/img/sweater.jpg", categories: ["new"] },
    { name: "Tablet", price: 199, label: "On sale", image: "assets/img/tablet.jpg", categories: ["tech"] },
    { name: "Uno card game", price: 8, label: "Gifts under $30", image: "assets/img/uno.jpg", categories: ["gifts"] },

    // PLACEHOLDERS: swap in a real name, price and image (e.g. "assets/img/lamp.jpg") when you have photos
    { name: "Desk lamp", price: 35, label: "New arrival", image: "", categories: ["new"] },
    { name: "Smart watch", price: 129, label: "Trending", image: "", categories: ["tech"] },
    { name: "Scented candle", price: 18, label: "Gifts under $30", image: "", categories: ["gifts"] },
    { name: "Water bottle", price: 22, label: "Popular", image: "", categories: ["gifts"] },
    { name: "Backpack", price: 55, label: "Recommended", image: "", categories: [] }
];

// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Fake urgency. Give every product a random "stock left" and "people viewing" number.
function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

for (let i = 0; i < products.length; i++) {
    products[i].stockLeft = randomNumber(1, 4);   // "Only 1–4 left!"
    products[i].viewers = randomNumber(6, 30);    // "6–30 people viewing"
    if (Math.random() < 0.5) {
        products[i].badge = "stock";
    } else {
        products[i].badge = "viewers";
    }
}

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
            if (lastItem.badge === "stock") {
                urgency.textContent = "Hurry! " + lastItem.name + ": only " + lastItem.stockLeft + " left at this price.";
            } else {
                urgency.textContent = "Hurry! " + lastItem.viewers + " people are looking at " + lastItem.name + " right now.";
            }
            urgency.hidden = false;
        }
    }
}


// [AI-Assisted: Claude Opus 5.5 | 2026-12-01, made into a function 2026-12-14]
// Intent: Build one product card (badge, add-to-cart, hover tracking) so the home and category pages can share it
function makeProductCard(product, i) {
    let col = document.createElement("div");
    col.className = "col-6 col-md-3";

    let card = document.createElement("div");
    card.className = "product-card";

    let badgeHTML = "";
    if (product.badge === "stock") {
        badgeHTML = `<span class="badge-stock">Only ${product.stockLeft} left!</span>`;
    }
    let viewersHTML = "";
    if (product.badge === "viewers") {
        viewersHTML = `<p class="badge-viewers"><i class="bi bi-eye" aria-hidden="true"></i> <span class="viewer-number" data-index="${i}">${product.viewers}</span> people viewing</p>`;
    }

    card.innerHTML = `
        <h3>${product.label}</h3>
        <div class="product-photo">
            <img src="${product.image}" alt="${product.name}">
            ${badgeHTML}
        </div>
        <p>${product.name} – $${product.price}</p>
        ${viewersHTML}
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
    return col; // hand the finished card back to whoever asked for it
}

// home page: every product
for (let i = 0; i < products.length; i++) {
    productList.appendChild(makeProductCard(products[i], i));
}

// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Every 3 seconds, nudge the viewer counts up or down so they feel live
setInterval(function () {
    let numbers = document.querySelectorAll(".viewer-number");
    for (let i = 0; i < numbers.length; i++) {
        let product = products[numbers[i].dataset.index]; // which product this number belongs to
        product.viewers = Math.max(3, product.viewers + randomNumber(-2, 3));
        numbers[i].textContent = product.viewers;
    }
}, 3000);


// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Clicking a promo card opens a page with just that category's products
let categories = {
    new: { title: "New Arrivals", text: "Shop winter clothing", color: "promo-new" },
    tech: { title: "Shop Tech", text: "Tablet on sale", color: "promo-tech" },
    gifts: { title: "Gifts under $30", text: "Something for everyone on your list", color: "promo-gifts" }
};

let homeView = document.getElementById("homeView");
let categoryPage = document.getElementById("categoryPage");
let categoryProducts = document.getElementById("categoryProducts");
let pagesVisited = []; // every category page they open, for the receipt

function openCategory(key) {
    let info = categories[key];

    // banner at the top uses the same color as the card they clicked
    document.getElementById("categoryBanner").className = "promo category-banner " + info.color;
    document.getElementById("categoryTitle").textContent = info.title;
    document.getElementById("categoryText").textContent = info.text;

    // fill the page with only the products in this category
    categoryProducts.innerHTML = "";
    for (let i = 0; i < products.length; i++) {
        if (products[i].categories.includes(key)) {
            categoryProducts.appendChild(makeProductCard(products[i], i));
        }
    }

    homeView.hidden = true;
    categoryPage.hidden = false;
    window.scrollTo(0, 0);
    pagesVisited.push(info.title);
}

// make each promo card clickable
let promoCards = document.querySelectorAll(".promo[data-category]");
for (let i = 0; i < promoCards.length; i++) {
    promoCards[i].onclick = function () {
        openCategory(promoCards[i].dataset.category);
    };
}

document.getElementById("backToShop").onclick = function () {
    categoryPage.hidden = true;
    homeView.hidden = false;
};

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

    if (pagesVisited.length === 0) {
        document.getElementById("pagesValue").textContent = "You stayed on the home page.";
    } else {
        document.getElementById("pagesValue").textContent = pagesVisited.join(" → ");
    }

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