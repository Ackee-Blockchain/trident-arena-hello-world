import React from 'react';
import { render, screen } from '@testing-library/react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { clusterApiUrl } from '@solana/web3.js';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import CoinFlipGame from '../CoinFlipGame';

// Mock the wallet adapter
jest.mock('@solana/wallet-adapter-react', () => ({
  ...jest.requireActual('@solana/wallet-adapter-react'),
  useWallet: () => ({
    publicKey: null,
    sendTransaction: jest.fn(),
  }),
  useConnection: () => ({
    connection: {},
  }),
}));

// Mock the IDL import
jest.mock('../../idl/game', () => ({
  IDL: {},
}));

// Mock the config
jest.mock('../../config', () => ({
  CONFIG: {
    PROGRAM_ID: 'D7KHJwS7NTC1GnFtTFsVoAxcxEcAiA8ECZRHRWthoBmA',
    DEFAULT_BET_AMOUNT: 0.1,
    REFRESH_INTERVAL: 2000,
  },
}));

const renderWithProviders = (component: React.ReactElement) => {
  const network = WalletAdapterNetwork.Devnet;
  const endpoint = clusterApiUrl(network);
  
  return render(
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={[]} autoConnect>
        <WalletModalProvider>
          {component}
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
};

describe('CoinFlipGame', () => {
  test('renders wallet connect screen when no wallet is connected', () => {
    renderWithProviders(<CoinFlipGame />);
    
    expect(screen.getByText('Connect Your Wallet')).toBeInTheDocument();
    expect(screen.getByText('Please connect your Solana wallet to start playing!')).toBeInTheDocument();
  });

  test('renders game interface when wallet is connected', () => {
    // Mock wallet as connected
    jest.spyOn(require('@solana/wallet-adapter-react'), 'useWallet').mockReturnValue({
      publicKey: { toBuffer: () => new Uint8Array([1, 2, 3]) },
      sendTransaction: jest.fn(),
    });

    renderWithProviders(<CoinFlipGame />);
    
    // Should show game interface instead of wallet connect
    expect(screen.queryByText('Connect Your Wallet')).not.toBeInTheDocument();
  });
});
