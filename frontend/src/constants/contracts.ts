import { Address } from 'viem';

export const EMBER_SPORTS_POOL_ADDRESS = (
  import.meta.env.VITE_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000'
).toLowerCase() as Address;

export const TESTUSD_ADDRESS = (
  import.meta.env.VITE_TESTUSD_ADDRESS || '0x0000000000000000000000000000000000000000'
).toLowerCase() as Address;

export const EMBER_SPORTS_POOL_ABI = [
  { inputs: [], name: 'owner', outputs: [{ internalType: 'address', name: '', type: 'address' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'stakeToken', outputs: [{ internalType: 'address', name: '', type: 'address' }], stateMutability: 'view', type: 'function' },
  {
    inputs: [],
    name: 'listMarkets',
    outputs: [{ internalType: 'string[]', name: '', type: 'string[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'marketId', type: 'string' }],
    name: 'getMarket',
    outputs: [
      { internalType: 'string', name: 'lineType', type: 'string' },
      { internalType: 'string', name: 'description', type: 'string' },
      { internalType: 'string', name: 'league', type: 'string' },
      { internalType: 'address', name: 'resolver', type: 'address' },
      { internalType: 'uint256', name: 'sharePrice', type: 'uint256' },
      { internalType: 'uint256', name: 'lockTime', type: 'uint256' },
      { internalType: 'uint8', name: 'status', type: 'uint8' },
      { internalType: 'uint8', name: 'winningOutcome', type: 'uint8' },
      { internalType: 'bool', name: 'pushAll', type: 'bool' },
      { internalType: 'uint256', name: 'prizePool', type: 'uint256' },
      { internalType: 'uint256', name: 'totalShares', type: 'uint256' },
      { internalType: 'string[]', name: 'outcomeNames', type: 'string[]' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'marketId', type: 'string' }],
    name: 'getOutcomeSnapshot',
    outputs: [
      {
        components: [
          { internalType: 'string', name: 'name', type: 'string' },
          { internalType: 'uint256', name: 'publicVolume', type: 'uint256' },
          { internalType: 'uint64', name: 'revealedShares', type: 'uint64' },
          { internalType: 'bool', name: 'decryptable', type: 'bool' },
          { internalType: 'bytes32', name: 'decryptHandle', type: 'bytes32' },
        ],
        internalType: 'struct EmberSportsPool.OutcomeSnapshot[]',
        name: '',
        type: 'tuple[]',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
    ],
    name: 'getPosition',
    outputs: [
      {
        components: [
          { internalType: 'bool', name: 'exists', type: 'bool' },
          { internalType: 'bool', name: 'claimed', type: 'bool' },
          { internalType: 'bool', name: 'decryptable', type: 'bool' },
          { internalType: 'uint64', name: 'revealedShares', type: 'uint64' },
          { internalType: 'bytes32', name: 'decryptHandle', type: 'bytes32' },
          { internalType: 'uint256', name: 'contribution', type: 'uint256' },
        ],
        internalType: 'struct EmberSportsPool.PositionView',
        name: '',
        type: 'tuple',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'marketId', type: 'string' }],
    name: 'marketParticipants',
    outputs: [{ internalType: 'address[]', name: '', type: 'address[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'string', name: 'lineType', type: 'string' },
      { internalType: 'string', name: 'description', type: 'string' },
      { internalType: 'string', name: 'league', type: 'string' },
      { internalType: 'string[]', name: 'outcomeNames', type: 'string[]' },
      { internalType: 'uint256', name: 'sharePrice', type: 'uint256' },
      { internalType: 'uint256', name: 'duration', type: 'uint256' },
      { internalType: 'address', name: 'resolver', type: 'address' },
    ],
    name: 'createMarket',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { internalType: 'uint256', name: 'paymentAmount', type: 'uint256' },
      { internalType: 'bytes32', name: 'encryptedShares', type: 'bytes32' },
      { internalType: 'bytes', name: 'shareProof', type: 'bytes' },
    ],
    name: 'placeWager',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'marketId', type: 'string' }],
    name: 'requestExposureReveal',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'bytes', name: 'cleartexts', type: 'bytes' },
      { internalType: 'bytes', name: 'proof', type: 'bytes' },
    ],
    name: 'submitExposureTotals',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
    ],
    name: 'resolveMarket',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'string', name: 'marketId', type: 'string' }],
    name: 'cancelMarket',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
    ],
    name: 'requestPositionReveal',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { internalType: 'bytes', name: 'clearValue', type: 'bytes' },
      { internalType: 'bytes', name: 'proof', type: 'bytes' },
    ],
    name: 'submitPositionShares',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
    ],
    name: 'claimWinnings',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { internalType: 'uint64', name: 'sellAmount', type: 'uint64' },
    ],
    name: 'sellRevealedShares',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'string', name: 'marketId', type: 'string' },
      { internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
    ],
    name: 'claimRefund',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: false, internalType: 'string', name: 'lineType', type: 'string' },
      { indexed: false, internalType: 'uint8', name: 'outcomeCount', type: 'uint8' },
      { indexed: false, internalType: 'uint256', name: 'lockTime', type: 'uint256' },
      { indexed: false, internalType: 'address', name: 'resolver', type: 'address' },
    ],
    name: 'MarketCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { indexed: false, internalType: 'uint64', name: 'shareAmount', type: 'uint64' },
      { indexed: false, internalType: 'uint256', name: 'paid', type: 'uint256' },
    ],
    name: 'WagerPlaced',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: false, internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { indexed: false, internalType: 'bytes32', name: 'handle', type: 'bytes32' },
    ],
    name: 'ExposureDecryptable',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: false, internalType: 'uint64[]', name: 'totals', type: 'uint64[]' },
    ],
    name: 'ExposureSubmitted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: false, internalType: 'uint8', name: 'winningOutcome', type: 'uint8' },
      { indexed: false, internalType: 'uint64', name: 'shares', type: 'uint64' },
      { indexed: false, internalType: 'bool', name: 'pushAll', type: 'bool' },
    ],
    name: 'MarketResolved',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [{ indexed: true, internalType: 'string', name: 'marketId', type: 'string' }],
    name: 'MarketCancelled',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { indexed: false, internalType: 'bytes32', name: 'handle', type: 'bytes32' },
    ],
    name: 'PositionDecryptable',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { indexed: false, internalType: 'uint64', name: 'shares', type: 'uint64' },
    ],
    name: 'PositionRevealed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'PrizeClaimed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'RefundClaimed',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'string', name: 'marketId', type: 'string' },
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: false, internalType: 'uint8', name: 'outcomeId', type: 'uint8' },
      { indexed: false, internalType: 'uint64', name: 'shareAmount', type: 'uint64' },
      { indexed: false, internalType: 'uint256', name: 'payout', type: 'uint256' },
    ],
    name: 'SharesSold',
    type: 'event',
  },
];

export const ERC20_ABI = [
  { inputs: [], name: 'decimals', outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'symbol', outputs: [{ internalType: 'string', name: '', type: 'string' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'address', name: 'account', type: 'address' }], name: 'balanceOf', outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }], stateMutability: 'view', type: 'function' },
  {
    inputs: [
      { internalType: 'address', name: 'owner', type: 'address' },
      { internalType: 'address', name: 'spender', type: 'address' },
    ],
    name: 'allowance',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'spender', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'recipient', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'sender', type: 'address' },
      { internalType: 'address', name: 'recipient', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'transferFrom',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export const TESTUSD_ABI = [
  { inputs: [], name: 'claim', outputs: [], stateMutability: 'nonpayable', type: 'function' },
  { inputs: [], name: 'decimals', outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }], stateMutability: 'view', type: 'function' },
  { inputs: [], name: 'symbol', outputs: [{ internalType: 'string', name: '', type: 'string' }], stateMutability: 'view', type: 'function' },
  { inputs: [{ internalType: 'address', name: 'account', type: 'address' }], name: 'balanceOf', outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }], stateMutability: 'view', type: 'function' },
  {
    inputs: [
      { internalType: 'address', name: 'spender', type: 'address' },
      { internalType: 'uint256', name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;
