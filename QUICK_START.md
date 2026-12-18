# Quick Start Guide

## Step 1: Setup Backend

Open a terminal and run:

```bash
cd vehicle-rental-system/backend
pip install -r requirements.txt
python seed_data.py
python app.py
```

The backend will start on `http://localhost:5001`

## Step 2: Setup Frontend

Open a **new** terminal and run:

```bash
cd vehicle-rental-system/frontend
npm install
npm start
```

The frontend will start on `http://localhost:3000`

## Step 3: Login

### As Admin:
- Username: `admin`
- Password: `admin123`

Access the Database Viewer tab to see all tables and their data.

### As Customer:
- Username: `john_doe`
- Password: `password123`

Browse vehicles and create rentals!

## Features

✅ 5 Database Tables (users, vehicles, rentals, payments, reviews)
✅ 8 Bikes and 10 Cars with sample data
✅ Customer & Admin separate dashboards
✅ Admin Database Viewer to see all tables
✅ Modern, responsive UI
✅ Vehicle filtering and booking system

Enjoy exploring the system!

