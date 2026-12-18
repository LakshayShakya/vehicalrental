import React from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: '🚗',
      title: 'Wide Selection',
      description: 'Choose from our extensive fleet of cars and bikes'
    },
    {
      icon: '💰',
      title: 'Best Prices',
      description: 'Competitive rates starting from ₹500/day'
    },
    {
      icon: '🔒',
      title: 'Secure Booking',
      description: 'Safe and secure payment processing'
    },
    {
      icon: '⭐',
      title: 'Top Rated',
      description: 'Highly rated service with thousands of satisfied customers'
    }
  ];

  const vehicleShowcase = [
    {
      name: 'Luxury Cars',
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&h=400&fit=crop',
      price: 'From ₹3,500/day'
    },
    {
      name: 'Sports Cars',
      image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&h=400&fit=crop',
      price: 'From ₹5,000/day'
    },
    {
      name: 'Premium Bikes',
      image: 'https://images.unsplash.com/photo-1558981852-426c6c22a060?w=600&h=400&fit=crop',
      price: 'From ₹1,500/day'
    },
    {
      name: 'Cruiser Bikes',
      image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=600&h=400&fit=crop',
      price: 'From ₹2,000/day'
    }
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="gradient-text">Premium</span> Vehicle Rental
          </h1>
          <p className="hero-subtitle">
            Experience luxury and comfort with our wide range of cars and bikes
          </p>
          <div className="hero-buttons">
            <button className="btn-primary" onClick={() => navigate('/login')}>
              Get Started
            </button>
            <button className="btn-secondary" onClick={() => navigate('/register')}>
              Sign Up Free
            </button>
          </div>
        </div>
        <div className="hero-image">
          <img 
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200&h=600&fit=crop" 
            alt="Premium vehicles"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose Us</h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vehicle Showcase */}
      <section className="showcase-section">
        <div className="container">
          <h2 className="section-title">Our Fleet</h2>
          <p className="section-subtitle">Explore our premium collection</p>
          <div className="showcase-grid">
            {vehicleShowcase.map((vehicle, index) => (
              <div key={index} className="showcase-card">
                <div className="showcase-image">
                  <img src={vehicle.image} alt={vehicle.name} />
                  <div className="showcase-overlay">
                    <button className="view-btn" onClick={() => navigate('/login')}>
                      View Details
                    </button>
                  </div>
                </div>
                <div className="showcase-info">
                  <h3>{vehicle.name}</h3>
                  <p className="showcase-price">{vehicle.price}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Hit the Road?</h2>
          <p>Join thousands of satisfied customers and book your ride today</p>
          <button className="btn-cta" onClick={() => navigate('/login')}>
            Start Your Journey
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h3>Vehicle Rental System</h3>
              <p>Your trusted partner for premium vehicle rentals</p>
            </div>
            <div className="footer-section">
              <h4>Quick Links</h4>
              <a href="/login">Login</a>
              <a href="/register">Register</a>
            </div>
            <div className="footer-section">
              <h4>Demo Access</h4>
              <p>Admin: admin / admin123</p>
              <p>Customer: john_doe / password123</p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 Vehicle Rental System. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
