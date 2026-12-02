const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://flight-reservation-backend-jqmk.onrender.com';


const registerForm = document.getElementById('registerForm');
const message = document.getElementById('message');

registerForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const userData = {
        full_name: document.getElementById('full_name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch(
            API_BASE_URL + '/api/auth/register',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            }
        );

        const data = await response.json();

        message.textContent = data.message ||
            (response.ok ? 'Registration successful!' : 'Registration failed.');

        if (response.ok) {
            registerForm.reset();
        }

    } catch (error) {
        message.textContent = 'Server connection failed.';
    }
});
