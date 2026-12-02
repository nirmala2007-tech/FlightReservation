const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : 'https://flight-reservation-backend-jqmk.onrender.com';

const searchForm = document.getElementById('flightSearchForm');
const results = document.getElementById('flightResults');

if (searchForm && results) {
    searchForm.addEventListener('submit', async function (event) {
        event.preventDefault();

        const source = document.getElementById('source').value.trim();
        const destination = document.getElementById('destination').value.trim();
        const date = document.getElementById('date').value;

        if (!source || !destination || !date) {
            results.textContent = 'Please enter the source, destination, and travel date.';
            return;
        }

        results.textContent = 'Searching flights...';

        try {
            const params = new URLSearchParams({ source, destination, date });
            const url = `${API_BASE_URL}/api/flights/search?${params.toString()}`;

            const response = await fetch(url, {
                method: 'GET',
                headers: { 'Accept': 'application/json' },
                cache: 'no-store'
            });

            const responseText = await response.text();
            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error(`Server returned an invalid response (HTTP ${response.status}).`);
            }

            if (!response.ok || data.success === false) {
                throw new Error(data.message || `Flight search failed (HTTP ${response.status}).`);
            }

            const flights = Array.isArray(data.flights)
                ? data.flights
                : (Array.isArray(data.data?.flights)
                    ? data.data.flights
                    : (Array.isArray(data.results) ? data.results : []));

            results.replaceChildren();

            if (flights.length === 0) {
                const message = document.createElement('p');
                message.textContent = `No flights found for ${source} → ${destination} on ${date}. Please try another date or route.`;
                results.appendChild(message);
                return;
            }

            const summary = document.createElement('p');
            summary.textContent = `${flights.length} flight(s) found for ${source} → ${destination}.`;
            results.appendChild(summary);

            flights.forEach(flight => {
                const card = document.createElement('div');
                card.className = 'flight-card';

                const heading = document.createElement('h3');
                heading.textContent = `${flight.flight_number || 'Flight'} - ${flight.airline || 'Airline'}`;

                const route = document.createElement('p');
                route.textContent = `${flight.source || source} → ${flight.destination || destination}`;

                const departure = document.createElement('p');
                departure.textContent = `Departure: ${flight.departure_time ? new Date(flight.departure_time).toLocaleString() : 'Not available'}`;

                const arrival = document.createElement('p');
                arrival.textContent = `Arrival: ${flight.arrival_time ? new Date(flight.arrival_time).toLocaleString() : 'Not available'}`;

                const price = document.createElement('p');
                price.textContent = `Price: ₹${flight.price ?? 'Not available'}`;

                const seats = document.createElement('p');
                seats.textContent = `Available Seats: ${flight.available_seats ?? 'Not available'}`;

                const bookButton = document.createElement('button');
                bookButton.type = 'button';
                bookButton.textContent = 'Book This Flight';
                bookButton.addEventListener('click', () => {
                    if (!flight.flight_id) {
                        results.insertAdjacentText('beforeend', ' Booking is unavailable for this flight.');
                        return;
                    }
                    window.location.href = `booking.html?flight_id=${encodeURIComponent(flight.flight_id)}`;
                });

                card.append(heading, route, departure, arrival, price, seats, bookButton);
                results.appendChild(card);
            });
        } catch (error) {
            console.error('Flight search error:', error);
            results.textContent = error.message || 'Unable to connect to the flight server. Please try again.';
        }
    });
}
