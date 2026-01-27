use anchor_lang::prelude::*;
use crate::enums::*;
use crate::state::{Game, Vault};

pub fn initialize_game(ctx: Context<InitializeGame>) -> Result<()> {
    let game = &mut ctx.accounts.game;
    game.player = ctx.accounts.player.key();
    game.bet_amount = 0;
    game.player_choice = Choice::Heads;
    game.coin_result = Choice::Heads;
    game.game_state = GameState::Waiting;
    game.created_at = Clock::get()?.unix_timestamp;
    game.total_games = 0;
    game.total_wins = 0;
    game.total_losses = 0;
    game.last_game_result = GameResult::None;

    Ok(())
}

#[derive(Accounts)]
pub struct InitializeGame<'info> {
    #[account(mut)]
    pub player: Signer<'info>,

    #[account(
        init,
        payer = player,
        seeds = [b"game", player.key().as_ref()],
        bump,
        space = 8 + Game::INIT_SPACE,
    )]
    pub game: Account<'info, Game>,

    pub system_program: Program<'info, System>,
}