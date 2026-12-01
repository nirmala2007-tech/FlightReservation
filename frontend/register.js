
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
            'http://localhost:5000/api/auth/register',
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
