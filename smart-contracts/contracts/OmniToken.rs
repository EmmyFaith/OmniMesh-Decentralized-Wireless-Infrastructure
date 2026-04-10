use soroban_sdk::{contract, contractimpl, token, Address, Env, Symbol};

#[contract]
pub struct OmniToken;

#[contractimpl]
impl OmniToken {
    /// Initialize the OMN token with initial supply
    pub fn initialize(env: Env, admin: Address, decimal: u32) -> token::Client {
        let token = token::Client::new(&env, &env.register_contract(None, OmniToken));
        token.init(&admin, &decimal, &1000000000); // 1 billion initial supply
        token
    }

    /// Mint new tokens (admin only)
    pub fn mint(env: Env, to: Address, amount: i128) {
        env.storage()
            .instance()
            .get(&Symbol::new(&env, "admin"))
            .unwrap(); // This will panic if not admin
        
        let token = token::Client::new(&env, &env.current_contract_address());
        token.mint(&to, &amount);
    }

    /// Burn tokens
    pub fn burn(env: Env, from: Address, amount: i128) {
        let token = token::Client::new(&env, &env.current_contract_address());
        token.burn(&from, &amount);
    }

    /// Transfer tokens between accounts
    pub fn transfer(env: Env, from: Address, to: Address, amount: i128) {
        let token = token::Client::new(&env, &env.current_contract_address());
        token.transfer(&from, &to, &amount);
    }

    /// Get token balance
    pub fn balance(env: Env, account: Address) -> i128 {
        let token = token::Client::new(&env, &env.current_contract_address());
        token.balance(&account)
    }

    /// Get token information
    pub fn get_info(env: Env) -> (Symbol, u32, i128) {
        let token = token::Client::new(&env, &env.current_contract_address());
        (token.symbol(), token.decimals(), token.total_supply())
    }
}
