// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { ERC20 } from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title TestUSD
 * @notice Simple faucet test token with 6 decimals. Supports one-time claim for frontend faucet functionality.
 */
contract TestUSD is ERC20, Ownable {
    uint8 private constant _DECIMALS = 6;
    uint256 public constant FAUCET_AMOUNT = 1_000 * 10**_DECIMALS; // 1000 tUSD per address

    mapping(address => bool) public claimed;

    event FaucetClaimed(address indexed user, uint256 amount);

    constructor() ERC20("Test USD", "tUSD") Ownable(msg.sender) {
        // Pre-mint initial liquidity to deployer
        _mint(msg.sender, 10_000 * 10**_DECIMALS);
    }

    function decimals() public pure override returns (uint8) {
        return _DECIMALS;
    }

    function claim() external {
        require(!claimed[msg.sender], "Already claimed");
        claimed[msg.sender] = true;
        _mint(msg.sender, FAUCET_AMOUNT);
        emit FaucetClaimed(msg.sender, FAUCET_AMOUNT);
    }

    /// @notice Admin can mint additional tokens (convenient for replenishing faucet during testing)
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
