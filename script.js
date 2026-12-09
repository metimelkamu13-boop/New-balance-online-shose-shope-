// SHOPPING CART

let cart = [];

const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

// ADD TO CART

document.querySelectorAll(".add-button").forEach(button => {

    button.addEventListener("click", function() {

        const product = this.closest(".product");

        const name = product.dataset.name;
        const price = Number(product.dataset.price);
        const image = product.querySelector("img").src;

        const existing = cart.find(item => item.name === name);

        if (existing) {
            existing.quantity++;
        } else {
            cart.push({
                name: name,
                price: price,
                image: image,
                quantity: 1
            });
        }

        updateCart();

        alert(name + " added to cart!");

    });

});


// UPDATE CART

function updateCart() {

    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    if (cart.length === 0) {

        cartItems.textContent = "Your cart is empty.";

    }

    cart.forEach((item, index) => {

        total += item.price * item.quantity;
        count += item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;

        const name = document.createElement("strong");
        name.textContent = item.name;

        const price = document.createElement("span");
        price.textContent = "$" + (item.price * item.quantity).toFixed(2);

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.className = "quantity-button";
        minus.addEventListener("click", () => changeQuantity(index, -1));

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.className = "quantity-button";
        plus.addEventListener("click", () => changeQuantity(index, 1));

        const remove = document.createElement("button");
        remove.textContent = "Remove";
        remove.className = "remove-button";
        remove.addEventListener("click", () => removeItem(index));

        row.append(image, name, price, minus, quantity, plus, remove);

        cartItems.appendChild(row);

    });

    cartCount.textContent = count;
    cartTotal.textContent = total.toFixed(2);

}


// CHANGE QUANTITY

function changeQuantity(index, amount) {

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    updateCart();

}


// REMOVE ITEM

function removeItem(index) {

    cart.splice(index, 1);

    updateCart();

}


// CLEAR CART

document.getElementById("clear-cart").addEventListener("click", () => {

    cart = [];

    updateCart();

    alert("Cart cleared successfully!");

});


// CHECKOUT

document.getElementById("checkout").addEventListener("click", () => {

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    document.getElementById("delivery").scrollIntoView({
        behavior: "smooth"
    });

});


// SEARCH PRODUCTS

document.getElementById("search").addEventListener("input", function() {

    const searchValue = this.value.toLowerCase();

    document.querySelectorAll(".product").forEach(product => {

        const name = product.dataset.name.toLowerCase();

        product.style.display =
            name.includes(searchValue) ? "block" : "none";

    });

});


// LOGIN

const loginDialog = document.getElementById("login-dialog");

document.getElementById("login-open").addEventListener("click", () => {
    loginDialog.showModal();
});

document.getElementById("close-login").addEventListener("click", () => {
    loginDialog.close();
});

document.getElementById("login-form").addEventListener("submit", event => {

    event.preventDefault();

    loginDialog.close();

    alert("Login demonstration completed!");

});

// PLACE ORDER & INTERACTIVE PAYMENT GATEWAY
const gatewayDialog = document.getElementById("payment-gateway-dialog");
const gatewayHeader = document.getElementById("gateway-header");
const gatewayTitle = document.getElementById("gateway-title");
const gatewayAmount = document.getElementById("gateway-amount");
const gatewayFields = document.getElementById("gateway-fields");
const gatewayForm = document.getElementById("gateway-form");
const processingState = document.getElementById("processing-state");
const processingText = document.getElementById("processing-text");
const gatewayButtons = document.getElementById("gateway-buttons");
const confirmPayBtn = document.getElementById("confirm-pay-btn");
const cancelPayBtn = document.getElementById("cancel-pay-btn");

let pendingOrder = null;

