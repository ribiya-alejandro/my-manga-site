
function updateNavbar() {
    const user = localStorage.getItem("currentUser");
    const authArea = document.getElementById('auth-area');
    const welcome = document.getElementById('welcomeMessage');

    if (user) {
        welcome.textContent = `Hi, ${user}!`;
        authArea.innerHTML = `<button onclick="logout()" style="background:red; color:white; border:none; padding: 5px 10px; cursor:pointer; border-radius:4px;">Sign Out</button>`;
    } else {
        welcome.textContent = "Guest Mode";
        authArea.innerHTML = `<a href="/index.html" style="color: white; text-decoration: none; border: 1px solid white; padding: 3px 8px; border-radius: 4px;">Login</a>`;
    }
}


if (window.location.pathname.endsWith("index.html") || window.location.pathname === "/") {
    if (localStorage.getItem("currentUser")) {
        window.location.href = "feed.html";
    }
}


function register() {
    const user = document.getElementById('user').value;
    const pass = document.getElementById('pass').value;

    if (user && pass) {
        // CHECK: Does this username already exist in localStorage?
        if (localStorage.getItem(user) !== null) {
            const msg = document.getElementById('message');
            msg.innerHTML = "Error: Username is already taken! Please pick another.";
            msg.style.color = "red";
            return; // Stop the function here so it doesn't overwrite
        }

        // If it doesn't exist, proceed with saving
        localStorage.setItem(user, pass);
        localStorage.setItem("currentUser", user); 
        alert("Registration Successful!");
        window.location.href = "feed.html"; 
    } else {
        alert("Please fill in both fields.");
    }
}

function login() {
    const user = document.getElementById('user').value;
    const pass = document.getElementById('pass').value;
    const storedPass = localStorage.getItem(user);

    if (storedPass === pass && user !== "") {
        // NEW: Mark this user as the active one
        localStorage.setItem("currentUser", user); 
        window.location.href = "feed.html";
    } else {
        const msg = document.getElementById('message');
        msg.innerHTML = "Incorrect information!";
        msg.style.color = "red";
    }
}

// NEW: Sign Out function
function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}



function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
}
function goToMyProfile() {
    const currentUser = localStorage.getItem("currentUser"); // Fixed: was "user"
    if (currentUser) {
        window.location.href = `/profile.html?user=${currentUser}`;
    } else {
        alert("Please login first!");
        window.location.href = "/index.html";
    }
}

// Call this every time the page loads
updateNavbar();