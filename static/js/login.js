function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    
    // Check if form exists before adding listener to prevent "Blank Screen" crash
    if (loginForm) {
        loginForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            
            const username = document.getElementById("username").value;
            const password = document.getElementById("password").value;
            const csrftoken = getCookie('csrftoken');

            try {
                const response = await fetch("/api/login/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "X-CSRFToken": csrftoken
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                });

                const data = await response.json();

                if (data.success) {
                    // Redirect to OTP page
                    window.location.href = data.redirect_url;
                } else {
                    alert("Error: " + (data.message || "Login failed"));
                }
            } catch (error) {
                console.error("Fetch Error:", error);
                alert("Server connection failed. Check your Ngrok tunnel.");
            }
        });
    } else {
        console.error("Form 'login-form' not found! Make sure index.html has <form id='login-form'>");
    }
});