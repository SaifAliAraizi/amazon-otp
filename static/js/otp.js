document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('.otp-digit');
    const form = document.getElementById('otpForm');
    const hiddenInput = document.getElementById('fullOtp');
    const resendBtn = document.getElementById('resendBtn');
    const errorDiv = document.getElementById('otpError');

    // Auto-focus first input on load
    if (inputs.length > 0) {
        inputs[0].focus();
    }

    // Handle input in each box
    inputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            // Only allow numbers
            this.value = this.value.replace(/[^0-9]/g, '');

            if (this.value.length === 1) {
                this.classList.add('filled');
                // Move focus to next input
                if (index < inputs.length - 1) {
                    inputs[index + 1].focus();
                }
            } else {
                this.classList.remove('filled');
            }

            // Clear error when user types
            if (errorDiv) {
                errorDiv.textContent = '';
                errorDiv.classList.remove('show');
            }
        });

        // Handle backspace
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && this.value === '' && index > 0) {
                inputs[index - 1].focus();
            }
            if (e.key === 'ArrowLeft' && index > 0) {
                inputs[index - 1].focus();
            }
            if (e.key === 'ArrowRight' && index < inputs.length - 1) {
                inputs[index + 1].focus();
            }
        });

        // Handle paste (e.g., pasting "123456")
        input.addEventListener('paste', function(e) {
            e.preventDefault();
            const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6);
            if (pastedData.length > 0) {
                inputs.forEach((inp, i) => {
                    if (i < pastedData.length) {
                        inp.value = pastedData[i];
                        inp.classList.add('filled');
                    }
                });
                // Focus the last filled input or the next empty one
                const focusIndex = Math.min(pastedData.length, inputs.length - 1);
                inputs[focusIndex].focus();
            }
        });

        // Select all text when focusing
        input.addEventListener('focus', function() {
            this.select();
        });
    });

    // Form Submission
    if (form) {
        form.addEventListener('submit', function(e) {
            let otpValue = '';
            let isComplete = true;

            inputs.forEach(input => {
                otpValue += input.value;
                if (input.value.length !== 1) {
                    isComplete = false;
                    input.style.borderColor = '#ea0038';
                    input.style.animation = 'shake 0.5s';
                    setTimeout(() => input.style.animation = '', 500);
                } else {
                    input.style.borderColor = '#8696a0';
                }
            });

            if (!isComplete || otpValue.length !== 6) {
                e.preventDefault();
                if (errorDiv) {
                    errorDiv.textContent = 'Please enter a valid 6-digit OTP.';
                    errorDiv.classList.add('show');
                    inputs[0].focus();
                }
                return false;
            }

            hiddenInput.value = otpValue;
        });
    }

    // Resend OTP Button
    if (resendBtn) {
        resendBtn.addEventListener('click', async function(e) {
            e.preventDefault();

            if (this.classList.contains('disabled')) return;

            this.classList.add('disabled');
            const originalText = this.textContent;
            let countdown = 30;
            this.textContent = `Resend in ${countdown}s`;

            // AJAX request to resend OTP
            try {
                const csrftoken = getCookie('csrftoken');
                const response = await fetch('/resend-otp/', {
                    method: 'POST',
                    headers: {
                        'X-CSRFToken': csrftoken,
                        'Content-Type': 'application/json'
                    },
                    credentials: 'same-origin'
                });

                const data = await response.json();

                if (data.success) {
                    // Optional: Show feedback
                    console.log('OTP resent successfully');
                    
                    // Clear fields for new code
                    inputs.forEach(input => {
                        input.value = '';
                        input.classList.remove('filled');
                    });
                    inputs[0].focus();
                }
            } catch (error) {
                console.error('Resend error:', error);
            }

            // Countdown timer
            const timer = setInterval(() => {
                countdown--;
                if (countdown > 0) {
                    this.textContent = `Resend in ${countdown}s`;
                } else {
                    clearInterval(timer);
                    this.classList.remove('disabled');
                    this.textContent = originalText;
                }
            }, 1000);
        });
    }

    // Helper function to get CSRF token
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
});

// Add shake animation styles dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);