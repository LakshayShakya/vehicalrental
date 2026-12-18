import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';
import './VehicleDetails.css';

const VehicleDetails = ({ user, onLogout }) => {
  const { id, type } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rentalData, setRentalData] = useState({
    start_date: '',
    end_date: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchVehicle();
  }, [id, type]);

  const fetchVehicle = async () => {
    try {
      // Try to fetch from both car and bike if type not provided
      if (type) {
        const response = await axios.get(`http://localhost:5001/api/vehicles/${type}/${id}`);
        setVehicle(response.data);
      } else {
        // Try car first, then bike
        try {
          const response = await axios.get(`http://localhost:5001/api/vehicles/car/${id}`);
          setVehicle(response.data);
        } catch {
          const response = await axios.get(`http://localhost:5001/api/vehicles/bike/${id}`);
          setVehicle(response.data);
        }
      }
    } catch (error) {
      console.error('Error fetching vehicle:', error);
      setError('Failed to load vehicle details');
    } finally {
      setLoading(false);
    }
  };

  const handleRental = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!rentalData.start_date || !rentalData.end_date) {
      setError('Please select both start and end dates');
      return;
    }

    const start = new Date(rentalData.start_date);
    const end = new Date(rentalData.end_date);

    if (end <= start) {
      setError('End date must be after start date');
      return;
    }

    try {
      const vehicleType = vehicle?.vehicle_type || type || 'car';
      const response = await axios.post(
        'http://localhost:5001/api/rentals',
        {
          vehicle_id: parseInt(id),
          vehicle_type: vehicleType,
          start_date: rentalData.start_date,
          end_date: rentalData.end_date
        },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }
      );

      setSuccess(`Rental created! Total price: ₹${response.data.rental.total_price.toFixed(2)}`);
      setTimeout(() => {
        navigate('/customer');
      }, 2000);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to create rental');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!vehicle) {
    return <div className="error-message">Vehicle not found</div>;
  }

  const days = rentalData.start_date && rentalData.end_date
    ? Math.max(0, Math.floor((new Date(rentalData.end_date) - new Date(rentalData.start_date)) / (1000 * 60 * 60 * 24)) + 1)
    : 0;
  const estimatedPrice = days * vehicle.price_per_day;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Vehicle Rental System</h1>
          <div className="header-actions">
            <button onClick={() => navigate(-1)} className="back-button">← Back</button>
            {user && <button onClick={onLogout} className="logout-button">Logout</button>}
          </div>
        </div>
      </header>

      <div className="vehicle-details-container">
        <div className="vehicle-details-main">
          <div className="vehicle-details-image">
            <img 
              src={vehicle.image_url || `https://via.placeholder.com/600x400?text=${vehicle.make}+${vehicle.model}`}
              alt={`${vehicle.make} ${vehicle.model}`}
              onError={(e) => {
                e.target.src = `https://via.placeholder.com/600x400?text=${vehicle.make}+${vehicle.model}`;
              }}
            />
          </div>
          <div className="vehicle-details-info">
            <div className="vehicle-type-badge-large">{vehicle.vehicle_type.toUpperCase()}</div>
            <h2>{vehicle.make} {vehicle.model}</h2>
            <div className="vehicle-specs">
              <div className="spec-item">
                <strong>Year:</strong> {vehicle.year}
              </div>
              <div className="spec-item">
                <strong>Color:</strong> {vehicle.color}
              </div>
              <div className="spec-item">
                <strong>Price per day:</strong> ₹{vehicle.price_per_day.toFixed(0)}
              </div>
              <div className="spec-item">
                <strong>Status:</strong> <span className={`status-badge status-${vehicle.status}`}>{vehicle.status}</span>
              </div>
            </div>
            <div className="vehicle-description-full">
              <h3>Description</h3>
              <p>{vehicle.description || 'No description available.'}</p>
            </div>
          </div>
        </div>

        {vehicle.status === 'available' && user?.role === 'customer' && (
          <div className="rental-form-container">
            <h3>Book This Vehicle</h3>
            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            <form onSubmit={handleRental} className="rental-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={rentalData.start_date}
                    onChange={(e) => setRentalData({ ...rentalData, start_date: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={rentalData.end_date}
                    onChange={(e) => setRentalData({ ...rentalData, end_date: e.target.value })}
                    min={rentalData.start_date || new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>
              </div>
              {days > 0 && (
                <div className="price-calculation">
                  <p><strong>Rental Period:</strong> {days} day(s)</p>
                  <p><strong>Estimated Total:</strong> ₹{estimatedPrice.toFixed(2)}</p>
                </div>
              )}
              <button type="submit" className="rent-button">Book Now</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleDetails;

