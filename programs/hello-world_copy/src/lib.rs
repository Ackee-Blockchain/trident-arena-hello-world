use anchor_lang::prelude::*;

declare_id!("48pySCSkY8fQHiCw3pCnqXcvBW4W7ETvFz76Fooqk84Z");

#[program]
pub mod hello_world_copy {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);


        ctx.accounts.storage.amount = 0;
        ctx.accounts.storage.owner = ctx.accounts.owner.key();
        ctx.accounts.storage.created_at = Clock::get()?.unix_timestamp as u64;

        Ok(())
    }


    pub fn update_amount(ctx: Context<UpdateAmount>, amount: u64) -> Result<()> {
        ctx.accounts.storage.amount = amount;
        Ok(())
    }

    pub fn close_account(ctx: Context<CloseAccount>) -> Result<()> {

        msg!("Closing account for: {:?}", ctx.accounts.storage.owner);

        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize<'info> {
    #[account(
        init, 
        payer = owner, 
        space = 8 + Storage::INIT_SPACE
    )]
    pub storage: Account<'info, Storage>,
    #[account(mut)]
    pub owner: Signer<'info>,
    pub system_program: Program<'info, System>,
}


#[derive(Accounts)]
pub struct UpdateAmount<'info> {
    #[account(
        mut,
        has_one = owner,
    )]
    pub storage: Account<'info, Storage>,
    #[account(mut)]
    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct CloseAccount<'info> {
    #[account(
        mut, 
        has_one = owner, 
        close = owner
    )]
    pub storage: Account<'info, Storage>,
    #[account(mut)]
    pub owner: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct Storage {
    pub amount: u64,
    pub owner: Pubkey,
    pub created_at: u64,
}
