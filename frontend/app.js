const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://flight-reservation-backend-jqmk.onrender.com';


const searchForm = document.getElementById('flightSearchForm');
const results = document.getElementById('flightResults');

searchForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const source = document.getElementById('source').value;
    const destination = document.getElementById('destination').value;
    const date = document.getElementById('date').value;

    results.textContent = 'Searching flights...';

    try {
        const url = `${API_BASE_URL}/api/flights/search?source=${encodeURIComponent(source)}&destination=${encodeURIComponent(destination)}&date=${encodeURIComponent(date)}`;

        const response = await fetch(url);
        const data = await response.json();

        results.innerHTML = '';

        if (!response.ok || !data.flights || data.flights.length === 0) {
            results.textContent = data.message || 'No available flights found.';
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
            seats.textContent = `Available Seats: ${flight.available_seats}`;

            const bookButton = document.createElement('button');
            bookButton.textContent = 'Book This Flight';

            bookButton.addEventListener('click', () => {
                window.location.href =
                    `booking.html?flight_id=${flight.flight_id}`;
            });

            card.append(heading, route, price, seats, bookButton);
            results.appendChild(card);
        });

    } catch (error) {
        console.error('Flight search error:', error);
        results.textContent = 'Unable to connect to server.';
    }
});
