import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Coins, DollarSign, Trophy, Circle, CircleDot } from 'lucide-react';
import { 
  PublicKey, 
  SystemProgram, 
  LAMPORTS_PER_SOL,
  Transaction
} from '@solana/web3.js';
import { Program, AnchorProvider, BN } from '@coral-xyz/anchor';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress, getAccount, createAssociatedTokenAccountInstruction } from '@solana/spl-token';
import idl from '../idl/game.json';
import { CONFIG } from '../config';
import { Container, Heading, Paragraph, Button, Input, Label, Span, Strong } from './shared/ReactComponents';
import './CoinFlipGame.css';
import type { Game } from '../idl/game';
import { Buffer } from "buffer";
(window as any).Buffer = Buffer;


// Types
export type Choice = "Heads" | "Tails";
export type GameState = "idle" | "ready" | "betting" | "flipping" | "completed";

interface GameStats {
  totalGames: number;
  wins: number;
  losses: number;
  currentStreak: number;
}

interface GameResult {
  choice: Choice;
  result: Choice;
  won: boolean;
  betAmount: number; // Token amount
}

// Custom hook for game logic
const useGameLogic = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  const { publicKey } = wallet;
  
  const [gameState, setGameState] = useState<GameState>('idle');
  const [selectedChoice, setSelectedChoice] = useState<Choice>('Heads');
  const [betAmount, setBetAmount] = useState<string>(CONFIG.DEFAULT_BET_AMOUNT.toString());
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string>('');
  const [gameStats, setGameStats] = useState<GameStats>({
    totalGames: 0,
    wins: 0,
    losses: 0,
    currentStreak: 0,
  });
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [gameAccount, setGameAccount] = useState<PublicKey | null>(null);
  const [vaultAccount, setVaultAccount] = useState<PublicKey | null>(null);
  const [vaultTokenAccount, setVaultTokenAccount] = useState<PublicKey | null>(null);
  const [playerTokenAccount, setPlayerTokenAccount] = useState<PublicKey | null>(null);
  const [tokenMint, setTokenMint] = useState<PublicKey | null>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [tokenBalance, setTokenBalance] = useState<number>(0);

  // Get program instance
  const getProgram = useCallback(() => {
    const provider = new AnchorProvider(connection, wallet as any, {
      preflightCommitment: "processed",
    });

    const program = new Program(idl as unknown as Game, provider);

    return program;
  }, [connection, wallet]);

  // Get account PDAs
  const getAccountPDAs = useCallback(async () => {
    if (!publicKey) return;
    
    try {
      const [gamePDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("game"), publicKey.toBuffer()],
        new PublicKey(CONFIG.PROGRAM_ID)
      );
      
      const [vaultPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault")],
        new PublicKey(CONFIG.PROGRAM_ID)
      );

      const [vaultTokenAccountPDA] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault_token_account")],
        new PublicKey(CONFIG.PROGRAM_ID)
      );
      
      setGameAccount(gamePDA);
      setVaultAccount(vaultPDA);
      setVaultTokenAccount(vaultTokenAccountPDA);
      setTokenMint(new PublicKey(CONFIG.TOKEN_MINT));
    } catch (error) {
      console.error('Error getting PDAs:', error);
    }
  }, [publicKey]);

  // Get or create player's token account
  const getOrCreatePlayerTokenAccount = useCallback(async () => {
    if (!publicKey || !tokenMint) return;
    
    try {
      const ata = await getAssociatedTokenAddress(
        tokenMint,
        publicKey,
        false,
        TOKEN_PROGRAM_ID
      );
      
      // Check if the account exists
      try {
        await getAccount(connection, ata);
        setPlayerTokenAccount(ata);
      } catch (error) {
        // Account doesn't exist, we'll need to create it
        console.log('Player token account does not exist, will create when needed');
        setPlayerTokenAccount(ata);
      }
    } catch (error) {
      console.error('Error getting player token account:', error);
    }
  }, [publicKey, tokenMint, connection]);

  // Get token balance
  const getTokenBalance = useCallback(async () => {
    if (!publicKey || !tokenMint || !playerTokenAccount) return;
    
    try {
      const account = await getAccount(connection, playerTokenAccount);
      const balance = Number(account.amount) / Math.pow(10, CONFIG.TOKEN_DECIMALS);
      setTokenBalance(balance);
    } catch (error) {
      // Account might not exist yet
      setTokenBalance(0);
    }
  }, [connection, publicKey, tokenMint, playerTokenAccount]);

  // Get wallet balance
  const getWalletBalance = useCallback(async () => {
    if (!publicKey) return;
    
    try {
      const balance = await connection.getBalance(publicKey);
      setWalletBalance(balance / LAMPORTS_PER_SOL);
    } catch (error) {
      console.error('Error getting balance:', error);
    }
  }, [connection, publicKey]);

  // Check if game exists
  const checkIfGameExists = useCallback(async () => {
    if (!gameAccount) return false;
    const program = getProgram();
    if (!program) return false;
  
    try {
      await (program as any).account.game.fetch(gameAccount);
      return true; // ✅ account exists
    } catch (e: any) {
      if (e.message?.includes("Account does not exist")) {
        return false; // ✅ safe to initialize
      }
      throw e; // some other error
    }
  }, [gameAccount, getProgram]);

  // Initialize game
  const initializeGame = useCallback(async () => {
    if (!publicKey || !gameAccount) {
      setMessage("Please connect your wallet first");
      return;
    }
  
    setIsLoading(true);
  
    try {
      const program = getProgram();
      if (!program) throw new Error("Program not available");
  
      const exists = await checkIfGameExists();
      if (exists) {
        setMessage("Game already initialized");
        setGameState("ready");
        return;
      }
  
      const tx = await program.methods
        .initializeGame()
        .accounts({
          game: gameAccount,
          player: publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc();
  
      setGameState("ready");
      setMessage("Game initialized successfully! You can now place your bet.");
      console.log("Transaction signature:", tx);
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      console.error("Error initializing game:", error);
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, gameAccount, getProgram, checkIfGameExists]);
  

  // Place bet
  const placeBet = useCallback(async () => {
    if (!publicKey || !gameAccount || !vaultAccount || !vaultTokenAccount || !playerTokenAccount || !tokenMint) {
      setMessage('Please connect your wallet and ensure all accounts are initialized');
      return;
    }

    const amount = parseFloat(betAmount);
    if (isNaN(amount) || amount < CONFIG.MIN_BET_AMOUNT || amount > CONFIG.MAX_BET_AMOUNT) {
      setMessage(`Please enter a valid bet amount between ${CONFIG.MIN_BET_AMOUNT} and ${CONFIG.MAX_BET_AMOUNT} tokens`);
      return;
    }

    if (amount > tokenBalance) {
      setMessage('Insufficient token balance for this bet');
      return;
    }

    setIsLoading(true);
    setMessage('Placing bet...');

    try {
      const program = getProgram();
      if (!program) throw new Error('Program not available');

      const choiceEnum = selectedChoice === 'Heads' ? { heads: {} } : { tails: {} };
      const betAmountTokens = new BN(amount * Math.pow(10, CONFIG.TOKEN_DECIMALS));

      // Check if player token account exists, if not create it
      let needsCreateATA = false;
      try {
        await getAccount(connection, playerTokenAccount);
      } catch (error) {
        needsCreateATA = true;
      }

      if (needsCreateATA) {
        setMessage('Creating token account...');
        const createATAIx = createAssociatedTokenAccountInstruction(
          publicKey,
          playerTokenAccount,
          publicKey,
          tokenMint,
          TOKEN_PROGRAM_ID
        );
        
        // We'll need to send this transaction first
        const createTx = new Transaction().add(createATAIx);
        const createSignature = await connection.sendTransaction(createTx, [wallet as any]);
        await connection.confirmTransaction(createSignature);
        setMessage('Token account created, placing bet...');
      }

      const tx = await program.methods
        .placeBet(choiceEnum, betAmountTokens)
        .accounts({
          game: gameAccount,
          player: publicKey,
          vault: vaultAccount,
          vaultTokenAccount: vaultTokenAccount,
          playerTokenAccount: playerTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      setGameState('betting');
      setMessage(`Bet placed successfully! Amount: ${amount} tokens, Choice: ${selectedChoice}`);
      console.log('Transaction signature:', tx);
      
      // Refresh balances
      await getTokenBalance();
      await getWalletBalance();
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Error placing bet:', error);
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, gameAccount, vaultAccount, vaultTokenAccount, playerTokenAccount, tokenMint, betAmount, selectedChoice, tokenBalance, getProgram, getTokenBalance, getWalletBalance, connection, wallet]);

  // Flip coin
  const flipCoin = useCallback(async () => {
    if (!publicKey || !gameAccount || !vaultAccount || !vaultTokenAccount || !playerTokenAccount) {
      setMessage('Please connect your wallet and place a bet first');
      return;
    }

    setIsLoading(true);
    setMessage('Flipping coin...');
    setGameState('flipping');

    try {
      const program = getProgram();
      if (!program) throw new Error('Program not available');

      const tx = await program.methods
        .flipCoin()
        .accounts({
          game: gameAccount,
          player: publicKey,
          vault: vaultAccount,
          vaultTokenAccount: vaultTokenAccount,
          playerTokenAccount: playerTokenAccount,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .rpc();

      // Fetch updated game state
      const gameData = await (program as any).account.game.fetch(gameAccount);
      
      const result: Choice = gameData.coinResult.heads ? 'Heads' : 'Tails';
      const won = gameData.lastGameResult.won;
      
      const gameResult: GameResult = {
        choice: selectedChoice,
        result,
        won,
        betAmount: parseFloat(betAmount),
      };

      setLastResult(gameResult);
      setGameState('completed');
      
      // Update stats
      setGameStats(prev => ({
        totalGames: prev.totalGames + 1,
        wins: prev.wins + (won ? 1 : 0),
        losses: prev.losses + (won ? 0 : 1),
        currentStreak: won ? prev.currentStreak + 1 : 0,
      }));

      setMessage(`Coin result: ${result}! You ${won ? 'WON' : 'LOST'}!`);
      console.log('Transaction signature:', tx);
      
      // Refresh balances
      await getTokenBalance();
      await getWalletBalance();
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      setGameState('betting');
      console.error('Error flipping coin:', error);
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, gameAccount, vaultAccount, vaultTokenAccount, playerTokenAccount, selectedChoice, betAmount, getProgram, getTokenBalance, getWalletBalance]);

  // Reset game
  const resetGame = useCallback(async () => {
    if (!publicKey || !gameAccount) {
      setMessage('Please connect your wallet first');
      return;
    }

    setIsLoading(true);
    setMessage('Resetting game...');

    try {
      const program = getProgram();
      if (!program) throw new Error('Program not available');

      const tx = await program.methods
        .resetGame()
        .accounts({
          game: gameAccount,
          player: publicKey,
        })
        .rpc();

      setGameState('idle');
      setLastResult(null);
      setMessage('Game reset successfully!');
      console.log('Transaction signature:', tx);
    } catch (error) {
      setMessage(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
      console.error('Error resetting game:', error);
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, gameAccount, getProgram]);

  // Check game state on mount and when accounts change
  useEffect(() => {
    if (gameAccount && publicKey) {
      checkGameState();
    }
  }, [gameAccount, publicKey]);

  // Check current game state
  const checkGameState = useCallback(async () => {
    if (!gameAccount) return;

    
    try {
      const program = getProgram();
      if (!program) return;

      let gameData;
      try {
        console.log("TEST CONNECTION Before")
        console.log("TEST CONNECTION gameAccount", gameAccount)
        console.log("TEST CONNECTION program", program)
        gameData = await (program as any).account.game.fetch(gameAccount);
        console.log("TEST CONNECTION After")
      } catch (error) {
        // Game account doesn't exist yet, set to idle state
        setGameState('idle');
        console.log("TEST CONNECTION Error", error)
        return;
      }

        
      if (gameData.gameState.waiting) {
        setGameState('ready');
      } else if (gameData.gameState.betPlaced) {
        setGameState('betting');
        setBetAmount(((gameData.betAmount?.toNumber() || 0) / Math.pow(10, CONFIG.TOKEN_DECIMALS)).toString());
        setSelectedChoice(gameData.playerChoice?.heads ? 'Heads' : 'Tails');
      } else if (gameData.gameState.completed) {
        setGameState('completed');
        setBetAmount(((gameData.betAmount?.toNumber() || 0) / Math.pow(10, CONFIG.TOKEN_DECIMALS)).toString());
        setSelectedChoice(gameData.playerChoice?.heads ? 'Heads' : 'Tails');

        
        // Set last result
        if (gameData.lastGameResult?.won || gameData.lastGameResult?.lost) {
          const result: Choice = gameData.coinResult?.heads ? 'Heads' : 'Tails';
          const won = gameData.lastGameResult.won;
          
          setLastResult({
            choice: selectedChoice,
            result,
            won,
            betAmount: (gameData.betAmount?.toNumber() || 0) / Math.pow(10, CONFIG.TOKEN_DECIMALS),
          });
          console.log("Last Round", gameData)
        }
      }

      
      // Update stats
      setGameStats({
        totalGames: gameData.totalGames?.toNumber() || 0,
        wins: gameData.totalWins?.toNumber() || 0,
        losses: gameData.totalLosses?.toNumber() || 0,
        currentStreak: 0, // This would need to be tracked separately
      });
    } catch (error) {
      console.error('Error checking game state:', error);
      setGameState('idle');
    }
  }, [gameAccount, getProgram, selectedChoice]);

  
  // Initialize accounts and balance on mount
  useEffect(() => {
    getAccountPDAs();
    getWalletBalance();
  }, [getAccountPDAs, getWalletBalance]);

  // Get token account and balance when PDAs are ready
  useEffect(() => {
    if (tokenMint) {
      getOrCreatePlayerTokenAccount();
    }
  }, [tokenMint, getOrCreatePlayerTokenAccount]);

  // Get token balance when player token account is ready
  useEffect(() => {
    if (playerTokenAccount) {
      getTokenBalance();
    }
  }, [playerTokenAccount, getTokenBalance]);

  // Refresh balances periodically
  useEffect(() => {
    const interval = setInterval(() => {
      getWalletBalance();
      if (playerTokenAccount) {
        getTokenBalance();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [getWalletBalance, getTokenBalance, playerTokenAccount]);

  const updateChoice = useCallback((choice: Choice) => {
    // Only allow choice changes when game is in 'ready' state (no bet placed yet)
    if (gameState === 'ready') {
      setSelectedChoice(choice);
    }
  }, [gameState]);

  const updateBetAmount = useCallback((amount: string) => {
    // Only allow bet amount changes when game is in 'ready' state (no bet placed yet)
    if (gameState === 'ready') {
      setBetAmount(amount);
    }
  }, [gameState]);

  return {
    gameState,
    selectedChoice,
    betAmount,
    isLoading,
    message,
    gameStats,
    lastResult,
    walletBalance,
    tokenBalance,
    initializeGame,
    placeBet,
    flipCoin,
    resetGame,
    updateChoice,
    updateBetAmount,
  };
};

// Custom hook for wallet connection
const useWalletConnection = () => {
  const { publicKey } = useWallet();
  
  const walletAddress = useMemo(() => {
    if (!publicKey) return null;
    const address = publicKey.toString();
    // Show first 4 and last 4 characters with ellipsis in between
    return `${address.slice(0, 4)}...${address.slice(-4)}`;
  }, [publicKey]);

  return { publicKey, walletAddress };
};

// Game Stats Component
const GameStats: React.FC<{ stats: GameStats }> = ({ stats }) => (
  <Container className="game-stats">
    <Container className="stat">
      <Trophy size={20} />
      <Span>Total Games: {stats.totalGames}</Span>
    </Container>
    <Container className="stat">
      <Span>Wins: {stats.wins}</Span>
    </Container>
    <Container className="stat">
      <Span>Losses: {stats.losses}</Span>
    </Container>
    <Container className="stat">
      <Span>Streak: {stats.currentStreak}</Span>
    </Container>
  </Container>
);

// Game Result Component
const GameResult: React.FC<{ result: GameResult }> = ({ result }) => (
  <Container className={`game-result ${result.won ? 'won' : 'lost'}`}>
    <Heading level={3}>Game Result</Heading>
    <Container className="result-details">
      <Paragraph><Strong>Your Choice:</Strong> {result.choice}</Paragraph>
      <Paragraph><Strong>Coin Result:</Strong> {result.result}</Paragraph>
      <Paragraph><Strong>Bet Amount:</Strong> {result.betAmount} tokens</Paragraph>
      <Paragraph><Strong>Payout:</Strong> {result.won ? `+${result.betAmount * 2} tokens` : `-${result.betAmount} tokens`}</Paragraph>
      <Paragraph className="result-message">
        {result.won ? '🎉 Congratulations! You Won!' : '😔 Better luck next time!'}
      </Paragraph>
    </Container>
  </Container>
);

// Bet Section Component
const BetSection: React.FC<{
  selectedChoice: Choice;
  betAmount: string;
  tokenBalance: number;
  disabled: boolean;
  onChoiceChange: (choice: Choice) => void;
  onBetAmountChange: (amount: string) => void;
}> = ({ selectedChoice, betAmount, tokenBalance, disabled, onChoiceChange, onBetAmountChange }) => (
  <Container className={`bet-section ${disabled ? 'disabled' : ''}`}>
    <Heading level={4}>
      {disabled ? 'Current Bet' : 'Place Your Bet'}
    </Heading>
    
    {disabled && (
      <Container className="current-bet-info">
        <Paragraph><Strong>Choice:</Strong> {selectedChoice}</Paragraph>
        <Paragraph><Strong>Amount:</Strong> {betAmount} tokens</Paragraph>
        <Paragraph className="bet-locked">Bet locked - cannot be changed</Paragraph>
      </Container>
    )}
    
    <Container className="choice-buttons">
      <Button
        className={`choice-btn ${selectedChoice === 'Heads' ? 'active' : ''}`}
        onClick={() => onChoiceChange('Heads')}
        disabled={disabled}
      >
        <Circle size={24} />
        Heads
      </Button>
      <Button
        className={`choice-btn ${selectedChoice === 'Tails' ? 'active' : ''}`}
        onClick={() => onChoiceChange('Tails')}
        disabled={disabled}
      >
        <CircleDot size={24} />
        Tails
      </Button>
    </Container>
    
    {!disabled && (
      <Container className="bet-input">
        <Label>Bet Amount (tokens):</Label>
        <Input
          type="number"
          value={betAmount}
          onChange={(e) => onBetAmountChange(e.target.value)}
          min="0.5"
          step="0.1"
          max={Math.min(tokenBalance || 5, 5)}
          placeholder="1.0"
        />
        <Paragraph className="bet-limits">
          Min: 0.5 tokens | Max: 5 tokens
        </Paragraph>
      </Container>
    )}
  </Container>
);

// Game Controls Component
const GameControls: React.FC<{
  gameState: GameState;
  isLoading: boolean;
  onInitialize: () => void;
  onPlaceBet: () => void;
  onFlipCoin: () => void;
  onReset: () => void;
}> = ({ gameState, isLoading, onInitialize, onPlaceBet, onFlipCoin, onReset }) => {
  if (gameState === 'idle') {
    return (
      <Button 
        onClick={onInitialize} 
        disabled={isLoading}
        className="btn btn-primary"
      >
        {isLoading ? 'Initializing...' : 'Initialize Game'}
      </Button>
    );
  }

  if (gameState === 'ready') {
    return (
      <Button 
        onClick={onPlaceBet} 
        disabled={isLoading}
        className="btn btn-warning"
      >
        {isLoading ? 'Placing Bet...' : 'Place Bet'}
      </Button>
    );
  }

  if (gameState === 'betting') {
    return (
      <Button 
        onClick={onFlipCoin} 
        disabled={isLoading}
        className="btn btn-success"
      >
        {isLoading ? 'Flipping...' : 'Flip Coin!'}
      </Button>
    );
  }

  if (gameState === 'completed') {
    return (
      <Button 
        onClick={onReset} 
        disabled={isLoading}
        className="btn btn-secondary"
      >
        {isLoading ? 'Resetting...' : 'Reset Game'}
      </Button>
    );
  }

  return null;
};

// Main Component
const CoinFlipGame: React.FC = () => {
  const { publicKey, walletAddress } = useWalletConnection();
  const {
    gameState,
    selectedChoice,
    betAmount,
    isLoading,
    message,
    gameStats,
    walletBalance,
    tokenBalance,
    initializeGame,
    placeBet,
    flipCoin,
    resetGame,
    updateChoice,
    updateBetAmount,
  } = useGameLogic();

  if (!publicKey) {
    return (
      <Container className="wallet-connect">
        <Heading level={2}>Connect Your Wallet</Heading>
        <Paragraph>Please connect your Solana wallet to start playing!</Paragraph>
        <WalletMultiButton />
      </Container>
    );
  }

  return (
    <Container className="coin-flip-game">
      <Container className="wallet-section">
        <Container className="balance" data-full-address={publicKey.toString()}>
          <DollarSign size={20} />
          <Span>Wallet: {walletAddress}</Span>
        </Container>
        <Container className="balance">
          <Coins size={20} />
          <Span>SOL Balance: {walletBalance.toFixed(4)}</Span>
        </Container>
        <Container className="balance">
          <Coins size={20} />
          <Span>Token Balance: {tokenBalance.toFixed(4)}</Span>
        </Container>
      </Container>

      {gameStats.totalGames > 0 && <GameStats stats={gameStats} />}

      <Container className="controls">

        {(gameState === 'ready' || gameState === 'betting') && (
          <BetSection
            selectedChoice={selectedChoice}
            betAmount={betAmount}
            tokenBalance={tokenBalance}
            disabled={gameState === 'betting'}
            onChoiceChange={updateChoice}
            onBetAmountChange={updateBetAmount}
          />
        )}

        <GameControls
          gameState={gameState}
          isLoading={isLoading}
          onInitialize={initializeGame}
          onPlaceBet={placeBet}
          onFlipCoin={flipCoin}
          onReset={resetGame}
        />
      </Container>

      {message && (
        <Container className="message">
          {message}
        </Container>
      )}

      {/* <Container className="game-section">
        <Heading level={3}>Coin Flip Game</Heading>
        <Container className="game-info">
          {gameState === 'idle' && (
            <Paragraph>Welcome to the Coin Flip Game! Initialize a new game to start playing.</Paragraph>
          )}
          {gameState === 'ready' && (
            <Paragraph>Game is ready! Choose your bet and place it.</Paragraph>
          )}
          {gameState === 'betting' && (
            <Paragraph>Bet placed! Ready to flip the coin.</Paragraph>
          )}
          {gameState === 'flipping' && (
            <Paragraph>Flipping the coin...</Paragraph>
          )}
          {gameState === 'completed' && lastResult && (
            <GameResult result={lastResult} />
          )}
        </Container>
      </Container> */}
    </Container>
  );
};

export default CoinFlipGame;
