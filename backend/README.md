# Vehicle Rental System - Backend

## Setup Instructions

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Initialize the database and seed data:
```bash
python seed_data.py
```

3. Run the Flask server:
```bash
python app.py
```

The API will be available at `http://localhost:5001`

## Default Credentials

- **Admin**: username: `admin`, password: `admin123`
- **Customer**: username: `john_doe`, password: `password123`

## API Endpoints

- POST `/api/register` - Register new user
- POST `/api/login` - Login user
- GET `/api/vehicles` - Get all vehicles (optional query params: `type`, `status`)
- GET `/api/vehicles/<id>` - Get vehicle by ID
- GET `/api/rentals` - Get rentals (requires auth)
- POST `/api/rentals` - Create rental (requires auth)
- GET `/api/payments` - Get payments (requires auth)
- POST `/api/payments` - Create payment (requires auth)
- GET `/api/reviews` - Get reviews
- POST `/api/reviews` - Create review (requires auth)
- GET `/api/admin/tables` - Get all tables data (admin only)

