const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://flight-reservation-backend-jqmk.onrender.com';


const adminToken = localStorage.getItem('token');

const addFlightForm = document.getElementById('addFlightForm');
const adminMessage = document.getElementById('adminMessage');
const loadFlightsButton = document.getElementById('loadFlights');
const flightList = document.getElementById('flightList');

addFlightForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!adminToken) {
        adminMessage.textContent = 'Please login as admin.';
        return;
    }

    const totalSeats = Number(document.getElementById('total_seats').value);

    const flight = {
        flight_number: document.getElementById('flight_number').value,
        airline: document.getElementById('airline').value,
        source: document.getElementById('source').value,
        destination: document.getElementById('destination').value,
        departure_time: document.getElementById('departure_time').value,
        arrival_time: document.getElementById('arrival_time').value,
        total_seats: totalSeats,
        available_seats: totalSeats,
        price: Number(document.getElementById('price').value)
    };

    try {
        const response = await fetch(API_BASE_URL + '/api/flights', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${adminToken}`
            },
            body: JSON.stringify(flight)
        });

        const data = await response.json();
        adminMessage.textContent = data.message || 'Request completed.';

        if (response.ok) {
            addFlightForm.reset();
            loadFlights();
        }
    } catch (error) {
        adminMessage.textContent = 'Unable to connect to server.';
    }
});

async function loadFlights() {
    if (!adminToken) {
        flightList.textContent = 'Please login as admin.';
        return;
    }

    flightList.textContent = 'Loading flights...';

    try {
        const response = await fetch(API_BASE_URL + '/api/flights/all', {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });

        const data = await response.json();
        flightList.innerHTML = '';

        if (!response.ok || !data.flights) {
            flightList.textContent = data.message || 'Unable to load flights.';
            return;
        }

        data.flights.forEach(flight => {
            const card = document.createElement('div');
            card.className = 'flight-card';

            const heading = document.createElement('h3');
            heading.textContent = `${flight.flight_number} - ${flight.airline}`;

            const route = document.createElement('p');
            route.textContent = `${flight.source} → ${flight.destination}`;

            const price = document.createElement('p');
            price.textContent = `Price: ₹${flight.price}`;

            const seats = document.createElement('p');
            seats.textContent = `Available seats: ${flight.available_seats}`;

            const status = document.createElement('p');
            status.textContent = `Status: ${flight.status}`;

            card.append(heading, route, price, seats, status);

            const updateButton = document.createElement('button');
            updateButton.textContent = 'Update Price';

            updateButton.addEventListener('click', async () => {
                const newPrice = prompt('Enter new price:');

                if (!newPrice || isNaN(newPrice) || Number(newPrice) <= 0) {
                    alert('Enter a valid price.');
                    return;
                }

                const result = await fetch(
                    `${API_BASE_URL}/api/flights/${flight.flight_id}`,
                    {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${adminToken}`
                        },
                        body: JSON.stringify({ price: Number(newPrice) })
                    }
                );

                const resultData = await result.json();
                alert(resultData.message || 'Update completed.');
                loadFlights();
            });

            card.appendChild(updateButton);

            if (flight.status === 'SCHEDULED') {
                const cancelButton = document.createElement('button');
                cancelButton.textContent = 'Cancel Flight';

                cancelButton.addEventListener('click', async () => {
                    if (!confirm('Cancel this flight?')) return;

                    const result = await fetch(
                        `${API_BASE_URL}/api/flights/${flight.flight_id}/cancel`,
                        {
                            method: 'PATCH',
                            headers: {
                                'Authorization': `Bearer ${adminToken}`
                            }
                        }
                    );

                    const resultData = await result.json();
                    alert(resultData.message || 'Cancellation completed.');
                    loadFlights();
                });

                card.appendChild(cancelButton);
            }

            flightList.appendChild(card);
        });
    } catch (error) {
        flightList.textContent = 'Unable to connect to server.';
    }
}

loadFlightsButton.addEventListener('click', loadFlights);
