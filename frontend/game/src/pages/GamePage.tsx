import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Paragraph } from '../components/shared/ReactComponents';
import CoinFlipGame from '../components/CoinFlipGame';
import './GamePage.css';

const GamePage: React.FC = () => {
  return (
    <Container className="game-page">
      <Container className="game-container">
        <CoinFlipGame />
      </Container>
      
      <Container className="game-footer">
        <Paragraph>Mint some test USDC-DEV coins and start playing... <Link to="https://spl-token-faucet.com/?token-name=USDC-Dev" className="link" target="_blank" rel="noopener noreferrer">Mint Tokens</Link></Paragraph>
      </Container>
    </Container>
  );
};

export default GamePage;
