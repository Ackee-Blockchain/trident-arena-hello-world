use anchor_lang::prelude::*;


#[error_code]
pub enum HeadsOrTailsError {
    #[msg("Game is not ready for betting")]
    GameNotReady,
    #[msg("No bet has been placed")]
    NoBetPlaced,
    #[msg("Game has not been completed yet")]
    GameNotCompleted,
    #[msg("Invalid bet amount")]
    InvalidBetAmount,
    #[msg("Insufficient funds in vault")]
    InsufficientFundsInVault,
    #[msg("Not enough available liquidity")]
    NotEnoughAvailableLiquidity,
}