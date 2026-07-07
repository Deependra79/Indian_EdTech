# My React App - Full Stack Application

This is a full-stack React application with a Node.js/Express backend.

## Quick Start

### Prerequisites
- Node.js installed
- MongoDB running (for backend)

### Installation

1. Install all dependencies (root, backend, and frontend):
```bash
npm run install:all
```

Or install manually:
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..
```

### Environment Setup

1. **Backend**: Make sure you have a `.env` file in `backend/env/.env` with your MongoDB URI and other configurations.

2. **Frontend**: A `.env` file is automatically created with `VITE_API_BASE_URL=http://localhost:5050`. If it doesn't exist, create `frontend/.env` with:
```
VITE_API_BASE_URL=http://localhost:5050
```

## Running the Application

### Run Both Servers Together (Recommended)

From the root directory, run:
```bash
npm run dev
```

This will start:
- **Backend** on `http://localhost:5050`
- **Frontend** on `http://localhost:5173` (or the next available port)

### Run Servers Separately

**Backend only:**
```bash
npm run dev:backend
# or
cd backend && npm run dev
```

**Frontend only:**
```bash
npm run dev:frontend
# or
cd frontend && npm run dev
```

### Production Mode

```bash
npm start
```

## Project Structure

```
my-react-app/
├── backend/          # Node.js/Express backend
│   ├── routes/      # API routes
│   ├── models/      # MongoDB models
│   └── index.js     # Server entry point
├── frontend/         # React + Vite frontend
│   └── src/         # React source code
└── package.json     # Root package.json with dev scripts
```

## API Configuration

The frontend is configured to connect to the backend at `http://localhost:5050` by default. This can be changed by setting the `VITE_API_BASE_URL` environment variable in `frontend/.env`.

## Available Scripts

- `npm run dev` - Run both backend and frontend in development mode
- `npm run dev:backend` - Run only backend
- `npm run dev:frontend` - Run only frontend
- `npm start` - Run both in production mode
- `npm run install:all` - Install all dependencies

# guiderbooksai
