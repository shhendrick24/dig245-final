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

// [AI-Assisted: Claude Opus 5.5 | 2026-12-15]
// Intent: Show a welcome screen first; the cookie pop-up appears after they click Start shopping
let intro = document.getElementById("intro");
intro.showModal();

intro.addEventListener("cancel", function (event) {
    event.preventDefault(); // stops Esc from skipping the intro
});

document.getElementById("startShopping").onclick = function () {
    intro.close();
    popup.showModal();
    startTime = Date.now(); // time the cookie decision from when the pop-up appears, not from page load
};

popup.addEventListener("cancel", function (event) {
    event.preventDefault(); // stops Esc from closing the popup
});

acceptButton.onclick = function () {
    cookieChoice = "Accept all";
    secondsToDecide = (Date.now() - startTime) / 1000;
    popup.close();
    startShopTimer();
    saveTrackingCookie();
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
    { name: "Wool sweater", price: 45, label: "Picked for your weather", image: "assets/img/sweater.jpg", categories: ["new"] },
    { name: "Tablet", price: 199, label: "Price just dropped", image: "assets/img/tablet.jpg", categories: ["tech"] },
    { name: "Uno card game", price: 8, label: "Others also bought", image: "assets/img/uno.jpg", categories: ["gifts"] },

    { name: "Desk lamp", price: 35, label: "Just landed", image: "assets/img/desk-lamp.jpg", categories: ["new"] },
    { name: "Smart watch", price: 129, label: "Trending near you", image: "assets/img/smart-watch.jpg", categories: ["tech"] },
    { name: "Scented candle", price: 18, label: "Based on your history", image: "assets/img/candle.jpg", categories: ["gifts"] },
    { name: "Water bottle", price: 22, label: "Frequently bought together", image: "assets/img/water-bottle.jpg", categories: ["gifts"] },
    { name: "Backpack", price: 55, label: "Back in stock", image: "assets/img/backpack.jpg", categories: [] }
];

// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Fake urgency. Give every product a random "stock left" and "people viewing" number.
function randomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

for (let i = 0; i < products.length; i++) {
    products[i].stockLeft = randomNumber(1, 4);   // "Only 1–4 left!"
    products[i].viewers = randomNumber(6, 30);    // "6–30 people viewing"
    // [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
    // Intent: Randomly give each product one badge or none: about 1/3 stock, 1/3 viewers, 1/3 nothing
    let roll = Math.random(); // a random decimal from 0 to 1
    if (roll < 0.15) {
        products[i].badge = "stock";
    } else if (roll < 0.30) {
        products[i].badge = "viewers";
    } else {
        products[i].badge = "none";
    }
}

let productList = document.getElementById("products");
// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Cart stores each product once with a quantity, and shows rows with photo, +/-, remove and a summary
// each item in the cart looks like { product: {...}, qty: 2 }
let cartCount = document.getElementById("cartCount");
let cartItems = document.getElementById("cartItems");
let cartEmpty = document.getElementById("cartEmpty");
let cartSummary = document.getElementById("cartSummary");
let urgency = document.getElementById("urgency");
let TAX_RATE = 0.0725; // 7.25% sales tax

function addToCart(product) {
    // if it's already in the cart, add one more instead of a second row
    for (let i = 0; i < cart.length; i++) {
        if (cart[i].product === product) {
            cart[i].qty += 1;
            updateCart();
            return;
        }
    }
    cart.push({ product: product, qty: 1 });
    updateCart();
}

function cartSubtotal() {
    let subtotal = 0;
    for (let i = 0; i < cart.length; i++) {
        subtotal += cart[i].product.price * cart[i].qty;
    }
    return subtotal;
}

function money(amount) {
    return "$" + amount.toFixed(2); // 5 becomes "$5.00"
}

