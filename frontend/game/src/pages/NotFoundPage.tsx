import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Gamepad2, ArrowLeft } from 'lucide-react';
import './NotFoundPage.css';

const NotFoundPage: React.FC = () => {
  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <div className="error-code">404</div>
        <h1>Page Not Found</h1>
        <p>Oops! The page you're looking for doesn't exist.</p>
        
        <div className="suggestions">
          <h2>You might want to visit:</h2>
          <div className="suggestion-links">
            <Link to="/" className="suggestion-link">
              <Home size={20} />
              <span>Home</span>
            </Link>
            <Link to="/game" className="suggestion-link">
              <Gamepad2 size={20} />
              <span>Play Game</span>
            </Link>
          </div>
        </div>
        
        <div className="actions">
          <Link to="/" className="btn btn-primary">
            <ArrowLeft size={20} />
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
