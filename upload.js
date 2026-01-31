if (!localStorage.getItem("isLoggedIn")) {
    alert("Please login first!");
    window.location.href = "index.html"; // Redirect to your login page
}