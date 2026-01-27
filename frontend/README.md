# Heads or Tails Game Frontend

A modern React frontend for the Solana-based Heads or Tails game.

## Features

- 🪙 Interactive Heads or Tails game
- 🔗 Solana wallet integration (Phantom, Solflare, etc.)
- 🎨 Beautiful modern UI with glassmorphism effects
- 📱 Responsive design for all devices
- ⚡ Real-time game state updates
- 🎯 Comprehensive error handling

## Prerequisites

- Node.js 16+ and npm/yarn
- Solana wallet (Phantom recommended)
- Solana devnet SOL for testing

## Installation

1. Install dependencies:
```bash
yarn install
```

2. Start development server:
```bash
yarn start
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Building for Production

```bash
yarn build
```

This creates a `build` folder that can be deployed to any static hosting service.

## Deployment

### Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow the prompts to connect your GitHub repository

### Other Platforms

The `build` folder can be deployed to:
- Netlify
- GitHub Pages
- AWS S3
- Any static hosting service

## Configuration

The frontend is configured to connect to Solana devnet by default. To change networks, modify the `endpoint` variable in `src/App.tsx`.

## Game Flow

1. **Connect Wallet**: Connect your Solana wallet
2. **Initialize Game**: Create your game account
3. **Place Bet**: Choose heads/tails and set bet amount
4. **Flip Coin**: Execute the game
5. **View Results**: See if you won or lost
6. **Play Again**: Reset for a new round

## Architecture

- **React 18** with TypeScript
- **Solana Web3.js** for blockchain interaction
- **Anchor** for program communication
- **Solana Wallet Adapter** for wallet integration
- **CSS3** with modern design patterns

## Troubleshooting

### Common Issues

1. **Wallet not connecting**: Ensure you have a Solana wallet extension installed
2. **Transaction failures**: Check that you have sufficient SOL for transaction fees
3. **Program not found**: Verify the program ID is correct and deployed

### Getting Help

- Check the browser console for error messages
- Ensure your wallet is connected to the correct network
- Verify the program is deployed and accessible

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details