from app import app, db, User, Car, Bike, Rental, Payment, Review
from werkzeug.security import generate_password_hash
from datetime import datetime, timedelta
import random

def seed_database():
    with app.app_context():
        # Clear existing data
        db.drop_all()
        db.create_all()
        
        # Create admin user
        admin = User(
            username='admin',
            email='admin@rental.com',
            password=generate_password_hash('admin123'),
            role='admin'
        )
        db.session.add(admin)
        
        # Create customer users
        customers = [
            User(username='john_doe', email='john@example.com', password=generate_password_hash('password123'), role='customer'),
            User(username='jane_smith', email='jane@example.com', password=generate_password_hash('password123'), role='customer'),
            User(username='mike_wilson', email='mike@example.com', password=generate_password_hash('password123'), role='customer'),
            User(username='sarah_brown', email='sarah@example.com', password=generate_password_hash('password123'), role='customer'),
        ]
        for customer in customers:
            db.session.add(customer)
        
        db.session.commit()
        
        # Create bikes with real images and INR prices
        bike_data = [
            ('Yamaha', 'MT-07', 2022, 'Blue', 'Sporty naked bike with excellent handling', 2500, 'https://images.unsplash.com/photo-1558981852-426c6c22a060?w=600'),
            ('Honda', 'CBR650R', 2023, 'Red', 'Perfect sport bike for city and highway', 2800, 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600'),
            ('Kawasaki', 'Ninja 650', 2022, 'Green', 'Agile and comfortable sportbike', 2700, 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=600'),
            ('Suzuki', 'GSX-R750', 2021, 'Black', 'Racing-inspired performance machine', 3000, 'https://images.unsplash.com/photo-1588288756997-c0f8c9d0d38b?w=600'),
            ('Ducati', 'Monster 696', 2023, 'Yellow', 'Italian style and performance', 4500, 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=600'),
            ('Harley-Davidson', 'Iron 883', 2022, 'Black', 'Classic cruiser with modern features', 3500, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600'),
            ('Triumph', 'Bonneville T100', 2023, 'White', 'Classic British styling', 3200, 'https://images.unsplash.com/photo-1599819177626-32cb1f4f9d6d?w=600'),
            ('BMW', 'R1250GS', 2023, 'Blue', 'Adventure touring at its finest', 5000, 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600'),
        ]
        
        bikes = []
        for make, model, year, color, desc, price, image in bike_data:
            bike = Bike(
                make=make,
                model=model,
                year=year,
                color=color,
                price_per_day=price,
                status='available',
                image_url=image,
                description=desc
            )
            bikes.append(bike)
            db.session.add(bike)
        
        # Create cars with real images and INR prices
        car_data = [
            ('Toyota', 'Camry', 2023, 'Silver', 'Reliable sedan perfect for daily driving', 4500, 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=600'),
            ('Honda', 'Civic', 2023, 'White', 'Fuel-efficient and sporty compact car', 4200, 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=600'),
            ('BMW', '3 Series', 2023, 'Black', 'Luxury sedan with exceptional performance', 8500, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600'),
            ('Mercedes-Benz', 'C-Class', 2023, 'Blue', 'Premium comfort and technology', 9000, 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=600'),
            ('Audi', 'A4', 2023, 'Gray', 'Sophisticated design with advanced features', 8000, 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=600'),
            ('Tesla', 'Model 3', 2023, 'White', 'Electric vehicle with cutting-edge tech', 7500, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600'),
            ('Ford', 'Mustang', 2023, 'Red', 'American muscle with modern amenities', 10000, 'https://images.unsplash.com/photo-1584345604476-8ec5f4f2e04a?w=600'),
            ('Chevrolet', 'Corvette', 2023, 'Yellow', 'Sports car with incredible performance', 12000, 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600'),
            ('Nissan', 'Altima', 2023, 'Black', 'Spacious and comfortable family sedan', 4000, 'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=600'),
            ('Hyundai', 'Elantra', 2023, 'Blue', 'Value-packed compact with great features', 3500, 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=600'),
        ]
        
        cars = []
        for make, model, year, color, desc, price, image in car_data:
            car = Car(
                make=make,
                model=model,
                year=year,
                color=color,
                price_per_day=price,
                status='available',
                image_url=image,
                description=desc
            )
            cars.append(car)
            db.session.add(car)
        
        db.session.commit()
        
        # Create some rentals
        all_users = User.query.filter_by(role='customer').all()
        all_cars = Car.query.all()
        all_bikes = Bike.query.all()
        all_vehicles = [(car, 'car') for car in all_cars] + [(bike, 'bike') for bike in all_bikes]
        john_user = User.query.filter_by(username='john_doe').first()
        
        # Create 2 completed rentals for john_doe
        for i in range(2):
            vehicle, vehicle_type = random.choice(all_vehicles)
            start_date = datetime.now().date() - timedelta(days=random.randint(15, 30))
            end_date = start_date + timedelta(days=random.randint(3, 7))
            days = (end_date - start_date).days + 1
            total_price = vehicle.price_per_day * days
            
            rental = Rental(
                user_id=john_user.id,
                vehicle_type=vehicle_type,
                vehicle_id=vehicle.id,
                start_date=start_date,
                end_date=end_date,
                total_price=total_price,
                status='completed'
            )
            db.session.add(rental)
        
        # Create other random rentals
        for i in range(5):
            user = random.choice(all_users)
            vehicle, vehicle_type = random.choice(all_vehicles)
            start_date = datetime.now().date() - timedelta(days=random.randint(10, 30))
            end_date = start_date + timedelta(days=random.randint(2, 7))
            days = (end_date - start_date).days + 1
            total_price = vehicle.price_per_day * days
            
            rental = Rental(
                user_id=user.id,
                vehicle_type=vehicle_type,
                vehicle_id=vehicle.id,
                start_date=start_date,
                end_date=end_date,
                total_price=total_price,
                status=random.choice(['completed', 'active', 'pending'])
            )
            db.session.add(rental)
        
        db.session.commit()
        
        # Create payments for completed rentals
        completed_rentals = Rental.query.filter_by(status='completed').all()
        payment_methods = ['credit_card', 'debit_card', 'online', 'cash']
        
        for rental in completed_rentals:
            payment = Payment(
                rental_id=rental.id,
                amount=rental.total_price,
                payment_method=random.choice(payment_methods),
                payment_date=rental.start_date,
                status='completed'
            )
            db.session.add(payment)
        
        db.session.commit()
        
        # Create some reviews
        for rental in completed_rentals[:3]:
            review = Review(
                rental_id=rental.id,
                vehicle_type=rental.vehicle_type,
                vehicle_id=rental.vehicle_id,
                user_id=rental.user_id,
                rating=random.randint(4, 5),
                comment=random.choice([
                    'Great vehicle, very satisfied!',
                    'Excellent service and smooth ride.',
                    'Perfect condition, highly recommend!',
                    'Amazing experience, will rent again!',
                    'Very clean and well maintained.'
                ]),
                review_date=rental.end_date
            )
            db.session.add(review)
        
        db.session.commit()
        
        print("Database seeded successfully!")
        print(f"Created {len(customers) + 1} users (1 admin, {len(customers)} customers)")
        print(f"Created {len(bikes)} bikes")
        print(f"Created {len(cars)} cars")
        print(f"Created {Rental.query.count()} rentals")
        print(f"Created {Payment.query.count()} payments")
        print(f"Created {Review.query.count()} reviews")

if __name__ == '__main__':
    seed_database()