// 1. Intercept the main "Place Order" button
document.getElementById("payment-form").addEventListener("submit", event => {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Please add products to your cart first!");
        return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const city = document.getElementById("customer-city").value;
    const address = document.getElementById("customer-address").value.trim();
    const payment = document.querySelector('input[name="payment"]:checked');

    if (!name || !phone || !city || !address || !payment) {
        alert("Please complete all delivery and payment information!");
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const delivery = document.getElementById("delivery-method").value;
    const shippingFee = delivery === "Express Delivery" ? 10 : 0;
    const total = subtotal + shippingFee;

    // Save order details temporarily while user completes payment
    pendingOrder = {
        name,
        phone,
        city,
        address,
        delivery,
        paymentMethod: payment.value,
        total
    };

    openPaymentGateway(pendingOrder);
});

// 2. Customize the Modal based on Telebirr, CBE Birr, Card, or Cash
function openPaymentGateway(order) {
    gatewayHeader.className = "";
    processingState.style.display = "none";
    gatewayFields.style.display = "grid";
    gatewayButtons.style.display = "flex";

    gatewayAmount.textContent = `Amount Due: $${order.total.toFixed(2)}`;

    if (order.paymentMethod === "Telebirr") {
        gatewayHeader.classList.add("telebirr-theme");
        gatewayTitle.textContent = "Telebirr Mobile Payment";
        confirmPayBtn.textContent = "Authorize Telebirr";
        gatewayFields.innerHTML = `
            <div class="gateway-info-box">
                Merchant: <strong>New Balance Ethiopia (Shortcode: 8899)</strong><br>
                Enter your Telebirr number and 4-digit PIN to authorize payment.
            </div>
            <div>
                <label>Telebirr Phone Number</label>
                <input type="tel" id="pay-phone" value="${order.phone}" placeholder="09XXXXXXXX" required>
            </div>
            <div>
                <label>Telebirr 4-Digit PIN</label>
                <input type="password" id="pay-pin" maxlength="4" pattern="\\d{4}" placeholder="••••" required>
            </div>
        `;
    } else if (order.paymentMethod === "CBE Birr") {
        gatewayHeader.classList.add("cbe-theme");
        gatewayTitle.textContent = "CBE Birr Payment Portal";
        confirmPayBtn.textContent = "Confirm CBE Payment";
        gatewayFields.innerHTML = `
            <div class="gateway-info-box">
                Merchant Account: <strong>1000459821345 (New Balance ET)</strong><br>
                Enter your CBE Birr registered phone and PIN.
            </div>
            <div>
                <label>CBE Birr Phone Number</label>
                <input type="tel" id="pay-phone" value="${order.phone}" placeholder="09XXXXXXXX" required>
            </div>
            <div>
                <label>CBE Birr PIN</label>
                <input type="password" id="pay-pin" maxlength="4" pattern="\\d{4}" placeholder="••••" required>
            </div>
        `;
    } else if (order.paymentMethod === "Bank Card") {
        gatewayHeader.classList.add("card-theme");
        gatewayTitle.textContent = "Secure Card Checkout";
        confirmPayBtn.textContent = `Pay $${order.total.toFixed(2)}`;
        gatewayFields.innerHTML = `
            <div>
                <label>Cardholder Name</label>
                <input type="text" id="card-name" value="${order.name}" required>
            </div>
            <div>
                <label>Card Number</label>
                <input type="text" id="card-number" maxlength="19" placeholder="4532 •••• •••• 8890" required>
            </div>
            <div class="card-row">
                <div>
                    <label>Expiry Date</label>
                    <input type="text" id="card-exp" maxlength="5" placeholder="MM/YY" required>
                </div>
                <div>
                    <label>CVV</label>
                    <input type="password" id="card-cvv" maxlength="3" placeholder="123" required>
                </div>
            </div>
        `;
    } else {
        // Cash on Delivery
        gatewayTitle.textContent = "Cash on Delivery Confirmation";
        confirmPayBtn.textContent = "Confirm COD Order";
        gatewayFields.innerHTML = `
            <div class="gateway-info-box">
                <strong>Pay at Your Doorstep:</strong><br>
                You will pay <strong>$${order.total.toFixed(2)}</strong> in cash to our courier upon delivery in <strong>${order.city}</strong>.<br><br>
                Our rider will call <strong>${order.phone}</strong> before arrival.
            </div>
        `;
    }

    gatewayDialog.showModal();
}

// 3. Process the Payment Simulation
gatewayForm.addEventListener("submit", event => {
    event.preventDefault();

    // Show loading spinner
    gatewayFields.style.display = "none";
    gatewayButtons.style.display = "none";
    processingState.style.display = "block";

    if (pendingOrder.paymentMethod === "Cash on Delivery") {
        processingText.textContent = "Scheduling your courier dispatch...";
    } else {
        processingText.textContent = `Verifying ${pendingOrder.paymentMethod} transaction...`;
    }

    // Simulate 2-second bank/gateway verification
    setTimeout(() => {
        const txnId = "NB-" + Math.floor(100000 + Math.random() * 900000);
        const status = pendingOrder.paymentMethod === "Cash on Delivery"
            ? "PENDING PAYMENT ON DELIVERY"
            : "PAID & VERIFIED";

        gatewayDialog.close();

        alert(
            "✅ TRANSACTION COMPLETE!\n\n" +
            "Transaction ID: " + txnId + "\n" +
            "Status: " + status + "\n" +
            "Payment Method: " + pendingOrder.paymentMethod + "\n" +
            "Customer: " + pendingOrder.name + "\n" +
            "Destination: " + pendingOrder.city + ", " + pendingOrder.address + "\n" +
            "Total Amount: $" + pendingOrder.total.toFixed(2)
        );

        // Reset cart & forms
        cart = [];
        updateCart();
        document.getElementById("delivery-form").reset();
        document.getElementById("payment-form").reset();
        pendingOrder = null;
    }, 2000);
});

cancelPayBtn.addEventListener("click", () => {
    gatewayDialog.close();
});
// CUSTOMER FEEDBACK FORM
const feedbackForm = document.getElementById("feedback-form");
if (feedbackForm) {
    feedbackForm.addEventListener("submit", event => {
        event.preventDefault();

        const fbName = document.getElementById("fb-name").value.trim();
        const fbRating = document.getElementById("fb-rating").value;
        const fbMessage = document.getElementById("fb-message").value.trim();

        if (!fbName || !fbMessage) {
            alert("Please enter your name and feedback message.");
            return;
        }

        alert(
            `Thank you, ${fbName}!\n\n` +
            `Your ${fbRating}-star feedback has been received by New Balance Ethiopia.`
        );

        feedbackForm.reset();
    });
}

// TRIGGER DROP-IN ANIMATION WHEN CONTACT SECTION ENTERS VIEW
const contactSection = document.getElementById("contact");
if (contactSection) {
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    contactSection.classList.add("in-view");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.2 }
    );
    observer.observe(contactSection);
}
