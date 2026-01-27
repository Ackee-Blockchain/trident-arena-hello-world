use anchor_lang::prelude::*;
use anchor_spl::token::{self, Transfer, Token, TokenAccount};
use crate::enums::*;
use crate::state::{Game, Vault};
use crate::errors::HeadsOrTailsError;

pub fn place_bet(ctx: Context<PlaceBet>, choice: Choice, bet_amount: u64) -> Result<()> {
    let game = &mut ctx.accounts.game;
    let vault = &mut ctx.accounts.vault;

    require!(
        game.game_state == GameState::Waiting,
        HeadsOrTailsError::GameNotReady
    );
    require!(bet_amount > 0, HeadsOrTailsError::InvalidBetAmount);

    // Ensure vault has enough liquidity available to cover potential win
    let available = ctx.accounts.vault_token_account.amount - vault.locked_liquidity;
    require!(
        available >= bet_amount * 2,
        HeadsOrTailsError::NotEnoughAvailableLiquidity
    );

    // Reserve liquidity for potential payout
    vault.locked_liquidity += bet_amount * 2;

    // Transfer player's bet into vault_token_account
    let cpi_accounts = Transfer {
        from: ctx.accounts.player_token_account.to_account_info(),
        to: ctx.accounts.vault_token_account.to_account_info(),
        authority: ctx.accounts.player.to_account_info(),
    };
    let cpi_ctx = CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts);

    token::transfer(cpi_ctx, bet_amount)?;

    // Update game state
    game.player_choice = choice;
    game.bet_amount = bet_amount;
    game.game_state = GameState::BetPlaced;

    Ok(())
}

#[derive(Accounts)]
pub struct PlaceBet<'info> {
    #[account(mut)]
    pub player: Signer<'info>,

    #[account(
        mut,
        seeds = [b"game", player.key().as_ref()],
        bump,
        has_one = player
    )]
    pub game: Account<'info, Game>,

    /// Vault metadata
    #[account(
        mut,
        seeds = [b"vault"],
        bump,
    )]
    pub vault: Account<'info, Vault>,

    /// SPL token account that holds the vault funds
    #[account(
        mut,
        seeds = [b"vault_token_account"],
        bump,
    )]
    pub vault_token_account: Account<'info, TokenAccount>,

    /// Player’s token account (same mint as vault)
    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}
