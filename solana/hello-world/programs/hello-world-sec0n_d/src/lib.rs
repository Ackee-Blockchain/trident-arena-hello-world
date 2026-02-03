use anchor_lang::prelude::*;

declare_id!("63XpHRGL1LNaiZrAaNsVPZXC92iPH5FYLfskGVBG2Zzq");

#[program]
pub mod hello_world_sec0n_d {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
