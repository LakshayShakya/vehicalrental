from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Database configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "rental.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'your-secret-key-here'

db = SQLAlchemy(app)

# Database Models
class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20), default='customer')  # customer or admin
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Car(db.Model):
    __tablename__ = 'cars'
    id = db.Column(db.Integer, primary_key=True)
    make = db.Column(db.String(50), nullable=False)
    model = db.Column(db.String(50), nullable=False)
    year = db.Column(db.Integer, nullable=False)
    color = db.Column(db.String(30))
    price_per_day = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='available')  # available, rented, maintenance
    image_url = db.Column(db.String(500))
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Bike(db.Model):
    __tablename__ = 'bikes'
    id = db.Column(db.Integer, primary_key=True)
    make = db.Column(db.String(50), nullable=False)
    model = db.Column(db.String(50), nullable=False)
    year = db.Column(db.Integer, nullable=False)
    color = db.Column(db.String(30))
    price_per_day = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='available')  # available, rented, maintenance
    image_url = db.Column(db.String(500))
    description = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Rental(db.Model):
    __tablename__ = 'rentals'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    vehicle_type = db.Column(db.String(10), nullable=False)  # 'car' or 'bike'
    vehicle_id = db.Column(db.Integer, nullable=False)  # References either cars.id or bikes.id
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    status = db.Column(db.String(20), default='pending')  # pending, active, completed, cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref='rentals')

class Payment(db.Model):
    __tablename__ = 'payments'
    id = db.Column(db.Integer, primary_key=True)
    rental_id = db.Column(db.Integer, db.ForeignKey('rentals.id'), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    payment_method = db.Column(db.String(50))  # credit_card, debit_card, cash, online
    payment_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed
    
    rental = db.relationship('Rental', backref='payments')

class Review(db.Model):
    __tablename__ = 'reviews'
    id = db.Column(db.Integer, primary_key=True)
    rental_id = db.Column(db.Integer, db.ForeignKey('rentals.id'), nullable=False)
    vehicle_type = db.Column(db.String(10), nullable=False)  # 'car' or 'bike'
    vehicle_id = db.Column(db.Integer, nullable=False)  # References either cars.id or bikes.id
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    rating = db.Column(db.Integer, nullable=False)  # 1-5
    comment = db.Column(db.Text)
    review_date = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref='reviews')
    rental = db.relationship('Rental', backref='reviews')

# Helper function to check authentication
def check_auth():
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return None
    try:
        token = auth_header.split(' ')[1]
        # Simple token validation (in production, use JWT)
        user_id = int(token)
        user = User.query.get(user_id)
        return user
    except:
        return None

# Routes
@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role', 'customer')
    
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 400
    
    hashed_password = generate_password_hash(password)
    user = User(username=username, email=email, password=hashed_password, role=role)
    db.session.add(user)
    db.session.commit()
    
    return jsonify({
        'message': 'User created successfully',
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': user.role
        }
    }), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    user = User.query.filter_by(username=username).first()
    if not user or not check_password_hash(user.password, password):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    return jsonify({
        'message': 'Login successful',
        'token': str(user.id),  # Simple token (use JWT in production)
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': user.role
        }
    }), 200

@app.route('/api/vehicles', methods=['GET'])
def get_vehicles():
    vehicle_type = request.args.get('type')
    status = request.args.get('status', 'available')
    
    vehicles = []
    
    if not vehicle_type or vehicle_type == 'car':
        cars = Car.query.filter_by(status=status).all()
        vehicles.extend([{
            'id': c.id,
            'vehicle_type': 'car',
            'make': c.make,
            'model': c.model,
            'year': c.year,
            'color': c.color,
            'price_per_day': c.price_per_day,
            'status': c.status,
            'image_url': c.image_url,
            'description': c.description
        } for c in cars])
    
    if not vehicle_type or vehicle_type == 'bike':
        bikes = Bike.query.filter_by(status=status).all()
        vehicles.extend([{
            'id': b.id,
            'vehicle_type': 'bike',
            'make': b.make,
            'model': b.model,
            'year': b.year,
            'color': b.color,
            'price_per_day': b.price_per_day,
            'status': b.status,
            'image_url': b.image_url,
            'description': b.description
        } for b in bikes])
    
    return jsonify(vehicles)

