
const API_BASE = "http://127.0.0.1:8000/api";

let isSignup = false;

// Switch to Login
function showLogin() {
    isSignup = false;

    document.getElementById("authTitle").textContent = "Welcome back";
    document.getElementById("authSubtitle").textContent =
        "Enter your details to access your account.";

    document.getElementById("submitBtn").textContent = "Login to Dashboard";

    document.getElementById("orgGroup").style.display = "none";
    document.getElementById("phoneGroup").style.display = "none";

    document.getElementById("loginTab").classList.add("active");
    document.getElementById("signupTab").classList.remove("active");

    document.getElementById("authMessage").textContent = "";
}

// Switch to Signup
function showSignup() {
    isSignup = true;

    document.getElementById("authTitle").textContent = "Create your account";
    document.getElementById("authSubtitle").textContent =
        "Register your organization to get started.";

    document.getElementById("submitBtn").textContent = "Create Account";

    document.getElementById("orgGroup").style.display = "flex";
    document.getElementById("phoneGroup").style.display = "flex";

    document.getElementById("loginTab").classList.remove("active");
    document.getElementById("signupTab").classList.add("active");

    document.getElementById("authMessage").textContent = "";
}

// Handle Login and Signup
document.getElementById("authForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const message = document.getElementById("authMessage");
    const submitBtn = document.getElementById("submitBtn");

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    let endpoint;
    let data;

    if (isSignup) {
        endpoint = `${API_BASE}/organizations/signup/`;

        data = {
            organization_name: document.getElementById("orgName").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            email: email,
            password: password
        };
    } else {
        endpoint = `${API_BASE}/organizations/login/`;

        data = {
            email: email,
            password: password
        };
    }

    console.log("Request endpoint:", endpoint);
    console.log("Request data:", data);

    try {
        submitBtn.disabled = true;
        submitBtn.textContent = "Please wait...";

        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.detail ||
                Object.values(result).flat().join(" ") ||
                "Something went wrong."
            );
        }

        if (result.token) {
            localStorage.setItem("authToken", result.token);
        }

        message.style.color = "green";
        message.textContent = isSignup
            ? "Account created successfully!"
            : "Login successful!";

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 800);

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;

    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = isSignup
            ? "Create Account"
            : "Login to Dashboard";
    }
});
