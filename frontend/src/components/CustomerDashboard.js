import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const CustomerDashboard = ({ user, onLogout }) => {
  const [vehicles, setVehicles] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [selectedType, setSelectedType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedRental, setSelectedRental] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchVehicles();
    fetchRentals();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/vehicles', {
        params: { status: 'available' }
      });
      setVehicles(response.data);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRentals = async () => {
    try {
      const response = await axios.get('http://localhost:5001/api/rentals', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setRentals(response.data);
    } catch (error) {
      console.error('Error fetching rentals:', error);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5001/api/reviews', {
        rental_id: selectedRental.id,
        vehicle_id: selectedRental.vehicle_id,
        vehicle_type: selectedRental.vehicle_type,
        rating: reviewData.rating,
        comment: reviewData.comment
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Review submitted successfully!');
      setShowReviewModal(false);
      setReviewData({ rating: 5, comment: '' });
      setSelectedRental(null);
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
  };

  const openReviewModal = (rental) => {
    setSelectedRental(rental);
    setShowReviewModal(true);
  };

  const filteredVehicles = selectedType === 'all' 
    ? vehicles 
    : vehicles.filter(v => v.vehicle_type === selectedType);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Vehicle Rental System</h1>
          <div className="dashboard-header">
            <h1>Welcome, {user.username}!</h1>
            <div className="dashboard-actions">
              <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginRight: '10px' }}>
                Back to Home
              </button>
              <button onClick={onLogout} className="btn btn-logout">Logout</button>
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="dashboard-sidebar">
          <h2>My Rentals</h2>
          <div className="rentals-list">
            {rentals.length === 0 ? (
              <p className="no-data">No rentals yet</p>
            ) : (
              rentals.map(rental => (
                <div key={rental.id} className="rental-card">
                  <h3>{rental.vehicle_info}</h3>
                  <p><strong>Period:</strong> {new Date(rental.start_date).toLocaleDateString()} - {new Date(rental.end_date).toLocaleDateString()}</p>
                  <p><strong>Total:</strong> ₹{rental.total_price.toFixed(2)}</p>
                  <p><strong>Payment:</strong> <span className={`status-badge status-${rental.payment_status || 'pending'}`}>{rental.payment_status || 'pending'}</span></p>
                  <p><strong>Status:</strong> <span className={`status-badge status-${rental.status}`}>{rental.status}</span></p>
                  {rental.status === 'completed' && (
                    <button className="review-btn" onClick={() => openReviewModal(rental)}>
                      Leave Review
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="dashboard-main">
          <div className="filter-bar">
            <button 
              className={selectedType === 'all' ? 'filter-active' : 'filter-button'}
              onClick={() => setSelectedType('all')}
            >
              All Vehicles
            </button>
            <button 
              className={selectedType === 'car' ? 'filter-active' : 'filter-button'}
              onClick={() => setSelectedType('car')}
            >
              Cars
            </button>
            <button 
              className={selectedType === 'bike' ? 'filter-active' : 'filter-button'}
              onClick={() => setSelectedType('bike')}
            >
              Bikes
            </button>
          </div>

          <div className="vehicles-grid">
            {filteredVehicles.length === 0 ? (
              <p className="no-data">No vehicles available</p>
            ) : (
              filteredVehicles.map(vehicle => (
                <div key={vehicle.id} className="vehicle-card" onClick={() => navigate(`/vehicle/${vehicle.vehicle_type}/${vehicle.id}`)}>
                  <div className="vehicle-image">
                    <div className="vehicle-type-badge">{vehicle.vehicle_type.toUpperCase()}</div>
                    <img 
                      src={vehicle.image_url || `https://via.placeholder.com/300x200?text=${vehicle.make}+${vehicle.model}`} 
                      alt={`${vehicle.make} ${vehicle.model}`}
                      onError={(e) => {
                        e.target.src = `https://via.placeholder.com/300x200?text=${vehicle.make}+${vehicle.model}`;
                      }}
                    />
                  </div>
                  <div className="vehicle-info">
                    <h3>{vehicle.make} {vehicle.model}</h3>
                    <p className="vehicle-year">{vehicle.year} • {vehicle.color}</p>
                    <p className="vehicle-description">{vehicle.description}</p>
                    <div className="vehicle-footer">
                      <span className="price">₹{vehicle.price_per_day.toFixed(0)}/day</span>
                      <span className={`status-badge status-${vehicle.status}`}>{vehicle.status}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Leave a Review</h2>
              <button className="close-btn" onClick={() => setShowReviewModal(false)}>×</button>
            </div>
            <form onSubmit={handleReviewSubmit} className="review-form">
              <div className="form-group">
                <label>Vehicle: {selectedRental?.vehicle_info}</label>
              </div>
              <div className="form-group">
                <label>Rating:</label>
                <div className="star-rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`star ${reviewData.rating >= star ? 'active' : ''}`}
                      onClick={() => setReviewData({ ...reviewData, rating: star })}
                    >
                      ⭐
                    </span>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label>Comment:</label>
                <textarea
                  value={reviewData.comment}
                  onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                  placeholder="Share your experience..."
                  rows="4"
                  required
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="cancel-btn" onClick={() => setShowReviewModal(false)}>Cancel</button>
                <button type="submit" className="submit-btn">Submit Review</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;

