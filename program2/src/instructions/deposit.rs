use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint::ProgramResult,
    msg,
    pubkey::Pubkey,
};

pub fn process_deposit(_program_id: &Pubkey, accounts: &[AccountInfo]) -> ProgramResult {
    let account_iter = &mut accounts.iter();

    let _account1 = next_account_info(account_iter)?;
    let _account2 = next_account_info(account_iter)?;
    let _account3 = next_account_info(account_iter)?;
    let _account4 = next_account_info(account_iter)?;
    let _account5 = next_account_info(account_iter)?;
    let _account6 = next_account_info(account_iter)?;
    let _account7 = next_account_info(account_iter)?;
    let _account8 = next_account_info(account_iter)?;
    let _account9 = next_account_info(account_iter)?;
    let _account10 = next_account_info(account_iter)?;

    msg!("Deposit instruction executed with 10 accounts");
    Ok(())
}
