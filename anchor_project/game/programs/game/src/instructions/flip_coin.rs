use anchor_lang::prelude::*;
use anchor_spl::token::{self, Transfer, Token, TokenAccount};
use crate::enums::*;
use crate::state::{Game, Vault};
use crate::errors::HeadsOrTailsError;

pub fn flip_coin(ctx: Context<FlipCoin>) -> Result<()> {
    let game = &mut ctx.accounts.game;
    let vault = &mut ctx.accounts.vault;

    require!(
        game.game_state == GameState::BetPlaced,
        HeadsOrTailsError::NoBetPlaced
    );
    require!(game.bet_amount > 0, HeadsOrTailsError::InvalidBetAmount);

    // Pseudo-random result (⚠️ insecure, just demo)
    let clock = Clock::get()?;
    let coin_result = if clock.slot % 2 == 0 {
        Choice::Heads
    } else {
        Choice::Tails
    };

    game.coin_result = coin_result;
    game.game_state = GameState::Completed;
    game.total_games += 1;

    // Always unlock reserved liquidity
    vault.locked_liquidity = vault
        .locked_liquidity
        .saturating_sub(game.bet_amount * 2);

    if game.player_choice == game.coin_result {
        game.last_game_result = GameResult::Won;
        game.total_wins += 1;

        // ✅ Transfer winnings from vault_token_account to player_token_account
        let seeds: &[&[u8]] = &[
            b"vault",
            &[ctx.bumps.vault],
        ];
        let signer = &[&seeds[..]];

        let cpi_accounts = Transfer {
            from: ctx.accounts.vault_token_account.to_account_info(),
            to: ctx.accounts.player_token_account.to_account_info(),
            authority: ctx.accounts.vault.to_account_info(),
        };
        let cpi_ctx =
            CpiContext::new_with_signer(ctx.accounts.token_program.to_account_info(), cpi_accounts, signer);

        token::transfer(cpi_ctx, game.bet_amount * 2)?;
    } else {
        game.last_game_result = GameResult::Lost;
        game.total_losses += 1;
    }

    Ok(())
}

#[derive(Accounts)]
pub struct FlipCoin<'info> {
    #[account(mut)]
    pub player: Signer<'info>,

    #[account(
        mut,
        seeds = [b"game", player.key().as_ref()],
        bump,
        has_one = player
    )]
    pub game: Account<'info, Game>,

    /// Vault metadata PDA
    #[account(
        mut,
        seeds = [b"vault"],
        bump,
    )]
    pub vault: Account<'info, Vault>,

    /// SPL token account that holds funds (owned by PDA authority)
    #[account(
        mut,
        seeds = [b"vault_token_account"],
        bump,
    )]
    pub vault_token_account: Account<'info, TokenAccount>,

    /// Player’s token account (must match same mint as vault_token_account)
    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}
