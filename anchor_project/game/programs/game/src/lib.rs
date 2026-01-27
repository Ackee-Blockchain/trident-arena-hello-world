use anchor_lang::prelude::*;
use instructions::*;
use enums::*;

pub mod instructions;
pub mod state;
pub mod errors;
pub mod enums;

declare_id!("4dX8aftvdJ1FDxmj7SVayvdr1Eg8zW1y2aXhAYvW7TbJ");

#[program]
pub mod game {
    use super::*;

    pub fn initialize_game(ctx: Context<InitializeGame>) -> Result<()> {
        instructions::initialize_game(ctx)
    }

    pub fn place_bet(ctx: Context<PlaceBet>, choice: Choice, bet_amount: u64) -> Result<()> {
        instructions::place_bet(ctx, choice, bet_amount)
    }

    pub fn flip_coin(ctx: Context<FlipCoin>) -> Result<()> {
        instructions::flip_coin(ctx)
    }

    pub fn reset_game(ctx: Context<ResetGame>) -> Result<()> {
        instructions::reset_game(ctx)
    }

    pub fn initialize_vault(ctx: Context<InitializeVault>) -> Result<()> {
        instructions::initialize_vault(ctx)
    }

    pub fn fund_vault(ctx: Context<FundVault>, amount: u64) -> Result<()> {
        instructions::fund_vault(ctx, amount)
    }
}