function updateCart() {
    let count = 0;
    cartItems.innerHTML = ""; // clear the old rows, then rebuild them

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        count += item.qty;

        let photo = `<img src="${item.product.image}" alt="${item.product.name}">`;
        if (item.product.image === "") {
            photo = `<div class="cart-photo-placeholder"></div>`;
        }

        let row = document.createElement("li");
        row.className = "cart-item";
        row.innerHTML = `
            ${photo}
            <div class="cart-item-info">
                <p class="cart-item-name">${item.product.name}</p>
                <p class="cart-item-price">${money(item.product.price)} each</p>
                <div class="qty">
                    <button type="button" class="qty-minus" aria-label="Remove one">−</button>
                    <span>${item.qty}</span>
                    <button type="button" class="qty-plus" aria-label="Add one">+</button>
                    <button type="button" class="remove-item">Remove</button>
                </div>
            </div>
            <p class="cart-item-total">${money(item.product.price * item.qty)}</p>
        `;

        row.querySelector(".qty-plus").onclick = function () {
            item.qty += 1;
            updateCart();
        };
        row.querySelector(".qty-minus").onclick = function () {
            item.qty -= 1;
            if (item.qty === 0) {
                cart.splice(cart.indexOf(item), 1); // take it out of the cart at 0
            }
            updateCart();
        };
        row.querySelector(".remove-item").onclick = function () {
            cart.splice(cart.indexOf(item), 1);
            updateCart();
        };

        cartItems.appendChild(row);
    }

    // cart button count, empty message and summary box
    cartCount.textContent = count;
    cartEmpty.hidden = cart.length > 0;
    cartSummary.hidden = cart.length === 0;

    let subtotal = cartSubtotal();
    let tax = subtotal * TAX_RATE;
    document.getElementById("subtotal").textContent = money(subtotal);
    document.getElementById("tax").textContent = money(tax);
    document.getElementById("total").textContent = money(subtotal + tax);

    // fake urgency message about the last thing they added
    if (cart.length === 0) {
        urgency.hidden = true;
    } else {
        let lastItem = cart[cart.length - 1].product;
        if (lastItem.badge === "stock") {
            urgency.textContent = "Hurry! " + lastItem.name + ": only " + lastItem.stockLeft + " left at this price.";
        } else if (lastItem.badge === "viewers") {
            urgency.textContent = "Hurry! " + lastItem.viewers + " people are looking at " + lastItem.name + " right now.";
        } else {
            urgency.textContent = "Popular item! Complete your order before it's gone."; // for products with no badge
        }
        urgency.hidden = false;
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
        addToCart(product);
        showAddedFeedback(button, product);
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
    if (cart.length === 0) {
        productsBox.textContent = "Nothing. We collected anyway.";
    }
    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        let line = document.createElement("div");
        line.className = "receipt-line";
        line.innerHTML = "<span>" + item.product.name + " x" + item.qty + "</span><span>" + money(item.product.price * item.qty) + "</span>";
        productsBox.appendChild(line);
    }
    let subtotal = cartSubtotal();
    document.getElementById("receiptPaid").textContent = money(subtotal + subtotal * TAX_RATE);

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
    fillDeviceData();
    fillLocationData();
    fillCookieData();
}


// [AI-Assisted: Claude Opus 5.5 | 2026-12-14]
// Intent: Show that "Add to cart" worked: button turns green, cart count bounces, and a pop-up appears
let toast = null;
let toastTimer;

function showAddedFeedback(button, product) {
    // 1. the button turns green and says "Added ✓" for a moment
    button.textContent = "Added ✓";
    button.classList.add("added");
    setTimeout(function () {
        button.textContent = "Add to cart";
        button.classList.remove("added");
    }, 1200);

    // 2. the number on the cart button bounces
    cartCount.classList.remove("bump");
    void cartCount.offsetWidth; // restarts the bounce if they click again quickly
    cartCount.classList.add("bump");

    // 3. a small pop-up in the corner with a shortcut to the cart
    if (toast === null) {
        toast = document.createElement("div");
        toast.className = "cart-toast";
        toast.setAttribute("role", "status"); // screen readers announce it
        document.body.appendChild(toast);
    }
    toast.innerHTML = `
        <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
        <span>${product.name} added to cart</span>
        <button type="button" class="toast-view">View cart</button>
    `;
    toast.querySelector(".toast-view").onclick = function () {
        bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("cartDrawer")).show();
    };
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2500);
}

