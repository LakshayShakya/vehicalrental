# Vehicle Rental System

A modern, full-stack vehicle rental system with separate customer and admin interfaces, built with React frontend and Flask backend with SQLite database.

## Features

- 🚗 **Vehicle Management**: Browse and rent cars and bikes
- 👤 **User Authentication**: Separate login for customers and admins
- 📊 **Admin Dashboard**: View all database tables and their data
- 💰 **Rental System**: Book vehicles with date selection and price calculation
- 💳 **Payment Tracking**: Track payments and rentals
- ⭐ **Reviews**: Leave reviews for rented vehicles

## Database Schema

The system uses 5 tables:
1. **users** - User accounts (customers and admins)
2. **vehicles** - Available cars and bikes
3. **rentals** - Rental bookings
4. **payments** - Payment records
5. **reviews** - Vehicle reviews and ratings

## Quick Start (Single Command)

### Option 1: Using Start Script (Easiest)

**Windows:**
```bash
start.bat
```

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

This will start both backend and frontend servers automatically.

### Option 2: Using npm (Recommended)

1. **First-time setup** (one-time):
```bash
npm install
npm run setup
```

2. **Start the project** (every time):
```bash
npm start
```

This single command runs both servers simultaneously! Access the app at `http://localhost:3000`

### Manual Setup (Alternative)

If you prefer to run servers separately:

#### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Initialize and seed the database:
```bash
python seed_data.py
```

4. Start the Flask server:
```bash
python app.py
```

The backend API will run on `http://localhost:5001`

#### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

**👉 After starting, access the app at: `http://localhost:3000`**

## Default Credentials

### Admin Access
- **Username**: `admin`
- **Password**: `admin123`

### Customer Access
- **Username**: `john_doe`
- **Password**: `password123`

(Additional customers are created in seed data: `jane_smith`, `mike_wilson`, `sarah_brown`)

## Project Structure

```
vehicle-rental-system/
├── backend/
│   ├── app.py              # Flask API server
│   ├── seed_data.py        # Database seeding script
│   ├── requirements.txt    # Python dependencies
│   ├── rental.db          # SQLite database (created after seeding)
│   └── README.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── README.md
└── README.md
```

## Features by Role

### Customer View
- Browse available vehicles (cars and bikes)
- Filter by vehicle type
- View vehicle details
- Book rentals with date selection
- View personal rental history
- See rental status and pricing

### Admin View
- Access to all customer data
- Database viewer to see all tables and their data
- View all rentals, payments, and reviews
- System overview with statistics

## API Endpoints

- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `GET /api/vehicles` - Get all vehicles
- `GET /api/vehicles/<id>` - Get vehicle by ID
- `GET /api/rentals` - Get rentals (auth required)
- `POST /api/rentals` - Create rental (auth required)
- `GET /api/payments` - Get payments (auth required)
- `POST /api/payments` - Create payment (auth required)
- `GET /api/admin/tables` - Get all tables (admin only)

## Technologies Used

- **Backend**: Flask, SQLAlchemy, SQLite
- **Frontend**: React, React Router, Axios
- **Styling**: Modern CSS with gradients and animations

## Notes

- The database is seeded with 8 bikes and 10 cars
- Sample rentals, payments, and reviews are created during seeding
- Admin can view all database tables in the Database Viewer section
- The system uses simple token authentication (use JWT in production)

