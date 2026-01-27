use anchor_lang::prelude::*;
use crate::enums::*;
use crate::state::Game;
use crate::errors::HeadsOrTailsError;

pub fn reset_game(ctx: Context<ResetGame>) -> Result<()> {
    let game = &mut ctx.accounts.game;

    require!(game.game_state == GameState::Completed, HeadsOrTailsError::GameNotCompleted);

    game.bet_amount = 0;
    game.player_choice = Choice::Heads;
    game.coin_result = Choice::Heads;
    game.game_state = GameState::Waiting;
    game.last_game_result = GameResult::None;

    Ok(())
}

#[derive(Accounts)]
pub struct ResetGame<'info> {
    #[account(
        mut,
        seeds = [b"game", player.key().as_ref()],
        bump,
        has_one = player
    )]
    pub game: Account<'info, Game>,

    pub player: Signer<'info>,
}