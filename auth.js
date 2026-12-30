
// Read saved accounts defensively so malformed browser storage does not break auth.
function readUsers() {
    try {
        const users = JSON.parse(localStorage.getItem("users") || "[]");
        return Array.isArray(users) ? users : [];
    } catch {
        return [];
    }
}

function saveUsers(users) {
    try {
        localStorage.setItem("users", JSON.stringify(users));
        return true;
    } catch {
        alert("Unable to save account in this browser.");
        return false;
    }
}

const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("regName").value.trim();
        const email = document.getElementById("regEmail").value.trim().toLowerCase();
        const password = document.getElementById("regPassword").value;
        const users = readUsers();

        if (users.some(user => user && String(user.email).toLowerCase() === email)) {
            alert("Email already registered!");
            return;
        }

        users.push({ name, email, password });
        if (!saveUsers(users)) return;
        alert("Registration successful!");
        window.location.href = "login.html";
    });
}

const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const user = readUsers().find(function (account) {
            return account && String(account.email).toLowerCase() === email && account.password === password;
        });

        if (!user) {
            alert("Invalid email or password!");
            return;
        }

        try {
            localStorage.setItem("loggedInUser", JSON.stringify({ name: user.name, email: user.email }));
        } catch {
            alert("Unable to save login in this browser.");
            return;
        }
        alert("Login successful!");
        window.location.href = "index.html";
    });
}

const loginLogoutButton = document.getElementById("loginLogoutButton");
if (loginLogoutButton) {
    try {
        const currentUser = JSON.parse(localStorage.getItem("loggedInUser") || "null");
        loginLogoutButton.hidden = !(currentUser && currentUser.email);
    } catch {
        loginLogoutButton.hidden = true;
    }
}

function logout() {
    try {
        localStorage.removeItem("loggedInUser");
    } catch {
        alert("Unable to clear login in this browser.");
        return;
    }
    alert("Logged out successfully!");
    window.location.href = "login.html";
}