@app.route('/api/vehicles/<vehicle_type>/<int:vehicle_id>', methods=['GET'])
def get_vehicle(vehicle_type, vehicle_id):
    if vehicle_type == 'car':
        vehicle = Car.query.get_or_404(vehicle_id)
        vehicle_type_str = 'car'
    elif vehicle_type == 'bike':
        vehicle = Bike.query.get_or_404(vehicle_id)
        vehicle_type_str = 'bike'
    else:
        return jsonify({'error': 'Invalid vehicle type'}), 400
    
    return jsonify({
        'id': vehicle.id,
        'vehicle_type': vehicle_type_str,
        'make': vehicle.make,
        'model': vehicle.model,
        'year': vehicle.year,
        'color': vehicle.color,
        'price_per_day': vehicle.price_per_day,
        'status': vehicle.status,
        'image_url': vehicle.image_url,
        'description': vehicle.description
    })

@app.route('/api/rentals', methods=['GET'])
def get_rentals():
    user = check_auth()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    if user.role == 'admin':
        rentals = Rental.query.all()
    else:
        rentals = Rental.query.filter_by(user_id=user.id).all()
    
    # Auto-complete rentals whose end_date has passed and free vehicle
    today = datetime.utcnow().date()
    changed = False
    for r in rentals:
        if r.status == 'active' and r.end_date < today:
            r.status = 'completed'
            # free up vehicle
            if r.vehicle_type == 'car':
                v = Car.query.get(r.vehicle_id)
            else:
                v = Bike.query.get(r.vehicle_id)
            if v and v.status == 'rented':
                v.status = 'available'
            changed = True
    if changed:
        db.session.commit()
    
    result = []
    for r in rentals:
        # Get vehicle info based on vehicle_type
        if r.vehicle_type == 'car':
            vehicle = Car.query.get(r.vehicle_id)
        else:
            vehicle = Bike.query.get(r.vehicle_id)
        
        vehicle_info = f"{vehicle.make} {vehicle.model} ({r.vehicle_type})" if vehicle else "Unknown"
        
        result.append({
            'id': r.id,
            'user_id': r.user_id,
            'username': r.user.username,
            'vehicle_id': r.vehicle_id,
            'vehicle_type': r.vehicle_type,
            'vehicle_info': vehicle_info,
            'start_date': r.start_date.isoformat(),
            'end_date': r.end_date.isoformat(),
            'total_price': r.total_price,
            'status': r.status,
            'payment_status': r.payments[0].status if r.payments else 'pending',
            'created_at': r.created_at.isoformat()
        })
    
    return jsonify(result)

@app.route('/api/rentals', methods=['POST'])
def create_rental():
    user = check_auth()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.json
    vehicle_id = data.get('vehicle_id')
    vehicle_type = data.get('vehicle_type')  # 'car' or 'bike'
    start_date = datetime.strptime(data.get('start_date'), '%Y-%m-%d').date()
    end_date = datetime.strptime(data.get('end_date'), '%Y-%m-%d').date()
    
    # Get vehicle from appropriate table
    if vehicle_type == 'car':
        vehicle = Car.query.get_or_404(vehicle_id)
    elif vehicle_type == 'bike':
        vehicle = Bike.query.get_or_404(vehicle_id)
    else:
        return jsonify({'error': 'Invalid vehicle type'}), 400
    
    if vehicle.status != 'available':
        return jsonify({'error': 'Vehicle is not available'}), 400
    
    days = (end_date - start_date).days + 1
    total_price = vehicle.price_per_day * days
    
    rental = Rental(
        user_id=user.id,
        vehicle_type=vehicle_type,
        vehicle_id=vehicle_id,
        start_date=start_date,
        end_date=end_date,
        total_price=total_price,
        status='pending'
    )
    
    vehicle.status = 'rented'
    db.session.add(rental)
    db.session.commit()
    
    return jsonify({
        'message': 'Rental created successfully',
        'rental': {
            'id': rental.id,
            'total_price': rental.total_price
        }
    }), 201

@app.route('/api/payments', methods=['GET'])
def get_payments():
    user = check_auth()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    if user.role == 'admin':
        payments = Payment.query.all()
    else:
        rentals = Rental.query.filter_by(user_id=user.id).all()
        rental_ids = [r.id for r in rentals]
        payments = Payment.query.filter(Payment.rental_id.in_(rental_ids)).all()
    
    return jsonify([{
        'id': p.id,
        'rental_id': p.rental_id,
        'amount': p.amount,
        'payment_method': p.payment_method,
        'payment_date': p.payment_date.isoformat(),
        'status': p.status
    } for p in payments])

