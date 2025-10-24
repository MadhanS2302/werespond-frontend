import React from 'react';
import './Home.css';
import heroImage from '../assets/hero-image.png';
import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="home-container">
      <div className="hero-text">
        <h1>🆘 Welcome to <span className="highlight">WeRespond</span></h1>
        <p>
          A real-time emergency network empowering everyday heroes to take action.
          Whether it’s <strong>accidents, fire, pregnancy, abuse, or medical help</strong> — we're here to connect people in need with those nearby.
        </p>

        <div className="home-buttons">
          <Link to="/report" className="hero-button">🚨 Report Emergency</Link>
          <Link to="/products" className="hero-button secondary">
            🔍 Search Emergency Products
          </Link>
        </div>
      </div>

      <div className="hero-img">
        <img src={heroImage} alt="WeRespond emergency illustration" loading="eager" />
      </div>
    </div>
  );
}
