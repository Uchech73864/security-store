// ==================== USER AUTH ====================

// Register new user
function register() {
    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPass").value;

    if (!name || !email || !password) {
        alert("All fields are required!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if email already exists
    if (users.some(u => u.email === email)) {
        alert("Email already registered!");
        return;
    }

    // Add user
    users.push({ name, email, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registration successful! Please login.");
    window.location.href = "login.html";
}

// Login existing user
function login() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPass").value;

    if (!email || !password) {
        alert("Both fields are required!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Save current user in localStorage
        localStorage.setItem("currentUser", JSON.stringify(user));
        alert("Login successful!");
        window.location.href = "dashboard.html";
    } else {
        alert("Invalid email or password!");
    }
}

// Logout function
function logout() {
    localStorage.removeItem("currentUser");
    sessionStorage.clear(); // clear last order
    alert("You have been logged out.");
    window.location.href = "login.html";
}

// ==================== PAYSTACK INTEGRATION ====================
function orderItem(itemName, amount) {
    const user = JSON.parse(localStorage.getItem("currentUser"));
    if (!user) {
        alert("Please login first!");
        return;
    }

    // Ask for State
    const state = prompt("Enter your state (e.g., Lagos, Abuja, Kano):");
    if (!state) {
        alert("Order cancelled. State is required.");
        return;
    }

    // Ask for Street Address
    const street = prompt("Enter your street / local address:");
    if (!street) {
        alert("Order cancelled. Street address is required.");
        return;
    }

    // Combine into a full address
    const fullAddress = `${street}, ${state}`;

    // Save last order in sessionStorage
    sessionStorage.setItem("lastItem", itemName);
    sessionStorage.setItem("lastAmount", amount);
    sessionStorage.setItem("lastAddress", fullAddress);

    // Trigger Paystack payment
    let handler = PaystackPop.setup({
        key: 'pk_live_6dc3951286d5c2e0f458ac4a51f207b29814efa0', // replace with your public key
        email: user.email,
        amount: amount * 100,
        currency: "NGN",
        ref: 'SDI-' + Math.floor(Math.random() * 1000000000 + 1),
        metadata: {
            custom_fields: [
                { display_name: "Item", variable_name: "item_name", value: itemName },
                { display_name: "Delivery Address", variable_name: "delivery_address", value: fullAddress }
            ]
        },
        callback: function(response) {
            window.location.href = `success.html?ref=${response.reference}`;
        },
        onClose: function() {
            alert("Payment window closed.");
        }
    });
    handler.openIframe();
}