@app.route('/api/payments', methods=['POST'])
def create_payment():
    user = check_auth()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.json
    rental_id = data.get('rental_id')
    payment_method = data.get('payment_method', 'online')
    
    # Start a database transaction
    try:
        # Get the rental with a lock to prevent race conditions
        rental = Rental.query.filter_by(id=rental_id).with_for_update().first_or_404()
        
        if rental.user_id != user.id and user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403
        
        # Get the vehicle to update its status
        vehicle = None
        if rental.vehicle_type == 'car':
            vehicle = Car.query.get(rental.vehicle_id)
        elif rental.vehicle_type == 'bike':
            vehicle = Bike.query.get(rental.vehicle_id)
        
        if not vehicle:
            return jsonify({'error': 'Associated vehicle not found'}), 404
        
        # Create payment record
        payment = Payment(
            rental_id=rental_id,
            amount=rental.total_price,
            payment_method=payment_method,
            status='completed',
            payment_date=datetime.utcnow()
        )
        
        # Update rental status
        rental.status = 'active'
        
        # Update vehicle status
        vehicle.status = 'rented'
        
        # Save all changes in a single transaction
        db.session.add(payment)
        db.session.commit()
        
        return jsonify({
            'message': 'Payment successful',
            'payment': {
                'id': payment.id,
                'amount': payment.amount,
                'status': payment.status,
                'payment_date': payment.payment_date.isoformat()
            },
            'rental': {
                'id': rental.id,
                'status': rental.status
            }
        }), 201
        
    except Exception as e:
        db.session.rollback()
        app.logger.error(f'Error processing payment: {str(e)}')
        return jsonify({'error': 'Failed to process payment'}), 500

@app.route('/api/admin/tables', methods=['GET'])
def get_all_tables():
    user = check_auth()
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized - Admin access required'}), 403
    
    # Auto-complete rentals whose end_date has passed and free vehicle
    today = datetime.utcnow().date()
    rentals_all = Rental.query.all()
    changed = False
    for r in rentals_all:
        if r.status == 'active' and r.end_date < today:
            r.status = 'completed'
            if r.vehicle_type == 'car':
                v = Car.query.get(r.vehicle_id)
            else:
                v = Bike.query.get(r.vehicle_id)
            if v and v.status == 'rented':
                v.status = 'available'
            changed = True
    if changed:
        db.session.commit()
    
    # Build rentals with vehicle and payment info
    rentals_data = []
    for r in rentals_all:
        if r.vehicle_type == 'car':
            vehicle = Car.query.get(r.vehicle_id)
        else:
            vehicle = Bike.query.get(r.vehicle_id)
        vehicle_info = f"{vehicle.make} {vehicle.model}" if vehicle else "Unknown"
        payment_status = r.payments[0].status if r.payments else 'pending'
        rentals_data.append({
            'id': r.id,
            'user_id': r.user_id,
            'username': r.user.username,
            'vehicle_id': r.vehicle_id,
            'vehicle_type': r.vehicle_type,
            'vehicle_info': vehicle_info,
            'start_date': r.start_date.isoformat(),
            'end_date': r.end_date.isoformat(),
            'total_price': r.total_price,
            'status': r.status,
            'payment_status': payment_status,
            'created_at': r.created_at.isoformat()
        })
    
    tables_data = {
        'users': [{
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'role': u.role,
            'created_at': u.created_at.isoformat()
        } for u in User.query.all()],
        'cars': [{
            'id': c.id,
            'make': c.make,
            'model': c.model,
            'year': c.year,
            'color': c.color,
            'price_per_day': c.price_per_day,
            'status': c.status,
            'image_url': c.image_url,
            'description': c.description,
            'created_at': c.created_at.isoformat()
        } for c in Car.query.all()],
        'bikes': [{
            'id': b.id,
            'make': b.make,
            'model': b.model,
            'year': b.year,
            'color': b.color,
            'price_per_day': b.price_per_day,
            'status': b.status,
            'image_url': b.image_url,
            'description': b.description,
            'created_at': b.created_at.isoformat()
        } for b in Bike.query.all()],
        'rentals': rentals_data,
        'payments': [{
            'id': p.id,
            'rental_id': p.rental_id,
            'amount': p.amount,
            'payment_method': p.payment_method,
            'payment_date': p.payment_date.isoformat(),
            'status': p.status
        } for p in Payment.query.all()],
        'reviews': [{
            'id': r.id,
            'rental_id': r.rental_id,
            'vehicle_id': r.vehicle_id,
            'vehicle_type': r.vehicle_type,
            'user_id': r.user_id,
            'username': r.user.username,
            'rating': r.rating,
            'comment': r.comment,
            'review_date': r.review_date.isoformat()
        } for r in Review.query.all()]
    }
    
    return jsonify(tables_data)