// [AI-Assisted: Claude Opus 5.5 | 2026-12-15]
// Intent: List what the browser reveals about their device, without asking permission
function addDeviceLine(label, value) {
    let line = document.createElement("div");
    line.className = "receipt-line";
    line.innerHTML = "<span>" + label + "</span><span>" + value + "</span>";
    document.getElementById("deviceValue").appendChild(line);
}

function fillDeviceData() {
    let info = navigator.userAgent;
    document.getElementById("deviceValue").innerHTML = "";

    let device = "Computer";
    let system = "Unknown";
    if (info.includes("iPhone")) {
        device = "Phone";
        system = "iPhone (iOS)";
    } else if (info.includes("iPad")) {
        device = "Tablet";
        system = "iPad";
    } else if (info.includes("Android")) {
        device = "Phone";
        system = "Android";
    } else if (info.includes("Mac")) {
        system = "Mac";
    } else if (info.includes("Windows")) {
        system = "Windows";
    } else if (info.includes("CrOS")) {
        system = "Chromebook";
    } else if (info.includes("Linux")) {
        system = "Linux";
    }

    let browser = "Unknown";
    if (info.includes("Edg")) {
        browser = "Edge";
    } else if (info.includes("Chrome")) {
        browser = "Chrome";
    } else if (info.includes("Firefox")) {
        browser = "Firefox";
    } else if (info.includes("Safari")) {
        browser = "Safari";
    }

    addDeviceLine("Device", device);
    addDeviceLine("System", system);
    addDeviceLine("Browser", browser);
    addDeviceLine("Screen", screen.width + " × " + screen.height);
    addDeviceLine("Touchscreen", navigator.maxTouchPoints > 0 ? "Yes" : "No");
    addDeviceLine("Dark mode", window.matchMedia("(prefers-color-scheme: dark)").matches ? "On" : "Off");
    addDeviceLine("Language", navigator.language);
    addDeviceLine("Processor cores", navigator.hardwareConcurrency);



    // [AI-Assisted: Claude Opus 5.5 | 2026-12-15]
    // Intent: Battery level and charging. Only Chrome and Edge share this; Safari and Firefox block it.
    if (navigator.getBattery) {
        navigator.getBattery().then(function (battery) {
            let percent = Math.round(battery.level * 100) + "%";
            let charging = battery.charging ? "charging" : "not charging";
            addDeviceLine("Battery", percent + ", " + charging);
        });
    } else {
        addDeviceLine("Battery", "Hidden by your browser");
    }
}


// [AI-Assisted: Claude Opus 5.5 | 2026-12-15]
// Intent: Get latitude and longitude two ways: a silent guess from their internet connection,
// and their exact spot through a "delivery estimate" button that triggers the browser's Allow pop-up
let ipGuess = null;               // filled in by the silent lookup
let exactSpot = null;             // filled in only if they click Allow
let locationAnswer = "not asked"; // becomes "allowed" or "blocked"

fetch("https://get.geojs.io/v1/ip/geo.json")
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        ipGuess = data;
    })
    .catch(function () {
        ipGuess = null;
    });

let deliveryText = document.getElementById("deliveryText");

document.getElementById("deliveryEstimate").onclick = function () {
    deliveryText.textContent = "Checking...";
    navigator.geolocation.getCurrentPosition(
        function (position) {
            // they clicked Allow
            exactSpot = position.coords;
            locationAnswer = "allowed";
            deliveryText.textContent = "Good news! Arrives in 2 days.";
        },
        function () {
            // they clicked Block (or the browser blocked it)
            locationAnswer = "blocked";
            deliveryText.textContent = "We need your location to estimate delivery.";
        }
    );
};

