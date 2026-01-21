use solana_program::{
    account_info::AccountInfo, entrypoint, entrypoint::ProgramResult, msg, pubkey::Pubkey,
};

mod instructions;
use instructions::*;

entrypoint!(process_instruction);

pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    let instruction = instruction_data
        .get(0)
        .ok_or(solana_program::program_error::ProgramError::InvalidInstructionData)?;

    match instruction {
        0 => {
            msg!("Instruction: Mint");
            process_mint(program_id, accounts)
        }
        1 => {
            msg!("Instruction: Burn");
            process_burn(program_id, accounts)
        }
        2 => {
            msg!("Instruction: Stake");
            process_stake(program_id, accounts)
        }
        3 => {
            msg!("Instruction: Unstake");
            process_unstake(program_id, accounts)
        }
        4 => {
            msg!("Instruction: Claim");
            process_claim(program_id, accounts)
        }
        _ => Err(solana_program::program_error::ProgramError::InvalidInstructionData),
    }
}
