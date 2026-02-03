use anchor_lang::prelude::*;

declare_id!("7tjv7x8gSf67kKg2i9V97r6WLxphtTVNmDxwXo7PRA4q");

#[program]
pub mod hello_world {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
