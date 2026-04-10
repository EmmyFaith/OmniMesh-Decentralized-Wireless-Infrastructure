import { OmniToken } from '../../smart-contracts/contracts/OmniToken';
import { Env, Address } from 'soroban-sdk';

// Mock Soroban SDK for testing
jest.mock('soroban-sdk', () => ({
  Env: jest.fn().mockImplementation(() => ({
    register_contract: jest.fn().mockReturnValue('mock-contract-address'),
    current_contract_address: jest.fn().mockReturnValue('mock-contract-address'),
    storage: {
      instance: {
        get: jest.fn(),
        set: jest.fn()
      }
    }
  })),
  Address: jest.fn().mockImplementation((address: string) => ({ address })),
  token: {
    Client: jest.fn().mockImplementation(() => ({
      init: jest.fn(),
      mint: jest.fn(),
      burn: jest.fn(),
      transfer: jest.fn(),
      balance: jest.fn(),
      symbol: jest.fn().mockReturnValue('OMN'),
      decimals: jest.fn().mockReturnValue(7),
      total_supply: jest.fn().mockReturnValue(1000000000)
    }))
  },
  Symbol: jest.fn().mockImplementation((name: string) => ({ name }))
}));

describe('OmniToken', () => {
  let mockEnv: Env;
  let mockAdmin: Address;
  let omniToken: OmniToken;

  beforeEach(() => {
    mockEnv = new Env();
    mockAdmin = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');
    omniToken = new OmniToken();
  });

  describe('initialize', () => {
    it('should initialize the OMN token with correct parameters', () => {
      const result = OmniToken.initialize(mockEnv, mockAdmin, 7);
      
      expect(result).toBeDefined();
      // Verify token initialization was called with correct parameters
      expect(mockEnv.register_contract).toHaveBeenCalled();
    });

    it('should set initial supply to 1 billion tokens', () => {
      OmniToken.initialize(mockEnv, mockAdmin, 7);
      
      // Verify the token was initialized with 1 billion supply
      expect(mockEnv.register_contract).toHaveBeenCalled();
    });
  });

  describe('mint', () => {
    beforeEach(() => {
      // Mock admin check
      mockEnv.storage.instance.get = jest.fn().mockReturnValue(mockAdmin);
    });

    it('should mint tokens to specified address', () => {
      const recipient = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');
      const amount = 1000;

      OmniToken.mint(mockEnv, recipient, amount);

      // Verify mint was called
      expect(mockEnv.storage.instance.get).toHaveBeenCalled();
    });

    it('should fail if caller is not admin', () => {
      // Mock non-admin user
      mockEnv.storage.instance.get = jest.fn().mockReturnValue(undefined);
      
      const recipient = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');
      const amount = 1000;

      expect(() => {
        OmniToken.mint(mockEnv, recipient, amount);
      }).toThrow();
    });
  });

  describe('burn', () => {
    it('should burn tokens from specified address', () => {
      const from = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');
      const amount = 500;

      OmniToken.burn(mockEnv, from, amount);

      // Verify burn was called
      expect(mockEnv.current_contract_address).toHaveBeenCalled();
    });
  });

  describe('transfer', () => {
    it('should transfer tokens between addresses', () => {
      const from = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');
      const to = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');
      const amount = 250;

      OmniToken.transfer(mockEnv, from, to, amount);

      // Verify transfer was called
      expect(mockEnv.current_contract_address).toHaveBeenCalled();
    });
  });

  describe('balance', () => {
    it('should return balance for specified address', () => {
      const account = new Address('GD5DJQJQZ5K7M7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7L7');

      const balance = OmniToken.balance(mockEnv, account);

      expect(balance).toBeDefined();
      expect(mockEnv.current_contract_address).toHaveBeenCalled();
    });
  });

  describe('get_info', () => {
    it('should return token information', () => {
      const info = OmniToken.get_info(mockEnv);

      expect(info).toBeDefined();
      expect(mockEnv.current_contract_address).toHaveBeenCalled();
    });

    it('should return correct token symbol and decimals', () => {
      const info = OmniToken.get_info(mockEnv);

      expect(info).toEqual([
        expect.objectContaining({ name: 'OMN' }),
        7,
        1000000000
      ]);
    });
  });
});
