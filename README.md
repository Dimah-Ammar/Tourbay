# Tourbay — Tour Booking Application

A full-stack tour booking application built with the MERN stack. Tourbay allows users to explore tours, search and filter available trips, view tour details, and manage bookings.

## Features

### Tour Management

- View all available tours.
- Search tours by city or country.
- Filter tours by price and travel dates.
- View detailed tour information.
- Create, update, and delete tours.

### Booking Management

- Create tour bookings.
- View booking details.
- Update and delete bookings.
- Validate booking information.
- Calculate booking prices based on guest size.
- Validate booking dates against tour availability and group capacity.

### Backend

- RESTful API built with Express.js.
- MongoDB database integration using Mongoose.
- Input validation and error handling.
- Automated API integration tests.

### Frontend

- Responsive React interface.
- Reusable components.
- CSS Modules for component-level styling.
- Automated component tests using Vitest and React Testing Library.

## Technology Stack

| Area             | Technologies                  |
| ---------------- | ----------------------------- |
| Frontend         | React, Vite, JavaScript       |
| Styling          | CSS Modules                   |
| Backend          | Node.js, Express.js           |
| Database         | MongoDB, Mongoose             |
| Backend Testing  | Jest, Supertest               |
| Frontend Testing | Vitest, React Testing Library |
| Version Control  | Git, GitHub                   |

## Project Structure

```text
Tourbay/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── tests/
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MongoDB database (local MongoDB or MongoDB Atlas)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Dimah-Ammar/Tourbay.git
cd Tourbay
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
MONGODB_TEST_URI=your_test_database_connection_string
```

Use a separate MongoDB database for testing. Never use your production database for automated tests.

Start the backend:

```bash
npm run dev
```

The backend will run on:

`http://localhost:5000`

### 3. Set up the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

## Running Tests

### Backend Tests

From the `backend` directory:

```bash
npm test
```

Run tests with coverage:

```bash
npm test -- --coverage
```

### Frontend Tests

From the `frontend` directory:

```bash
npm test -- --run
```

## Environment Variables

| Variable           | Location | Description                       |
| ------------------ | -------- | --------------------------------- |
| `PORT`             | Backend  | Server port                       |
| `MONGODB_URI`      | Backend  | Main MongoDB connection           |
| `MONGODB_TEST_URI` | Backend  | Separate test database connection |
| `VITE_API_URL`     | Frontend | Backend API base URL              |

**Security:** Environment files containing credentials and secrets must never be committed to GitHub.

## Current Project Status

- MERN application implemented.
- Tour and booking APIs implemented.
- Backend integration tests passing.
- Frontend component tests passing.
- GitHub repository initialized and uploaded.

## Repository

[Tourbay — GitHub](https://github.com/Dimah-Ammar/Tourbay)

## Author

**Dimah Ammar**

GitHub: [@Dimah-Ammar](https://github.com/Dimah-Ammar)
