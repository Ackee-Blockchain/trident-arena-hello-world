import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Github, Twitter, Globe } from 'lucide-react';
import './AboutPage.css';

const AboutPage: React.FC = () => {
  return (
    <div className="about-page">
      <div className="about-header">
        <Link to="/" className="back-link">
          <ArrowLeft size={20} />
          <span>Back to Home</span>
        </Link>
        <h1>ℹ️ About Coin Flip Game</h1>
      </div>

      <div className="about-content">
        <div className="about-section">
          <h2>🎯 What is Coin Flip Game?</h2>
          <p>
            Coin Flip Game is a decentralized application (dApp) built on the Solana blockchain 
            that allows users to play a simple yet engaging coin flipping game. Players can place 
            bets in SOL (Solana's native cryptocurrency) and test their luck by predicting whether 
            a coin will land on heads or tails.
          </p>
        </div>

        <div className="about-section">
          <h2>🔧 How It Works</h2>
          <div className="tech-stack">
            <div className="tech-item">
              <h3>Smart Contract</h3>
              <p>Built using the Anchor framework on Solana, ensuring secure and transparent gameplay.</p>
            </div>
            <div className="tech-item">
              <h3>Frontend</h3>
              <p>Modern React application with TypeScript for type safety and better development experience.</p>
            </div>
            <div className="tech-item">
              <h3>Wallet Integration</h3>
              <p>Seamless integration with popular Solana wallets like Phantom for easy transactions.</p>
            </div>
          </div>
        </div>

        <div className="about-section">
          <h2>🎮 Game Rules</h2>
          <ul className="rules-list">
            <li>Connect your Solana wallet to the application</li>
            <li>Initialize a new game session</li>
            <li>Choose between Heads or Tails</li>
            <li>Set your bet amount in SOL</li>
            <li>Flip the coin to determine the result</li>
            <li>Win: You get your bet amount back plus winnings</li>
            <li>Lose: Your bet amount goes to the house</li>
          </ul>
        </div>

        <div className="about-section">
          <h2>🔒 Security Features</h2>
          <div className="security-features">
            <div className="security-item">
              <h3>Blockchain Security</h3>
              <p>All transactions are recorded on the Solana blockchain, ensuring transparency and immutability.</p>
            </div>
            <div className="security-item">
              <h3>Smart Contract</h3>
              <p>Game logic is enforced by smart contracts, preventing manipulation and ensuring fair play.</p>
            </div>
            <div className="security-item">
              <h3>Wallet Security</h3>
              <p>Your private keys never leave your wallet, maintaining full control over your funds.</p>
            </div>
          </div>
        </div>

        <div className="about-section">
          <h2>🚀 Technology Stack</h2>
          <div className="tech-grid">
            <div className="tech-card">
              <h3>Blockchain</h3>
              <p>Solana</p>
            </div>
            <div className="tech-card">
              <h3>Smart Contracts</h3>
              <p>Anchor Framework</p>
            </div>
            <div className="tech-card">
              <h3>Frontend</h3>
              <p>React + TypeScript</p>
            </div>
            <div className="tech-card">
              <h3>Build Tool</h3>
              <p>Vite</p>
            </div>
            <div className="tech-card">
              <h3>Styling</h3>
              <p>CSS3 + Glassmorphism</p>
            </div>
            <div className="tech-card">
              <h3>Wallet</h3>
              <p>Solana Wallet Adapter</p>
            </div>
          </div>
        </div>

        <div className="about-section">
          <h2>📚 Getting Started</h2>
          <div className="getting-started">
            <div className="step">
              <div className="step-number">1</div>
              <div>
                <h3>Get a Solana Wallet</h3>
                <p>Download and install a Solana wallet like Phantom from your browser's extension store.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div>
                <h3>Add SOL to Your Wallet</h3>
                <p>Purchase SOL from an exchange or get testnet SOL for development purposes.</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div>
                <h3>Connect and Play</h3>
                <p>Connect your wallet to the game and start playing!</p>
              </div>
            </div>
          </div>
        </div>

        <div className="about-section">
          <h2>🔗 Links</h2>
          <div className="links-grid">
            <a href="#" className="link-card">
              <Github size={24} />
              <span>GitHub Repository</span>
            </a>
            <a href="#" className="link-card">
              <Twitter size={24} />
              <span>Twitter</span>
            </a>
            <a href="#" className="link-card">
              <Globe size={24} />
              <span>Website</span>
            </a>
          </div>
        </div>
      </div>

      <div className="about-footer">
        <Link to="/" className="btn btn-primary">🏠 Back to Home</Link>
        <Link to="/game" className="btn btn-success">🎮 Start Playing</Link>
      </div>
    </div>
  );
};

export default AboutPage;
