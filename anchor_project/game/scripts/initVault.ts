import * as anchor from "@coral-xyz/anchor";
import { PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY } from "@solana/web3.js";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { Game } from "../target/types/game";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.Game as anchor.Program<Game>;

  // Derive PDAs
  const [vaultPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault")],
    program.programId
  );

  const [vaultTokenAccountPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("vault_token_account")],
    program.programId
  );

  console.log("Vault PDA:", vaultPda.toBase58());
  console.log("Vault Token Account PDA:", vaultTokenAccountPda.toBase58());

  // You must already have a token mint created for your game
  // Replace this with your real mint address
  // const tokenMint = new PublicKey("So11111111111111111111111111111111111111112");
  const tokenMint = new PublicKey("Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr");

  const tx = await program.methods
    .initializeVault()
    .accounts({
      admin: provider.wallet.publicKey,
      vault: vaultPda,
      vaultTokenAccount: vaultTokenAccountPda,
      tokenMint,
      systemProgram: SystemProgram.programId,
      tokenProgram: TOKEN_PROGRAM_ID,
      rent: SYSVAR_RENT_PUBKEY,
    })
    .rpc();

  console.log("✅ Vault initialized, tx:", tx);
}

main().catch((err) => {
  console.error("❌ Error initializing vault:", err);
});
