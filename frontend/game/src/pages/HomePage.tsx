import React from 'react';
import { Link } from 'react-router-dom';
import { Coins, Trophy, Shield, ArrowRight } from 'lucide-react';
import { Container, Heading, Paragraph } from '../components/shared/ReactComponents';
import './HomePage.css';

const HomePage: React.FC = () => {
  return (
    <Container className="home-page">
      <Container className="hero-section">
        <Container className="hero-content">
          <Heading level={1}>🎯 Solana Coin Flip Game</Heading>
          <Paragraph className="hero-subtitle">
            Experience the Solana blockchain-powered coin flip game
            <br />
            Mint some test USDC-DEV coins and start playing... 
            <br/>
            <Link to="https://spl-token-faucet.com/?token-name=USDC-Dev" className="link" target="_blank" rel="noopener noreferrer">Mint Tokens</Link>

          </Paragraph>
          <Container className="hero-actions">
            <Link to="/game" className="cta-button">
              <span>Start Playing</span>
              <ArrowRight size={20} />
            </Link>
          </Container>
        </Container>
      </Container>

      <Container className="features-section">
        <Heading level={2}>Why Choose Our Game?</Heading>
        <Container className="features-grid">
          <Container className="feature-card">
            <Container className="feature-icon">
              <Coins size={32} />
            </Container>
            <Heading level={3}>Instant Payouts</Heading>
            <Paragraph>Get your winnings immediately on the Solana blockchain</Paragraph>
          </Container>

          <Container className="feature-card">
            <Container className="feature-icon">
              <Trophy size={32} />
            </Container>
            <Heading level={3}>Fair & Transparent</Heading>
            <Paragraph>Every flip is verifiable on the blockchain</Paragraph>
          </Container>

          <Container className="feature-card">
            <Container className="feature-icon">
              <Shield size={32} />
            </Container>
            <Heading level={3}>Secure</Heading>
            <Paragraph>Built with Anchor framework for maximum security</Paragraph>
          </Container>
        </Container>
      </Container>

      <Container className="how-to-play">
        <Heading level={2}>How to Play</Heading>
        <Container className="steps">
          <Container className="step">
            <Container className="step-number">1</Container>
            <Container className="step-content">
              <Heading level={3}>Connect Wallet</Heading>
              <Paragraph>Connect your Solana wallet (Phantom, Solflare, etc.)</Paragraph>
            </Container>
          </Container>

          <Container className="step">
            <Container className="step-number">2</Container>
            <Container className="step-content">
              <Heading level={3}>Place Your Bet</Heading>
              <Paragraph>Choose Heads or Tails and set your bet amount</Paragraph>
            </Container>
          </Container>

          <Container className="step">
            <Container className="step-number">3</Container>
            <Container className="step-content">
              <Heading level={3}>Flip the Coin</Heading>
              <Paragraph>Watch the magic happen on the blockchain</Paragraph>
            </Container>
          </Container>

          <Container className="step">
            <Container className="step-number">4</Container>
            <Container className="step-content">
              <Heading level={3}>Collect Winnings</Heading>
              <Paragraph>If you win, collect your SOL rewards instantly</Paragraph>
            </Container>
          </Container>
        </Container>
      </Container>

      <Container className="cta-section">
        <Heading level={2}>Ready to Start?</Heading>
        <Paragraph>Join thousands of players already enjoying the game!</Paragraph>
        <Link to="/game" className="cta-button large">
          <span>Play Now</span>
          <ArrowRight size={24} />
        </Link>
      </Container>
    </Container>
  );
};

export default HomePage;
