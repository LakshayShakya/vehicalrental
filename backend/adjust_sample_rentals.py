from datetime import datetime, timedelta, date
from app import app, db, User, Rental, Car, Bike, Payment

# Helper functions

def get_vehicle(rental: Rental):
    if rental.vehicle_type == 'car':
        return Car.query.get(rental.vehicle_id)
    return Bike.query.get(rental.vehicle_id)


def ensure_completed_payment(rental: Rental, method: str = 'online'):
    payment = Payment.query.filter_by(rental_id=rental.id).first()
    if not payment:
        payment = Payment(
            rental_id=rental.id,
            amount=rental.total_price,
            payment_method=method,
            status='completed',
            payment_date=datetime.utcnow()
        )
        db.session.add(payment)
    else:
        payment.status = 'completed'
        payment.payment_method = method
        payment.payment_date = datetime.utcnow()


def remove_payments(rental: Rental):
    Payment.query.filter_by(rental_id=rental.id).delete()


def pick_user():
    # Prefer a customer user
    user = User.query.filter_by(role='customer').first()
    if not user:
        user = User.query.first()
    return user


def pick_vehicle(vehicle_type='car'):
    # Prefer an available vehicle, fallback to any
    if vehicle_type == 'car':
        v = Car.query.filter_by(status='available').first() or Car.query.first()
        return 'car', v.id if v else None
    else:
        v = Bike.query.filter_by(status='available').first() or Bike.query.first()
        return 'bike', v.id if v else None


def create_rental_if_needed():
    user = pick_user()
    if not user:
        return None
    vtype, vid = pick_vehicle('car')
    if not vid:
        vtype, vid = pick_vehicle('bike')
    if not vid:
        return None
    today = date.today()
    r = Rental(
        user_id=user.id,
        vehicle_type=vtype,
        vehicle_id=vid,
        start_date=today,
        end_date=today + timedelta(days=2),
        total_price=1000.0,
        status='pending'
    )
    # reserve vehicle as per app logic when rental is created
    v = get_vehicle(r)
    if v:
        v.status = 'rented'
    db.session.add(r)
    db.session.commit()
    return r


def main():
    with app.app_context():
        rentals = Rental.query.order_by(Rental.id.asc()).all()
        # Ensure we have at least 4 rentals to manipulate
        while len(rentals) < 4:
            rnew = create_rental_if_needed()
            if not rnew:
                break
            rentals = Rental.query.order_by(Rental.id.asc()).all()

        if not rentals:
            print('No rentals available to adjust.')
            return

        today = date.today()
        changes = []

        # Map indices to desired scenarios if available
        # 0 -> pending (future)
        if len(rentals) >= 1:
            r = rentals[0]
            r.start_date = today + timedelta(days=2)
            r.end_date = today + timedelta(days=4)
            r.status = 'pending'
            remove_payments(r)
            v = get_vehicle(r)
            if v:
                # keep rented only if matching original app behavior for pending right after creation
                v.status = 'rented'
            changes.append(('pending', r.id))

        # 1 -> active (includes today)
        if len(rentals) >= 2:
            r = rentals[1]
            r.start_date = today - timedelta(days=1)
            r.end_date = today + timedelta(days=1)
            r.status = 'active'
            ensure_completed_payment(r, method='online')
            v = get_vehicle(r)
            if v:
                v.status = 'rented'
            changes.append(('active', r.id))

        # 2 -> completed (past)
        if len(rentals) >= 3:
            r = rentals[2]
            r.start_date = today - timedelta(days=5)
            r.end_date = today - timedelta(days=2)
            r.status = 'completed'
            ensure_completed_payment(r, method='online')
            v = get_vehicle(r)
            if v:
                v.status = 'available'
            changes.append(('completed', r.id))

        # 3 -> cancelled (future window but cancelled)
        if len(rentals) >= 4:
            r = rentals[3]
            r.start_date = today + timedelta(days=1)
            r.end_date = today + timedelta(days=3)
            r.status = 'cancelled'
            remove_payments(r)
            v = get_vehicle(r)
            if v:
                v.status = 'available'
            changes.append(('cancelled', r.id))

        db.session.commit()
        print('Adjusted rentals:', changes)

if __name__ == '__main__':
    main()
