const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://flight-reservation-backend-jqmk.onrender.com';


const bookingForm = document.getElementById('bookingForm');
const bookingMessage = document.getElementById('message');

const params = new URLSearchParams(window.location.search);
const flightId = params.get('flight_id');

if (flightId) {
    document.getElementById('flight_id').value = flightId;
}

bookingForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const token = localStorage.getItem('token');

    if (!token) {
        bookingMessage.textContent = 'Please login before booking.';
        return;
    }

    const booking = {
        flight_id: Number(document.getElementById('flight_id').value),
        passengers: [{
            passenger_name: document.getElementById('passenger_name').value,
            age: Number(document.getElementById('age').value),
            gender: document.getElementById('gender').value
        }]
    };

    try {
        const response = await fetch(API_BASE_URL + '/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(booking)
        });

        const data = await response.json();

        bookingMessage.textContent = data.message ||
            (response.ok ? 'Booking successful!' : 'Booking failed.');

        if (response.ok) {
            bookingForm.reset();
            document.getElementById('flight_id').value = flightId || '';
        }
    } catch (error) {
        bookingMessage.textContent = 'Unable to connect to server.';
    }
});
