# 🎯 Coin Flip Game Frontend

A beautiful, modern React frontend for the Solana-based coin flip game smart contract. This application allows users to connect their Solana wallet, place bets on coin flips, and track their game statistics.

## ✨ Features

- **Wallet Integration**: Seamless Solana wallet connection using Phantom and other popular wallets
- **Real-time Game Updates**: Live updates of game state and statistics
- **Beautiful UI/UX**: Modern, responsive design with smooth animations
- **Game Management**: Initialize games, place bets, flip coins, and reset games
- **Statistics Tracking**: View total games, wins, and losses
- **Responsive Design**: Works perfectly on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or higher)
- Yarn or npm
- Solana wallet (Phantom recommended)
- Solana CLI tools (for development)

### Installation

1. **Install Dependencies**
   ```bash
   cd frontend/game
   yarn install
   ```

2. **Start Development Server**
   ```bash
   yarn dev
   ```

3. **Open Browser**
   Navigate to `http://localhost:5173`

## 🎮 How to Play

1. **Connect Wallet**: Click the "Connect Wallet" button and select your Solana wallet
2. **Initialize Game**: Click "Initialize Game" to create a new game session
3. **Place Bet**: Choose Heads or Tails and enter your bet amount in SOL
4. **Flip Coin**: Click "Flip Coin!" to determine the result
5. **View Results**: See if you won or lost, and view your updated statistics
6. **Reset Game**: Start a new round by clicking "Reset Game"

## 🏗️ Project Structure

```
src/
├── components/
│   ├── CoinFlipGame.tsx    # Main game component
│   └── CoinFlipGame.css    # Game-specific styles
├── idl/
│   └── game.ts             # Smart contract interface definition
├── App.tsx                 # Main app component with wallet providers
├── App.css                 # App-level styles
├── index.css               # Global styles
└── main.tsx               # App entry point
```

## 🔧 Configuration

### Smart Contract

The frontend is configured to work with the coin flip game smart contract deployed at:
```
D7KHJwS7NTC1GnFtTFsVoAxcxEcAiA8ECZRHRWthoBmA
```

### Network

By default, the app connects to Solana Devnet. To change the network:

1. Update the `network` variable in `App.tsx`
2. Available options: `Devnet`, `Testnet`, `Mainnet`

### Wallet Adapters

The app currently supports:
- Phantom Wallet
- Other wallets can be added by importing additional adapters

## 🎨 Customization

### Styling

- **Colors**: Update CSS variables in `CoinFlipGame.css`
- **Theme**: Modify the gradient backgrounds in `App.css`
- **Animations**: Adjust keyframes and transitions

### Features

- **New Game Modes**: Extend the game logic in `CoinFlipGame.tsx`
- **Additional Statistics**: Add new data fields to the game state
- **Multiplayer**: Implement player vs player functionality

## 🧪 Testing

```bash
# Run linting
yarn lint

# Build for production
yarn build

# Preview production build
yarn preview
```

## 🚀 Deployment

### Build for Production

```bash
yarn build
```

### Deploy to Vercel/Netlify

1. Connect your repository to Vercel or Netlify
2. Set build command: `yarn build`
3. Set output directory: `dist`
4. Deploy!

### Environment Variables

Create a `.env` file for production:
```env
VITE_SOLANA_NETWORK=mainnet-beta
VITE_PROGRAM_ID=D7KHJwS7NTC1GnFtTFsVoAxcxEcAiA8ECZRHRWthoBmA
```

## 🔒 Security Considerations

- **Wallet Connection**: Always verify wallet connections
- **Transaction Signing**: Users must manually approve all transactions
- **Input Validation**: All user inputs are validated before submission
- **Error Handling**: Comprehensive error handling for failed transactions

## 🐛 Troubleshooting

### Common Issues

1. **Wallet Not Connecting**
   - Ensure you have a Solana wallet installed
   - Check if the wallet is unlocked
   - Try refreshing the page

2. **Transaction Fails**
   - Verify you have sufficient SOL balance
   - Check if the smart contract is deployed
   - Ensure you're on the correct network

3. **Build Errors**
   - Clear `node_modules` and reinstall dependencies
   - Check Node.js version compatibility
   - Verify all import paths are correct

### Debug Mode

Enable debug logging by setting:
```typescript
const DEBUG = true;
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Solana Labs for the blockchain infrastructure
- Anchor Framework for smart contract development
- React and Vite for the frontend framework
- Lucide React for the beautiful icons

---

**Happy Flipping! 🪙**
