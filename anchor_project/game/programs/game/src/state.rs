use anchor_lang::prelude::*;
use crate::enums::*;

#[account]
#[derive(InitSpace)]
pub struct Game {
    pub player: Pubkey,
    pub bet_amount: u64,
    pub player_choice: Choice,
    pub coin_result: Choice,
    pub game_state: GameState,
    pub created_at: i64,
    pub total_games: u64,
    pub total_wins: u64,
    pub total_losses: u64,
    pub last_game_result: GameResult,
}

#[account]
#[derive(InitSpace)]
pub struct Vault {
    pub authority: Pubkey,
    pub token_mint: Pubkey,
    pub token_account: Pubkey, 
    pub locked_liquidity: u64,
}

