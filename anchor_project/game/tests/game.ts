import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Game } from "../target/types/game";
import {
  PublicKey,
  Keypair,
  LAMPORTS_PER_SOL,
  SystemProgram,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import * as spl from "@solana/spl-token";
import { expect } from "chai";

describe("heads-or-tails", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.Game as Program<Game>;
  const admin = Keypair.generate();
  const player = Keypair.generate();

  let tokenMint: PublicKey;
  let adminTokenAccount: spl.Account;
  let playerTokenAccount: spl.Account;
  let vaultPda: PublicKey;
  let vaultTokenAccountPda: PublicKey;

  before(async () => {
    // Airdrop SOL to pay for rent/fees
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(admin.publicKey, 2 * LAMPORTS_PER_SOL)
    );
  
    await provider.connection.confirmTransaction(
      await provider.connection.requestAirdrop(player.publicKey, 2 * LAMPORTS_PER_SOL)
    );
  
    // 1. Create a mint
    tokenMint = await spl.createMint(
      provider.connection,
      admin, // payer
      admin.publicKey, // mint authority
      null,
      6
    );
  
    // 2. Create admin/player ATAs
    adminTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
      provider.connection,
      admin,
      tokenMint,
      admin.publicKey
    );
  
    playerTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
      provider.connection,
      player,
      tokenMint,
      player.publicKey
    );
  
    // 3. Mint some tokens to admin so they can fund the vault
    await spl.mintTo(
      provider.connection,
      admin,
      tokenMint,
      adminTokenAccount.address,
      admin.publicKey,
      1_000_000_000n // 1000 tokens
    );
  
    // 4. Derive PDAs
    [vaultPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault")],
      program.programId
    );
  
    [vaultTokenAccountPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("vault_token_account")],
      program.programId
    );
  
    // 5. Actually initialize the vault on-chain
    await program.methods
      .initializeVault()
      .accounts({
        admin: admin.publicKey,
        vault: vaultPda,
        vaultTokenAccount: vaultTokenAccountPda,
        tokenMint,
        systemProgram: SystemProgram.programId,
        tokenProgram: spl.TOKEN_PROGRAM_ID,
        rent: SYSVAR_RENT_PUBKEY,
      })
      .signers([admin])
      .rpc();
  });
  

  

  describe("Initialize Vault", () => {
    it("Should initialize a new vault successfully", async () => {
      const vaultAccount = await program.account.vault.fetch(vaultPda);
      expect(vaultAccount.authority.toString()).to.equal(admin.publicKey.toString());
      expect(vaultAccount.lockedLiquidity.toNumber()).to.equal(0);
    });

    it("Should fail to initialize vault for non-admin signer", async () => {
      const [vaultPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault")],
        program.programId
      );

      try {
        await program.methods
          .initializeVault()
          .accounts({
            admin: player.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            tokenMint,
            systemProgram: SystemProgram.programId,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
            rent: SYSVAR_RENT_PUBKEY,
          })
          .signers([player])
          .rpc();
        expect.fail("Should have thrown an error");
      } catch (error) {
        // Should fail because the vault PDA already exists from previous test
        expect(error.message).to.include("already in use");
      }
    });
  });

  
  describe("Fund Vault", () => {
    let testAdmin: Keypair;
    let testAdminTokenAccount: spl.Account;
  
    beforeEach(async () => {
      // Create a fresh admin for each test
      testAdmin = Keypair.generate();
  
      // Airdrop SOL to pay fees
      await provider.connection.confirmTransaction(
        await provider.connection.requestAirdrop(testAdmin.publicKey, 1 * LAMPORTS_PER_SOL)
      );
  
      // Create admin's token account (ATA)
      testAdminTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
        provider.connection,
        testAdmin,
        tokenMint,
        testAdmin.publicKey
      );
  
      // Mint tokens to admin's ATA so they can fund the vault
      await spl.mintTo(
        provider.connection,
        admin, // the original mint authority from before()
        tokenMint,
        testAdminTokenAccount.address,
        admin.publicKey,
        1_000_000_000n // 1000 tokens
      );
    });
  
    it("Should fund vault successfully with valid amount", async () => {
      const fundAmount = new anchor.BN(500_000_000); // 500 tokens
  
      const vaultBalanceBefore = (await spl.getAccount(provider.connection, vaultTokenAccountPda)).amount;
  
      await program.methods
        .fundVault(fundAmount)
        .accounts({
          admin: testAdmin.publicKey,
          vault: vaultPda,
          vaultTokenAccount: vaultTokenAccountPda,
          adminTokenAccount: testAdminTokenAccount.address,
          tokenProgram: spl.TOKEN_PROGRAM_ID,
        })
        .signers([testAdmin])
        .rpc();
  
      const vaultBalanceAfter = (await spl.getAccount(provider.connection, vaultTokenAccountPda)).amount;
  
      expect(Number(vaultBalanceAfter - vaultBalanceBefore)).to.equal(fundAmount.toNumber());
    });
  
    it("Should fail to fund vault with zero amount", async () => {
      const fundAmount = new anchor.BN(0);
  
      try {
        await program.methods
          .fundVault(fundAmount)
          .accounts({
            admin: testAdmin.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            adminTokenAccount: testAdminTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testAdmin])
          .rpc();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).to.exist;
      }
    });
  
    it("Should fail to fund vault with insufficient admin token balance", async () => {
      const fundAmount = new anchor.BN(2_000_000_000); // 2000 tokens (more than minted)
  
      try {
        await program.methods
          .fundVault(fundAmount)
          .accounts({
            admin: testAdmin.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            adminTokenAccount: testAdminTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testAdmin])
          .rpc();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error.message).to.include("insufficient funds");
      }
    });
  
    it("Should fail when non-admin tries to fund vault", async () => {
      const unauthorized = Keypair.generate();
  
      // Airdrop SOL and mint some tokens to unauthorized account
      await provider.connection.confirmTransaction(
        await provider.connection.requestAirdrop(unauthorized.publicKey, 1 * LAMPORTS_PER_SOL)
      );
  
      const unauthorizedTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
        provider.connection,
        admin,
        tokenMint,
        unauthorized.publicKey
      );
  
      await spl.mintTo(
        provider.connection,
        admin,
        tokenMint,
        unauthorizedTokenAccount.address,
        admin.publicKey,
        100_000_000n // 100 tokens
      );
  
      const fundAmount = new anchor.BN(50_000_000); // 50 tokens
  
      try {
        await program.methods
          .fundVault(fundAmount)
          .accounts({
            admin: unauthorized.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            adminTokenAccount: unauthorizedTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([unauthorized])
          .rpc();
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error).to.exist;
      }
    });
  });


  describe("Initialize Game", () => {
    it("Should initialize a new game successfully", async () => {
      const [gamePda] = PublicKey.findProgramAddressSync(
        [Buffer.from("game"), player.publicKey.toBuffer()],
        program.programId
      );
  
      await program.methods
        .initializeGame()
        .accounts({
          player: player.publicKey,
          game: gamePda,
          systemProgram: SystemProgram.programId,
        })
        .signers([player])
        .rpc();
  
      const gameAccount = await program.account.game.fetch(gamePda);
      expect(gameAccount.player.toString()).to.equal(player.publicKey.toString());
      expect(gameAccount.betAmount.toNumber()).to.equal(0);
      expect(gameAccount.gameState).to.deep.equal({ waiting: {} });
      expect(gameAccount.totalGames.toNumber()).to.equal(0);
      expect(gameAccount.totalWins.toNumber()).to.equal(0);
      expect(gameAccount.totalLosses.toNumber()).to.equal(0);
      expect(gameAccount.lastGameResult).to.deep.equal({ none: {} });
    });
  
    it("Should fail to initialize game for the same player twice", async () => {
      const [gamePda] = PublicKey.findProgramAddressSync(
        [Buffer.from("game"), player.publicKey.toBuffer()],
        program.programId
      );
  
      try {
        await program.methods
          .initializeGame()
          .accounts({
            player: player.publicKey,
            game: gamePda,
            systemProgram: SystemProgram.programId,
          })
          .signers([player])
          .rpc();
        expect.fail("Should have thrown an error");
      } catch (error) {
        // Anchor returns this error if PDA already exists
        expect(error.message).to.include("already in use");
      }
    });
  });
  

  describe("Game State Transitions", () => {
    let gamePda: PublicKey;
    let testPlayer: Keypair;
    let playerTokenAccount: spl.Account;
  

    beforeEach(async () => {
      // 1. Fresh player
      testPlayer = Keypair.generate();
  
      // Airdrop SOL for fees
      await provider.connection.confirmTransaction(
        await provider.connection.requestAirdrop(testPlayer.publicKey, 2 * LAMPORTS_PER_SOL)
      );
  
      // 2. Create player ATA
      playerTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
        provider.connection,
        testPlayer,
        tokenMint,
        testPlayer.publicKey
      );
  
      // 3. Mint tokens to player so they can place bets
      await spl.mintTo(
        provider.connection,
        admin, // mint authority
        tokenMint,
        playerTokenAccount.address,
        admin.publicKey,
        1_000_000_000n // give 1000 tokens
      );
  
      // 4. Derive fresh game PDA
      [gamePda] = PublicKey.findProgramAddressSync(
        [Buffer.from("game"), testPlayer.publicKey.toBuffer()],
        program.programId
      );
  
      // 5. Initialize game for this player
      await program.methods
        .initializeGame()
        .accounts({
          player: testPlayer.publicKey,
          game: gamePda,
          systemProgram: SystemProgram.programId,
        })
        .signers([testPlayer])
        .rpc();
    });
  

    describe("Place Bet", () => {
      it("Should fail to place bet with zero amount from waiting state", async () => {
        const betAmount = new anchor.BN(0);
        const choice = { tails: {} };
  
        try {
          await program.methods
            .placeBet(choice, betAmount)
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: playerTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("Invalid bet amount");
        }
      });
  
      it("Should place a bet successfully from waiting state", async () => {
        const betAmount = new anchor.BN(1_000_000); // 1 token (if decimals=6)
        const choice = { heads: {} };
  
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
  
        const gameAccount = await program.account.game.fetch(gamePda);
        expect(gameAccount.betAmount.toNumber()).to.equal(betAmount.toNumber());
        expect(gameAccount.playerChoice).to.deep.equal(choice);
        expect(gameAccount.gameState).to.deep.equal({ betPlaced: {} });
      });
  
      it("Should fail to place bet when game is not in waiting state", async () => {
        // Place the first bet
        const firstBetAmount = new anchor.BN(1_000_000);
        const firstChoice = { heads: {} };
  
        await program.methods
          .placeBet(firstChoice, firstBetAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
  
        // Try again in betPlaced state
        const betAmount = new anchor.BN(2_000_000);
        const choice = { tails: {} };
  
        try {
          await program.methods
            .placeBet(choice, betAmount)
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: playerTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("Game is not ready for betting");
        }
      });
  
      it("Should fail to place bet when game is in completed state", async () => {
        const betAmount = new anchor.BN(1_000_000);
        const choice = { heads: {} };
  
        // Place bet
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
  
        // Flip coin
        await program.methods
          .flipCoin()
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
  
        // Now try another bet in completed state
        const newBetAmount = new anchor.BN(2_000_000);
        const newChoice = { tails: {} };
  
        try {
          await program.methods
            .placeBet(newChoice, newBetAmount)
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: playerTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("Game is not ready for betting");
        }
      });
    });


    describe("Flip Coin", () => {
      it("Should flip coin successfully from betPlaced state", async () => {
        // First place a bet to reach betPlaced state
        const betAmount = new anchor.BN(1_000_000);
        const choice = { tails: {} };
    
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // Then flip the coin from betPlaced state
        await program.methods
          .flipCoin()
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        const gameAccount = await program.account.game.fetch(gamePda);
        expect(gameAccount.gameState).to.deep.equal({ completed: {} });
        expect(gameAccount.totalGames.toNumber()).to.equal(1);
        expect(gameAccount.coinResult).to.not.be.undefined;
        expect(gameAccount.lastGameResult).to.not.deep.equal({ none: {} });
      });
    
      it("Should fail to flip coin from waiting state (no bet placed)", async () => {
        // Game is in waiting state, try to flip coin without placing a bet
        try {
          await program.methods
            .flipCoin()
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: playerTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("No bet has been placed");
        }
      });
    
      it("Should fail to flip coin from completed state", async () => {
        const betAmount = new anchor.BN(1_000_000);
        const choice = { heads: {} };
    
        // Place bet
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // First flip
        await program.methods
          .flipCoin()
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // Try flipping again in completed state
        try {
          await program.methods
            .flipCoin()
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: playerTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("No bet has been placed");
        }
      });

      it("Should transfer winnings to player when they win", async () => {
        const betAmount = new anchor.BN(1_000_000);
      
        // Decide expected coin result based on current slot
        const currentSlot = await provider.connection.getSlot();
        const expectedChoice = currentSlot % 2 === 0 ? { heads: {} } : { tails: {} };
      
        // Balances before
        const vaultTokenBalanceBefore = (await spl.getAccount(
          provider.connection,
          vaultTokenAccountPda
        )).amount;
        const playerTokenBalanceBefore = (await spl.getAccount(
          provider.connection,
          playerTokenAccount.address
        )).amount;
      
        // Place bet
        await program.methods
          .placeBet(expectedChoice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
      
        // Flip coin
        await program.methods
          .flipCoin()
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
      
        // Balances after
        const vaultTokenBalanceAfter = (await spl.getAccount(
          provider.connection,
          vaultTokenAccountPda
        )).amount;
        const playerTokenBalanceAfter = (await spl.getAccount(
          provider.connection,
          playerTokenAccount.address
        )).amount;
      
        // Vault should lose 2x bet, player should gain 2x bet
        expect(Number(vaultTokenBalanceAfter)).to.equal(
          Number(vaultTokenBalanceBefore) - betAmount.toNumber()
        );
        
        // Player should increase by exactly betAmount (they get their bet back + winnings, net +bet)
        expect(Number(playerTokenBalanceAfter)).to.equal(
          Number(playerTokenBalanceBefore) + betAmount.toNumber()
        );
      
        const gameAccount = await program.account.game.fetch(gamePda);
        expect(gameAccount.lastGameResult).to.deep.equal({ won: {} });
      });      
    });
    

    describe("Reset Game", () => {
      it("Should reset game successfully from completed state", async () => {
        const betAmount = new anchor.BN(1_000_000);
        const choice = { heads: {} };
    
        // Place a bet
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // Flip coin → game goes to completed state
        await program.methods
          .flipCoin()
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // Reset game from completed state
        await program.methods
          .resetGame()
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
          })
          .signers([testPlayer])
          .rpc();
    
        const gameAccount = await program.account.game.fetch(gamePda);
        expect(gameAccount.gameState).to.deep.equal({ waiting: {} });
        expect(gameAccount.betAmount.toNumber()).to.equal(0);
        expect(gameAccount.lastGameResult).to.deep.equal({ none: {} });
        // Stats should be preserved
        expect(gameAccount.totalGames.toNumber()).to.equal(1);
      });
    
      it("Should fail to reset game from waiting state", async () => {
        try {
          await program.methods
            .resetGame()
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("Game has not been completed yet");
        }
      });
    
      it("Should fail to reset game from betPlaced state", async () => {
        const betAmount = new anchor.BN(1_000_000);
        const choice = { heads: {} };
    
        // Place a bet → game is in betPlaced state
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // Try resetting while still in betPlaced
        try {
          await program.methods
            .resetGame()
            .accounts({
              game: gamePda,
              player: testPlayer.publicKey,
            })
            .signers([testPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          expect(error.message).to.include("Game has not been completed yet");
        }
      });
    });
    

    describe("Unauthorized Access", () => {
      it("Should fail when non-owner tries to place bet", async () => {
        const unauthorizedPlayer = Keypair.generate();
    
        // Airdrop some SOL so they can pay fees
        await provider.connection.confirmTransaction(
          await provider.connection.requestAirdrop(unauthorizedPlayer.publicKey, 1 * LAMPORTS_PER_SOL)
        );
    
        // Create their ATA
        const unauthorizedTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
          provider.connection,
          unauthorizedPlayer,
          tokenMint,
          unauthorizedPlayer.publicKey
        );
    
        const betAmount = new anchor.BN(1_000_000);
        const choice = { heads: {} };
    
        try {
          await program.methods
            .placeBet(choice, betAmount)
            .accounts({
              game: gamePda,
              player: unauthorizedPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: unauthorizedTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([unauthorizedPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          // Should fail because game has_one = player (not this unauthorized player)
          expect(error.message).to.include("game");
        }
      });
    
      it("Should fail when non-owner tries to flip coin", async () => {
        const betAmount = new anchor.BN(1_000_000);
        const choice = { heads: {} };
    
        // First place a bet with the authorized player
        await program.methods
          .placeBet(choice, betAmount)
          .accounts({
            game: gamePda,
            player: testPlayer.publicKey,
            vault: vaultPda,
            vaultTokenAccount: vaultTokenAccountPda,
            playerTokenAccount: playerTokenAccount.address,
            tokenProgram: spl.TOKEN_PROGRAM_ID,
          })
          .signers([testPlayer])
          .rpc();
    
        // Create an unauthorized player
        const unauthorizedPlayer = Keypair.generate();
        await provider.connection.confirmTransaction(
          await provider.connection.requestAirdrop(unauthorizedPlayer.publicKey, 1 * LAMPORTS_PER_SOL)
        );
    
        const unauthorizedTokenAccount = await spl.getOrCreateAssociatedTokenAccount(
          provider.connection,
          unauthorizedPlayer,
          tokenMint,
          unauthorizedPlayer.publicKey
        );
    
        try {
          await program.methods
            .flipCoin()
            .accounts({
              game: gamePda,
              player: unauthorizedPlayer.publicKey,
              vault: vaultPda,
              vaultTokenAccount: vaultTokenAccountPda,
              playerTokenAccount: unauthorizedTokenAccount.address,
              tokenProgram: spl.TOKEN_PROGRAM_ID,
            })
            .signers([unauthorizedPlayer])
            .rpc();
          expect.fail("Should have thrown an error");
        } catch (error) {
          // Should fail because game.has_one = player constraint is violated
          expect(error.message).to.include("game");
        }
      });
    });
  });
});





  //   describe("Unauthorized Access", () => {
  //     it("Should fail when non-owner tries to place bet", async () => {
  //       const unauthorizedPlayer = Keypair.generate();
  //       const betAmount = new anchor.BN(1000000);
  //       const choice = { heads: {} };

  //       try {
  //         await program.methods
  //           .placeBet(choice, betAmount)
  //           .accounts({
  //             game: gamePda,
  //             player: unauthorizedPlayer.publicKey,
  //             vault: vaultPda,
  //             systemProgram: anchor.web3.SystemProgram.programId,
  //           })
  //           .signers([unauthorizedPlayer])
  //           .rpc();
  //         expect.fail("Should have thrown an error");
  //       } catch (error) {
  //         // The has_one constraint error should mention the account that failed
  //         expect(error.message).to.include("game");
  //       }
  //     });

  //     it("Should fail when non-owner tries to flip coin", async () => {
  //       // First place a bet with authorized player to reach betPlaced state
  //       const betAmount = new anchor.BN(1000000);
  //       const choice = { heads: {} };

  //       await program.methods
  //         .placeBet(choice, betAmount)
  //         .accounts({
  //           game: gamePda,
  //           player: testPlayer.publicKey,
  //           vault: vaultPda,
  //           systemProgram: anchor.web3.SystemProgram.programId,
  //         })
  //         .signers([testPlayer])
  //         .rpc();

  //       // Now try to flip coin with unauthorized player
  //       const unauthorizedPlayer = Keypair.generate();

  //       try {
  //         await program.methods
  //           .flipCoin()
  //           .accounts({
  //             game: gamePda,
  //             player: unauthorizedPlayer.publicKey,
  //             vault: vaultPda,
  //             systemProgram: anchor.web3.SystemProgram.programId,
  //           })
  //           .signers([unauthorizedPlayer])
  //           .rpc();
  //         expect.fail("Should have thrown an error");
  //       } catch (error) {
  //         // The has_one constraint error should mention the account that failed
  //         expect(error.message).to.include("game");
  //       }
  //     });
  //   });
  // });
// });