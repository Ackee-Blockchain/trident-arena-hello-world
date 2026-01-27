// Application configuration
export const CONFIG = {
  // Solana Network
  SOLANA_NETWORK: import.meta.env.VITE_SOLANA_NETWORK || 'devnet',
  
  // Smart Contract Program ID
  PROGRAM_ID: import.meta.env.VITE_PROGRAM_ID || '4dX8aftvdJ1FDxmj7SVayvdr1Eg8zW1y2aXhAYvW7TbJ',
  
  // SPL Token Configuration
  TOKEN_MINT: import.meta.env.VITE_TOKEN_MINT || 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr', // Devnet USDC
  TOKEN_DECIMALS: 6,
  
  // Development Settings
  DEBUG_MODE: import.meta.env.VITE_DEBUG_MODE === 'true' || false,
  AUTO_CONNECT_WALLET: import.meta.env.VITE_AUTO_CONNECT_WALLET !== 'false',
  
  // Game Settings
  MIN_BET_AMOUNT: 0.5, // Token amount
  MAX_BET_AMOUNT: 5,   // Token amount
  DEFAULT_BET_AMOUNT: 1.0, // Token amount
  
  // UI Settings
  REFRESH_INTERVAL: 2000, // ms
  ANIMATION_DURATION: 1000, // ms
};

// Network endpoints
export const NETWORK_ENDPOINTS = {
  devnet: 'https://api.devnet.solana.com',
  testnet: 'https://api.testnet.solana.com',
  mainnet: 'https://api.mainnet-beta.solana.com',
  localnet: 'http://127.0.0.1:8899',
};

// Helper function to get current network endpoint
export const getCurrentNetworkEndpoint = () => {
  return NETWORK_ENDPOINTS[CONFIG.SOLANA_NETWORK as keyof typeof NETWORK_ENDPOINTS] || NETWORK_ENDPOINTS.devnet;
  // return "http://localhost:5173/rpc";
};
