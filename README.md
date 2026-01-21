# Ticket Booking Frontend

React-based frontend for the ticket booking system.

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

## Features

- View available events
- Book tickets for events
- Create new events
- View bookings by user
- Cancel bookings
- Real-time availability updates
- Responsive design
- Error handling

## Architecture

```
src/
├── components/      # React components
│   ├── EventList.jsx
│   ├── EventCard.jsx
│   ├── CreateEvent.jsx
│   ├── MyBookings.jsx
│   └── UserIdInput.jsx
├── services/        # API integration
│   └── api.js
├── App.jsx          # Main app component
├── main.jsx         # Entry point
└── index.css        # Global styles
```

## API Integration

The frontend connects to the backend API at `http://localhost:8000/api/v1`

Vite proxy is configured to forward `/api` requests to the backend.

## Building for Production

```bash
npm run build
```

Build output will be in the `dist` folder.

## Running with Backend

Make sure the backend is running:

```bash
cd ..
docker-compose up
```

Then start the frontend:

```bash
cd frontend
npm run dev
```
