use solana_program::{account_info::AccountInfo, entrypoint::ProgramResult, msg, pubkey::Pubkey};

use crate::instructions::*;

pub fn dispatch(program_id: &Pubkey, accounts: &[AccountInfo], instruction: &u8) -> ProgramResult {
    match instruction {
        0 => {
            msg!("Instruction: Initialize");
            process_initialize(program_id, accounts)
        }
        1 => {
            msg!("Instruction: Update");
            process_update(program_id, accounts)
        }
        2 => {
            msg!("Instruction: Close");
            process_close(program_id, accounts)
        }
        _ => Err(solana_program::program_error::ProgramError::InvalidInstructionData),
    }
}
