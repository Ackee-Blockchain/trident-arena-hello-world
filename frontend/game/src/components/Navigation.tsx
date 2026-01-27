import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Home, Gamepad2 } from 'lucide-react';
import { Container, List, ListItem, Nav } from './shared/ReactComponents';
import './Navigation.css';

const Navigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <Nav className="navigation">
      <Container className="nav-container">
        <Container className="nav-brand">
          <Link to="/" className="brand-link">
            <span className="brand-icon">🎯</span>
            <span className="brand-text">Coin Flip</span>
          </Link>
        </Container>

        <List className="nav-links">
          <ListItem>
            <Link 
              to="/" 
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
            >
              <Home size={20} />
              <span>Home</span>
            </Link>
          </ListItem>
          
          <ListItem>
            <Link 
              to="/game" 
              className={`nav-link ${isActive('/game') ? 'active' : ''}`}
            >
              <Gamepad2 size={20} />
              <span>Game</span>
            </Link>
          </ListItem>
        </List>


        <Container className="nav-wallet">
          <WalletMultiButton />
        </Container>
      </Container>
    </Nav>
  );
};

export default Navigation;
