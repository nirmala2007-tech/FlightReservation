const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://flight-reservation-backend-jqmk.onrender.com';


const token = localStorage.getItem('token');
const loadBookingsButton = document.getElementById('loadBookings');
const bookingResults = document.getElementById('bookingResults');

async function loadBookings() {
    if (!token) {
        bookingResults.textContent = 'Please login first.';
        return;
    }

    bookingResults.textContent = 'Loading bookings...';

    try {
        const response = await fetch(
            API_BASE_URL + '/api/bookings/my-bookings',
            {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        const data = await response.json();
        bookingResults.innerHTML = '';

        if (!response.ok || !data.bookings || data.bookings.length === 0) {
            bookingResults.textContent = data.message || 'No bookings found.';
            return;
        }

        data.bookings.forEach(booking => {
            const card = document.createElement('div');
            card.className = 'flight-card';

            const heading = document.createElement('h3');
            heading.textContent = `Booking: ${booking.booking_reference}`;

            const amount = document.createElement('p');
            amount.textContent = `Amount: ₹${booking.total_amount}`;

            const status = document.createElement('p');
            status.textContent = `Status: ${booking.booking_status}`;

            card.append(heading, amount, status);

            if (booking.booking_status === 'CONFIRMED') {
                const cancelButton = document.createElement('button');
                cancelButton.textContent = 'Cancel Booking';

                cancelButton.addEventListener('click', async () => {
                    if (!confirm('Do you want to cancel this booking?')) return;

                    const cancelResponse = await fetch(
                        `${API_BASE_URL}/api/bookings/${booking.booking_reference}/cancel`,
                        {
                            method: 'PATCH',
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        }
                    );

                    const cancelData = await cancelResponse.json();
                    alert(cancelData.message || 'Cancellation completed.');
                    loadBookings();
                });

                card.appendChild(cancelButton);
            }

            bookingResults.appendChild(card);
        });
    } catch (error) {
        bookingResults.textContent = 'Unable to connect to server.';
    }
}

loadBookingsButton.addEventListener('click', loadBookings);
