import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [tablesData, setTablesData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('rentals'); // rentals, vehicles, reviews
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    fetchTablesData();
  }, []);

  const fetchTablesData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5001/api/admin/tables', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTablesData(response.data);
    } catch (error) {
      console.error('Error fetching tables data:', error);
      alert('Failed to fetch database data');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaymentReceived = async (rentalId) => {
    try {
      await axios.post(`http://localhost:5001/api/admin/payment/${rentalId}/mark-received`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert('Payment marked as received!');
      fetchTablesData();
    } catch (error) {
      console.error('Error marking payment:', error);
      alert('Failed to mark payment as received');
    }
  };

  const handleToggleVehicleStatus = async (vehicleType, vehicleId) => {
    try {
      const response = await axios.post(`http://localhost:5001/api/admin/vehicle/${vehicleType}/${vehicleId}/toggle-status`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      alert(`Vehicle status updated to: ${response.data.new_status}`);
      fetchTablesData();
    } catch (error) {
      console.error('Error toggling vehicle status:', error);
      alert('Failed to update vehicle status');
    }
  };

  const renderSimpleTable = (tableName, data) => {
    if (!data || data.length === 0) {
      return (
        <div className="table-container">
          <h3 className="table-title">{tableName.toUpperCase()}</h3>
          <p className="no-data">No data in {tableName} table</p>
        </div>
      );
    }

    const columns = Object.keys(data[0]);

    return (
      <div className="table-container">
        <h3 className="table-title">{tableName.toUpperCase()}</h3>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map(col => (
                  <th key={col}>{col.replace(/_/g, ' ').toUpperCase()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={idx}>
                  {columns.map(col => (
                    <td key={col}>
                      {col.includes('price') || col.includes('amount') ? 
                        `₹${parseFloat(row[col]).toFixed(2)}` :
                        col === 'payment_status' || col === 'status' ? 
                        <span className={`status-badge status-${row[col]}`}>{row[col]}</span> :
                        col.includes('image_url') ? 
                        <img src={row[col]} alt="preview" style={{width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px'}} /> :
                        typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="table-count">Total: {data.length} records</p>
      </div>
    );
  };

  const stats = {
    users: tablesData?.users?.length || 0,
    vehicles: (tablesData?.cars?.length || 0) + (tablesData?.bikes?.length || 0),
    rentals: tablesData?.rentals?.length || 0,
    reviews: tablesData?.reviews?.length || 0,
    activeRentals: tablesData?.rentals?.filter(r => r.status === 'active')?.length || 0,
    // payments returned by backend have `status`, not `payment_status`
    pendingPayments: tablesData?.payments?.filter(p => p.status !== 'completed')?.length || 0
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar Navigation */}
      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">🚗</span>
            {!sidebarCollapsed && <span className="logo-text">Admin Panel</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>
        
        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span className="nav-icon">📊</span>
            {!sidebarCollapsed && <span className="nav-text">Overview</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'database' ? 'active' : ''}`}
            onClick={() => setActiveTab('database')}
          >
            <span className="nav-icon">🗄️</span>
            {!sidebarCollapsed && <span className="nav-text">Database</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user.username?.[0]?.toUpperCase() || 'A'}</div>
            {!sidebarCollapsed && (
              <div className="user-details">
                <div className="user-name">{user.username}</div>
                <div className="user-role">Administrator</div>
              </div>
            )}
          </div>
          <button onClick={onLogout} className="logout-btn">
            <span className="logout-icon">🚪</span>
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        {/* Top Header */}
        <div className="admin-header">
          <h1>Admin Dashboard</h1>
          <div className="admin-actions">
            <button onClick={() => navigate('/')} className="btn btn-secondary" style={{ marginRight: '10px' }}>
              Back to Home
            </button>
            <button onClick={onLogout} className="btn btn-logout">Logout</button>
          </div>
        </div>
        <header className="admin-header">
          <div className="header-left">
            <h1 className="page-title">
              {activeTab === 'overview' ? 'Dashboard Overview' : 'Database Viewer'}
            </h1>
            <p className="page-subtitle">
              {activeTab === 'overview' 
                ? 'Manage rentals, vehicles, and customer reviews'
                : 'View and analyze all database records'}
            </p>
          </div>
          <div className="header-right">
            <div className="quick-stats">
              <div className="quick-stat">
                <span className="quick-stat-label">Active Rentals</span>
                <span className="quick-stat-value">{stats.activeRentals}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="admin-content">
          {activeTab === 'overview' && (
            <>
              {/* Statistics Cards */}
              <div className="stats-grid">
                <div className="stat-card stat-card-primary">
                  <div className="stat-icon">👥</div>
                  <div className="stat-info">
                    <h3 className="stat-label">Total Users</h3>
                    <p className="stat-number">{stats.users}</p>
                    <span className="stat-change">+12% from last month</span>
                  </div>
                </div>
                <div className="stat-card stat-card-success">
                  <div className="stat-icon">🚙</div>
                  <div className="stat-info">
                    <h3 className="stat-label">Total Vehicles</h3>
                    <p className="stat-number">{stats.vehicles}</p>
                    <span className="stat-change">
                      {(tablesData?.cars?.filter(c => c.status === 'available')?.length || 0) + 
                       (tablesData?.bikes?.filter(b => b.status === 'available')?.length || 0)} available
                    </span>
                  </div>
                </div>
                <div className="stat-card stat-card-info">
                  <div className="stat-icon">📋</div>
                  <div className="stat-info">
                    <h3 className="stat-label">Total Rentals</h3>
                    <p className="stat-number">{stats.rentals}</p>
                    <span className="stat-change">{stats.activeRentals} active</span>
                  </div>
                </div>
                <div className="stat-card stat-card-warning">
                  <div className="stat-icon">⭐</div>
                  <div className="stat-info">
                    <h3 className="stat-label">Total Reviews</h3>
                    <p className="stat-number">{stats.reviews}</p>
                    <span className="stat-change">{stats.pendingPayments} pending payments</span>
                  </div>
                </div>
              </div>

              {/* Section Navigation */}
              <div className="section-nav">
                <button 
                  className={`section-nav-item ${activeSection === 'rentals' ? 'active' : ''}`}
                  onClick={() => setActiveSection('rentals')}
                >
                  <span className="section-nav-icon">📋</span>
                  <span className="section-nav-text">Rental Management</span>
                  {activeSection === 'rentals' && <span className="nav-indicator"></span>}
                </button>
                <button 
                  className={`section-nav-item ${activeSection === 'vehicles' ? 'active' : ''}`}
                  onClick={() => setActiveSection('vehicles')}
                >
                  <span className="section-nav-icon">🚗</span>
                  <span className="section-nav-text">Vehicle Management</span>
                  {activeSection === 'vehicles' && <span className="nav-indicator"></span>}
                </button>
                <button 
                  className={`section-nav-item ${activeSection === 'reviews' ? 'active' : ''}`}
                  onClick={() => setActiveSection('reviews')}
                >
                  <span className="section-nav-icon">⭐</span>
                  <span className="section-nav-text">Customer Reviews</span>
                  {activeSection === 'reviews' && <span className="nav-indicator"></span>}
                </button>
              </div>

              {/* Rental Management */}
              {activeSection === 'rentals' && (
                <div className="management-section">
                  <div className="section-header">
                    <h2 className="section-title">Rental & Payment Management</h2>
                    <p className="section-description">Manage customer rentals and track payment status</p>
                  </div>
                  {loading ? (
                    <div className="loading-container">
                      <div className="spinner"></div>
                      <p>Loading rentals...</p>
                    </div>
                  ) : tablesData?.rentals && tablesData.rentals.length > 0 ? (
                    <div className="management-grid">
                      {tablesData.rentals.map((rental) => (
                        <div key={rental.id} className="management-card rental-card">
                          <div className="card-header">
                            <div className="card-header-content">
                              <h3 className="card-title">{rental.vehicle_info}</h3>
                              <span className={`status-badge status-${rental.status}`}>
                                {rental.status}
                              </span>
                            </div>
                          </div>
                          <div className="card-body">
                            <div className="info-row">
                              <span className="info-label">👤 Customer</span>
                              <span className="info-value">{rental.username}</span>
                            </div>
                            <div className="info-row">
                              <span className="info-label">📅 Period</span>
                              <span className="info-value">
                                {new Date(rental.start_date).toLocaleDateString()} - {new Date(rental.end_date).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="info-row">
                              <span className="info-label">💰 Total Amount</span>
                              <span className="info-value amount">₹{rental.total_price.toFixed(2)}</span>
                            </div>
                            <div className="info-row">
                              <span className="info-label">💳 Payment Status</span>
                              <span className={`status-badge status-${rental.payment_status}`}>
                                {rental.payment_status}
                              </span>
                            </div>
                          </div>
                          <div className="card-footer">
                            {rental.payment_status !== 'completed' && (
                              <button 
                                className="action-btn success-btn"
                                onClick={() => handleMarkPaymentReceived(rental.id)}
                              >
                                <span>✓</span> Mark Payment Received
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">📋</div>
                      <p className="empty-text">No rentals found</p>
                    </div>
                  )}
                </div>
              )}

              {/* Vehicle Management */}
              {activeSection === 'vehicles' && (
                <div className="management-section">
                  <div className="section-header">
                    <h2 className="section-title">Vehicle Availability Management</h2>
                    <p className="section-description">Manage vehicle inventory and availability status</p>
                  </div>
                  {loading ? (
                    <div className="loading-container">
                      <div className="spinner"></div>
                      <p>Loading vehicles...</p>
                    </div>
                  ) : (tablesData?.cars && tablesData.cars.length > 0) || (tablesData?.bikes && tablesData.bikes.length > 0) ? (
                    <div className="vehicle-type-sections">
                      {/* Cars */}
                      {tablesData?.cars && tablesData.cars.length > 0 && (
                        <div className="vehicle-section">
                          <div className="vehicle-section-header">
                            <h3 className="vehicle-section-title">
                              <span className="section-icon">🚗</span>
                              Cars ({tablesData.cars.length})
                            </h3>
                          </div>
                          <div className="management-grid">
                            {tablesData.cars.map((vehicle) => (
                              <div key={vehicle.id} className="management-card vehicle-card">
                                <div className="vehicle-image-wrapper">
                                  <img src={vehicle.image_url} alt={vehicle.make} className="vehicle-card-img" />
                                  <span className={`vehicle-status-overlay status-${vehicle.status}`}>
                                    {vehicle.status}
                                  </span>
                                </div>
                                <div className="card-body">
                                  <h3 className="card-title">{vehicle.make} {vehicle.model}</h3>
                                  <div className="info-row">
                                    <span className="info-label">📅 Year</span>
                                    <span className="info-value">{vehicle.year}</span>
                                  </div>
                                  <div className="info-row">
                                    <span className="info-label">🎨 Color</span>
                                    <span className="info-value">{vehicle.color}</span>
                                  </div>
                                  <div className="info-row">
                                    <span className="info-label">💰 Price/Day</span>
                                    <span className="info-value amount">₹{vehicle.price_per_day}</span>
                                  </div>
                                </div>
                                <div className="card-footer">
                                  <button 
                                    className={`action-btn ${vehicle.status === 'available' ? 'danger-btn' : 'success-btn'}`}
                                    onClick={() => handleToggleVehicleStatus('car', vehicle.id)}
                                    disabled={vehicle.status === 'rented'}
                                  >
                                    {vehicle.status === 'available' ? '⛔ Mark Unavailable' : '✓ Mark Available'}
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Bikes */}
                      {tablesData?.bikes && tablesData.bikes.length > 0 && (
                        <div className="vehicle-section">
                          <div className="vehicle-section-header">
                            <h3 className="vehicle-section-title">
                              <span className="section-icon">🏍️</span>
                              Bikes ({tablesData.bikes.length})
                            </h3>
                          </div>
                          <div className="management-grid">
                            {tablesData.bikes.map((vehicle) => (
                              <div key={vehicle.id} className="management-card vehicle-card">
                                <div className="vehicle-image-wrapper">
                                  <img src={vehicle.image_url} alt={vehicle.make} className="vehicle-card-img" />
                                  <span className={`vehicle-status-overlay status-${vehicle.status}`}>
                                    {vehicle.status}
                                  </span>
                                </div>
                                <div className="card-body">
                                  <h3 className="card-title">{vehicle.make} {vehicle.model}</h3>
                                  <div className="info-row">
                                    <span className="info-label">📅 Year</span>
                                    <span className="info-value">{vehicle.year}</span>
                                  </div>
                                  <div className="info-row">
                                    <span className="info-label">🎨 Color</span>
                                    <span className="info-value">{vehicle.color}</span>
                                  </div>
                                  <div className="info-row">
                                    <span className="info-label">💰 Price/Day</span>
                                    <span className="info-value amount">₹{vehicle.price_per_day}</span>
                                  </div>
                                </div>
                                <div className="card-footer">
                                  <button 
                                    className={`action-btn ${vehicle.status === 'available' ? 'danger-btn' : 'success-btn'}`}
                                    onClick={() => handleToggleVehicleStatus('bike', vehicle.id)}
                                    disabled={vehicle.status === 'rented'}
                                  >
                                    {vehicle.status === 'available' ? '⛔ Mark Unavailable' : '✓ Mark Available'}
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">🚗</div>
                      <p className="empty-text">No vehicles found</p>
                    </div>
                  )}
                </div>
              )}

              {/* Reviews */}
              {activeSection === 'reviews' && (
                <div className="management-section">
                  <div className="section-header">
                    <h2 className="section-title">Customer Reviews</h2>
                    <p className="section-description">View and analyze customer feedback</p>
                  </div>
                  {loading ? (
                    <div className="loading-container">
                      <div className="spinner"></div>
                      <p>Loading reviews...</p>
                    </div>
                  ) : tablesData?.reviews && tablesData.reviews.length > 0 ? (
                    <div className="reviews-grid">
                      {tablesData.reviews.map((review) => (
                        <div key={review.id} className="review-card">
                          <div className="review-header">
                            <div className="review-user">
                              <div className="review-avatar">{review.username?.[0]?.toUpperCase() || 'U'}</div>
                              <div>
                                <h4 className="review-username">{review.username}</h4>
                                <p className="review-date">{new Date(review.review_date).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric' 
                                })}</p>
                              </div>
                            </div>
                            <div className="rating">
                              <span className="rating-stars">{'⭐'.repeat(review.rating)}</span>
                              <span className="rating-number">{review.rating}/5</span>
                            </div>
                          </div>
                          <div className="review-body">
                            <p className="review-comment">{review.comment}</p>
                          </div>
                          <div className="review-footer">
                            <span className="review-meta">Vehicle ID: {review.vehicle_id}</span>
                            <span className="review-meta">Rental ID: {review.rental_id}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">⭐</div>
                      <p className="empty-text">No reviews yet</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'database' && (
            <div className="database-viewer">
              <div className="section-header">
                <h2 className="section-title">Database Viewer</h2>
                <p className="section-description">Browse all database tables and records</p>
              </div>
              {loading ? (
                <div className="loading-container">
                  <div className="spinner"></div>
                  <p>Loading database...</p>
                </div>
              ) : tablesData ? (
                <div className="tables-container">
                  {renderSimpleTable('users', tablesData.users)}
                  {renderSimpleTable('cars', tablesData.cars)}
                  {renderSimpleTable('bikes', tablesData.bikes)}
                  {renderSimpleTable('rentals', tablesData.rentals)}
                  {renderSimpleTable('payments', tablesData.payments)}
                  {renderSimpleTable('reviews', tablesData.reviews)}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🗄️</div>
                  <p className="empty-text">No data available</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