function addLocationLine(label, value) {
    let line = document.createElement("div");
    line.className = "receipt-line";
    line.innerHTML = "<span>" + label + "</span><span>" + value + "</span>";
    document.getElementById("locationValue").appendChild(line);
}

function fillLocationData() {
    document.getElementById("locationValue").innerHTML = "";

    if (ipGuess && ipGuess.latitude) {
        addLocationLine("Our guess", Number(ipGuess.latitude).toFixed(2) + ", " + Number(ipGuess.longitude).toFixed(2));
        if (ipGuess.city) {
            addLocationLine("Near", ipGuess.city + ", " + ipGuess.region);
        }
    } else {
        addLocationLine("Our guess", "Blocked by your browser");
    }

    if (locationAnswer === "allowed") {
        addLocationLine("You gave us", exactSpot.latitude.toFixed(4) + ", " + exactSpot.longitude.toFixed(4));
        addLocationLine("Accurate to", Math.round(exactSpot.accuracy) + " meters");
    } else if (locationAnswer === "blocked") {
        addLocationLine("You gave us", "Nothing. You said no.");
    } else {
        addLocationLine("You gave us", "Nothing. You skipped the delivery estimate.");
    }
}


// [AI-Assisted: Claude Opus 5.5 | 2026-12-15]
// Intent: Accepting saves a real tracking cookie (an ID and a visit count) that lasts a year,
// and the receipt spells out what accepting gave us, or what rejecting didn't protect
let trackingId = "";
let visitCount = 0;

// find one cookie by name in the browser's cookie list
function readCookie(name) {
    let cookies = document.cookie.split("; ");
    for (let i = 0; i < cookies.length; i++) {
        let pair = cookies[i].split("=");
        if (pair[0] === name) {
            return pair[1];
        }
    }
    return "";
}

function saveTrackingCookie() {
    trackingId = readCookie("datazon_id");
    if (trackingId === "") {
        trackingId = Math.random().toString(36).slice(2, 8).toUpperCase(); // a random ID like "K7Q2X9"
    }
    visitCount = Number(readCookie("datazon_visits") || 0) + 1;

    let oneYear = 60 * 60 * 24 * 365; // in seconds
    document.cookie = "datazon_id=" + trackingId + "; max-age=" + oneYear + "; path=/";
    document.cookie = "datazon_visits=" + visitCount + "; max-age=" + oneYear + "; path=/";
}

function addCookieLine(text, isHeading) {
    let line = document.createElement("p");
    line.textContent = text;
    if (isHeading) {
        line.className = "cookie-heading";
    }
    document.getElementById("cookieGave").appendChild(line);
}

function fillCookieData() {
    document.getElementById("cookieGave").innerHTML = "";

    if (cookieChoice === "Accept all") {
        addCookieLine("What accepting gave us:", true);
        addCookieLine("+ A tracking cookie in your browser: datazon_id=" + trackingId + ", saved for 1 year");
        if (visitCount > 1) {
            addCookieLine("+ Proof you came back. This is visit #" + visitCount + ".");
        } else {
            addCookieLine("+ A way to recognize you the next time you visit");
        }
        addCookieLine("+ Permission to share your data with our \"partners\"");
        addCookieLine("+ A way for ad companies to follow you to other sites");
    } else {
        let oldId = readCookie("datazon_id");
        addCookieLine("What rejecting gave you:", true);
        if (oldId !== "") {
            addCookieLine("- Not much. The cookie from your last visit is still here: datazon_id=" + oldId);
        } else {
            addCookieLine("- No tracking cookie saved");
        }
        addCookieLine("- Everything else on this receipt. None of it needed cookies.");
    }
}


// [AI-Assisted: Claude Opus 5.5 | 2026-12-15]
// Intent: Hide the "added to cart" pop-up when the cart opens, so it doesn't cover the checkout form
document.getElementById("cartDrawer").addEventListener("show.bs.offcanvas", function () {
    if (toast !== null) {
        toast.classList.remove("show");
    }
});