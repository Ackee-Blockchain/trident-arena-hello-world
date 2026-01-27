use anchor_lang::prelude::*;
use anchor_spl::token::{self, Transfer, Token, TokenAccount};
use crate::state::Vault;

pub fn fund_vault(ctx: Context<FundVault>, amount: u64) -> Result<()> {
    // Transfer tokens from admin to vault_token_account
    let cpi_accounts = Transfer {
        from: ctx.accounts.admin_token_account.to_account_info(),
        to: ctx.accounts.vault_token_account.to_account_info(),
        authority: ctx.accounts.admin.to_account_info(),
    };
    let cpi_ctx = CpiContext::new(ctx.accounts.token_program.to_account_info(), cpi_accounts);

    token::transfer(cpi_ctx, amount)?;

    Ok(())
}

#[derive(Accounts)]
pub struct FundVault<'info> {
    #[account(mut)]
    pub admin: Signer<'info>,

    /// Vault metadata PDA
    #[account(
        mut,
        seeds = [b"vault"],
        bump,
    )]
    pub vault: Account<'info, Vault>,

    /// PDA token account that holds the funds
    #[account(
        mut,
        seeds = [b"vault_token_account"],
        bump,
    )]
    pub vault_token_account: Account<'info, TokenAccount>,

    /// Admin’s token account (must match same mint as vault_token_account)
    #[account(mut)]
    pub admin_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}