@app.route('/api/reviews', methods=['GET'])
def get_reviews():
    vehicle_id = request.args.get('vehicle_id')
    vehicle_type = request.args.get('vehicle_type')
    query = Review.query
    if vehicle_id:
        query = query.filter_by(vehicle_id=vehicle_id)
    if vehicle_type:
        query = query.filter_by(vehicle_type=vehicle_type)
    
    reviews = query.all()
    return jsonify([{
        'id': r.id,
        'username': r.user.username,
        'vehicle_id': r.vehicle_id,
        'vehicle_type': r.vehicle_type,
        'rating': r.rating,
        'comment': r.comment,
        'review_date': r.review_date.isoformat()
    } for r in reviews])

@app.route('/api/reviews', methods=['POST'])
def create_review():
    user = check_auth()
    if not user:
        return jsonify({'error': 'Unauthorized'}), 401
    
    data = request.json
    review = Review(
        rental_id=data.get('rental_id'),
        vehicle_id=data.get('vehicle_id'),
        vehicle_type=data.get('vehicle_type'),  # 'car' or 'bike'
        user_id=user.id,
        rating=data.get('rating'),
        comment=data.get('comment')
    )
    db.session.add(review)
    db.session.commit()
    
    return jsonify({'message': 'Review created successfully'}), 201

@app.route('/api/admin/payment/<int:rental_id>/mark-received', methods=['POST'])
def mark_payment_received(rental_id):
    user = check_auth()
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized - Admin access required'}), 403
    
    try:
        # Start a database transaction with row locking
        rental = Rental.query.filter_by(id=rental_id).with_for_update().first_or_404()
        
        # Get the associated vehicle
        vehicle = None
        if rental.vehicle_type == 'car':
            vehicle = Car.query.get(rental.vehicle_id)
        elif rental.vehicle_type == 'bike':
            vehicle = Bike.query.get(rental.vehicle_id)
        
        if not vehicle:
            return jsonify({'error': 'Associated vehicle not found'}), 404
            
        # Check if payment already exists
        payment = Payment.query.filter_by(rental_id=rental_id).first()
        
        if payment:
            payment.status = 'completed'
            payment.payment_date = datetime.utcnow()
            payment.payment_method = 'cash'  # Update payment method to cash for admin
        else:
            # Create new payment
            payment = Payment(
                rental_id=rental_id,
                amount=rental.total_price,
                payment_method='cash',
                status='completed',
                payment_date=datetime.utcnow()
            )
            db.session.add(payment)
        
        # Update rental and vehicle status
        rental.status = 'active'
        vehicle.status = 'rented'
        
        db.session.commit()
        
        return jsonify({
            'message': 'Payment marked as received and rental activated',
            'payment': {
                'id': payment.id,
                'amount': payment.amount,
                'status': payment.status,
                'payment_date': payment.payment_date.isoformat()
            },
            'rental': {
                'id': rental.id,
                'status': rental.status
            },
            'vehicle': {
                'id': vehicle.id,
                'type': rental.vehicle_type,
                'status': vehicle.status
            }
        })
        
    except Exception as e:
        db.session.rollback()
        app.logger.error(f'Error marking payment as received: {str(e)}')
        return jsonify({'error': 'Failed to process payment'}), 500

@app.route('/api/admin/vehicle/<vehicle_type>/<int:vehicle_id>/toggle-status', methods=['POST'])
def toggle_vehicle_status(vehicle_type, vehicle_id):
    """
    Toggle vehicle status between 'available' and 'unavailable'.
    Only allows toggling if vehicle is not currently rented.
    """
    user = check_auth()
    if not user or user.role != 'admin':
        return jsonify({'error': 'Unauthorized - Admin access required'}), 403
    
    # Get the vehicle from the appropriate table
    if vehicle_type == 'car':
        vehicle = Car.query.get_or_404(vehicle_id)
    elif vehicle_type == 'bike':
        vehicle = Bike.query.get_or_404(vehicle_id)
    else:
        return jsonify({'error': 'Invalid vehicle type'}), 400
    
    # Check if vehicle is currently rented
    if vehicle.status == 'rented':
        return jsonify({
            'error': 'Cannot change status of a rented vehicle',
            'current_status': vehicle.status
        }), 400
    
    # Toggle status between available and unavailable
    if vehicle.status == 'available':
        vehicle.status = 'unavailable'
    elif vehicle.status == 'unavailable':
        vehicle.status = 'available'
    else:
        # If status is something else (e.g., 'maintenance'), set to available
        vehicle.status = 'available'
    
    try:
        db.session.commit()
        return jsonify({
            'message': f'Vehicle status updated to {vehicle.status}',
            'vehicle_id': vehicle.id,
            'vehicle_type': vehicle_type,
            'new_status': vehicle.status
        })
    except Exception as e:
        db.session.rollback()
        app.logger.error(f'Error updating vehicle status: {str(e)}')
        return jsonify({'error': 'Failed to update vehicle status'}), 500


if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5001)

