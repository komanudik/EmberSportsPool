# EmberSportsPool - Privacy-Preserving Sports Betting Platform

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://embersportspool.vercel.app)
[![Video Demo](https://img.shields.io/badge/video-demo-blue)](https://embersportspool.vercel.app/bet_test.mp4)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.24-blue)](https://soliditylang.org/)
[![fhEVM](https://img.shields.io/badge/fhEVM-0.9.1-purple)](https://docs.zama.ai/fhevm)
[![Network](https://img.shields.io/badge/network-Sepolia-orange)](https://sepolia.etherscan.io/)

> A decentralized sports betting platform leveraging Fully Homomorphic Encryption (FHE) to protect bet amounts while maintaining public market metadata and payment transparency.

## 📺 Demo

- **Live Application**: https://embersportspool.vercel.app
- **Video Walkthrough**: https://embersportspool.vercel.app/bet_test.mp4

## 🎯 Project Overview

EmberSportsPool is a privacy-preserving sports prediction market built on Ethereum Sepolia testnet, utilizing Zama's fhEVM v0.9.1 for Fully Homomorphic Encryption. The platform enables users to place bets on various sports events (NBA, NFL, MLB, NHL, Soccer, Tennis) while keeping individual bet amounts encrypted on-chain, ensuring fairness and preventing front-running.

### Why FHE?

Traditional blockchain betting platforms face critical privacy challenges:
- **Front-running**: Large bets visible in mempool can be front-run, affecting odds
- **Whale tracking**: Public bet amounts allow copying strategies of successful bettors
- **Market manipulation**: Transparent positions enable coordinated manipulation
- **Privacy concerns**: Users don't want their betting behavior publicly visible

**FHE Solution**: By encrypting bet shares on-chain using Fully Homomorphic Encryption, EmberSportsPool ensures:
- ✅ Bet amounts remain private until settlement
- ✅ No one can see total pool size during betting period
- ✅ Fair odds calculation without information asymmetry
- ✅ Computational operations on encrypted data (addition, comparison) without decryption

---

## 🔐 Privacy Model: Plaintext vs Ciphertext

### Plaintext (Public On-Chain Data)

The following information is stored in plaintext and visible to everyone:

| Data Type | Visibility | Rationale |
|-----------|-----------|-----------|
| **Market Metadata** | Public | Market ID, league, description, outcome names | Essential for discovery and participation |
| **Payment Amount** | Public | ERC-20 token transfer amount | Required for token contract interaction |
| **Share Price** | Public | Fixed price per share (e.g., 1 tUSD) | Determines bet calculation |
| **Lock Time** | Public | Market betting deadline timestamp | Critical for time-based rules |
| **Market Status** | Public | Trading/Locked/Exposing/Resolved/Cancelled | State machine visibility |
| **Total Prize Pool** | Public | Accumulated payment sum | Transparent reward pool |
| **Resolver Address** | Public | Oracle responsible for settlement | Accountability |

**Why Public?**
- Market discovery and user experience require visible metadata
- ERC-20 transfers are inherently public due to token contract events
- Transparency in rules (share price, deadlines) builds trust
- Post-settlement, prize pool distribution must be verifiable

### Ciphertext (FHE-Encrypted Data)

The following sensitive data is encrypted using `euint64` (FHE encrypted 64-bit unsigned integers):

| Data Type | Encryption | Decryption Trigger | Purpose |
|-----------|-----------|-------------------|---------|
| **Individual Bet Shares** | `euint64` | User-initiated reveal request | Prevents whale tracking and position copying |
| **Per-Outcome Total Shares** | `euint64` (sum of all bets) | Post-locktime exposure reveal | Hides true pool distribution until betting closes |
| **User Position Cipher** | `euint64` | Only after market resolution | Privacy during settlement claim |

**Encryption Flow:**
1. **Client-side encryption** (via Zama Relayer SDK):
   ```typescript
   const { ciphertext, proof } = await encryptValue({
     value: shareCount,           // e.g., 100 shares
     userAddress: wallet.address,
     contractAddress: POOL_ADDRESS
   });
   ```

2. **On-chain storage** (Solidity):
   ```solidity
   position.shareCipher = FHE.fromExternal(encryptedShares, shareProof);
   outcome.encryptedShares = FHE.add(outcome.encryptedShares, position.shareCipher);
   ```

3. **Homomorphic operations** (no decryption needed):
   ```solidity
   // Add encrypted values without revealing amounts
   euint64 totalShares = FHE.add(existingShares, newShares);
   ```

4. **Decryption via Gateway** (only when authorized):
   ```solidity
   // Request decryption after market locks
   bytes32 handle = FHE.makePubliclyDecryptable(outcome.encryptedShares);
   // Later: submit decrypted result with signature proof
   outcome.revealedShares = decryptedValue;
   ```

**Why Encrypted?**
- **Prevent front-running**: Mempool watchers can't see bet sizes
- **Fair market**: No information asymmetry between early/late bettors
- **Privacy preservation**: Individual betting patterns remain confidential
- **Anti-manipulation**: Impossible to coordinate based on visible whale positions

---

## 🏗️ Technical Architecture

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
├─────────────────────────────────────────────────────────────────┤
│  • Vite 5.4 + TypeScript + React 18                             │
│  • Wagmi v2 (Ethereum interactions)                             │
│  • RainbowKit v2 (Wallet connection)                            │
│  • Zama Relayer SDK 0.3.0-5 (FHE encryption)                    │
│  • Shadcn/ui + Tailwind CSS (UI components)                     │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Zama Relayer Service                          │
├─────────────────────────────────────────────────────────────────┤
│  • Client-side: Creates encrypted inputs (euint64)              │
│  • Generates zero-knowledge proofs for encryption                │
│  • Decryption Gateway: Processes reveal requests                │
│  • Returns signed decryption results                             │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│              Ethereum Sepolia Testnet                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────────┐  │
│  │        EmberSportsPool.sol (Single Contract)              │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │  • Market Management (createMarket, resolveMarket)        │  │
│  │  • Bet Placement (placeWager with encrypted shares)       │  │
│  │  • FHE Operations (add, sum, decrypt via gateway)         │  │
│  │  • Prize Distribution (claimWinnings, claimRefund)        │  │
│  │  • Exposure Reveal (requestExposureReveal, submit)        │  │
│  └────────────────────┬──────────────────────────────────────┘  │
│                       │                                          │
│  ┌────────────────────▼──────────────────────────────────────┐  │
│  │              TestUSD.sol (ERC-20)                         │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │  • 6-decimal test token                                   │  │
│  │  • claim() faucet (1000 tUSD per address)                 │  │
│  │  • Standard ERC-20 approve/transferFrom                   │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow: Placing an Encrypted Bet

```
User Wallet                 Frontend                 Relayer SDK              Blockchain
    │                          │                          │                       │
    │  1. Connect Wallet       │                          │                       │
    ├─────────────────────────>│                          │                       │
    │                          │                          │                       │
    │  2. Select Market        │                          │                       │
    │     & Enter Amount       │                          │                       │
    │                          │                          │                       │
    │                          │  3. Create Encrypted     │                       │
    │                          │     Input (shareCount)   │                       │
    │                          ├─────────────────────────>│                       │
    │                          │                          │                       │
    │                          │  4. Return {ciphertext,  │                       │
    │                          │     proof}               │                       │
    │                          │<─────────────────────────┤                       │
    │                          │                          │                       │
    │  5. Request Signature    │                          │                       │
    │<─────────────────────────┤                          │                       │
    │                          │                          │                       │
    │  6. Sign Approval Tx     │                          │                       │
    ├─────────────────────────>│─────────────────────────────────────────────────>│
    │                          │                          │  approve(pool, amt)   │
    │                          │                          │                       │
    │                          │  7. Wait for confirmation│                       │
    │                          │<──────────────────────────────────────────────────┤
    │                          │                          │                       │
    │  8. Sign Bet Tx          │                          │                       │
    ├─────────────────────────>│─────────────────────────────────────────────────>│
    │                          │  placeWager(marketId, outcomeId, paymentAmt,     │
    │                          │              encryptedShares, proof)              │
    │                          │                          │                       │
    │                          │                          │  9. Store euint64     │
    │                          │                          │     Add to pool       │
    │                          │                          │                       │
    │  10. Bet Confirmed ✅    │                          │                       │
    │<─────────────────────────┴──────────────────────────┴───────────────────────┤
```

### Smart Contract Architecture

**Single-Contract Multi-Market Design:**
- All markets managed by one `EmberSportsPool` contract
- Markets identified by unique `marketId` (string)
- Each market contains array of outcomes with encrypted share totals
- Position tracking: `mapping(marketId => mapping(user => mapping(outcomeId => Position)))`

**Key FHE Operations:**
```solidity
// Import Zama fhEVM library
import { FHE, euint64, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";

// Convert external encrypted input to internal representation
euint64 shareCipher = FHE.fromExternal(encryptedShares, shareProof);

// Homomorphic addition (without decryption)
outcome.encryptedShares = FHE.add(outcome.encryptedShares, shareCipher);

// Request decryption via gateway
bytes32 handle = FHE.makePubliclyDecryptable(outcome.encryptedShares);

// Verify gateway signature and store result
require(FHE.checkSignatures(handle, signatures), "Invalid signature");
outcome.revealedShares = decryptedValue;
```

---

## 📦 Technology Stack

### Smart Contracts

| Dependency | Version | Purpose |
|-----------|---------|---------|
| `@fhevm/solidity` | ^0.9.1 | Core FHE library (euint64, FHE operations) |
| `@fhevm/hardhat-plugin` | 0.3.0-1 | Hardhat integration for fhEVM |
| `@fhevm/mock-utils` | 0.3.0-1 | Local testing utilities |
| `@openzeppelin/contracts` | ^5.0.2 | ERC-20 interface, security patterns |
| `hardhat` | ^2.19.0 | Development framework |
| `ethers` | ^6.13.0 | Ethereum library for deployment scripts |

### Frontend Application

| Category | Dependency | Version | Purpose |
|----------|-----------|---------|---------|
| **Core Framework** | `react` | ^18.3.1 | UI component library |
| | `react-dom` | ^18.3.1 | React DOM bindings |
| | `vite` | ^5.4.19 | Build tool & dev server |
| | `typescript` | ^5.8.3 | Type safety |
| **Blockchain** | `wagmi` | ^2.19.4 | React hooks for Ethereum |
| | `viem` | ^2.39.0 | TypeScript Ethereum library |
| | `@rainbow-me/rainbowkit` | ^2.2.9 | Wallet connection UI |
| | `@tanstack/react-query` | ^5.90.10 | Async state management |
| **FHE Encryption** | Zama Relayer SDK | 0.3.0-5 | Client-side FHE encryption (CDN) |
| **UI Components** | `@radix-ui/*` | ^1.x | Headless UI primitives |
| | `shadcn/ui` | - | Pre-built components |
| | `lucide-react` | ^0.462.0 | Icon library |
| | `tailwindcss` | ^3.4.17 | Utility-first CSS |
| | `tailwindcss-animate` | ^1.0.7 | Animation utilities |
| **Routing** | `react-router-dom` | ^6.30.1 | Client-side routing |
| **Forms** | `react-hook-form` | ^7.61.1 | Form state management |
| | `zod` | ^3.25.76 | Schema validation |
| **Notifications** | `sonner` | ^1.7.4 | Toast notifications |

### Development Environment

**Prerequisites:**
- Node.js >= 18.x (LTS recommended)
- npm >= 9.x or yarn >= 1.22
- MetaMask or compatible Web3 wallet
- Sepolia ETH for gas fees ([faucet](https://sepoliafaucet.com/))

**Environment Variables:**

Backend (`.env`):
```bash
PRIVATE_KEY=<deployer-private-key>
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
STAKE_TOKEN=<TestUSD-contract-address>
```

Frontend (`frontend/.env`):
```bash
VITE_CONTRACT_ADDRESS=<EmberSportsPool-address>
VITE_TESTUSD_ADDRESS=<TestUSD-address>
VITE_STAKE_TOKEN=<TestUSD-address>
```

---

## 🚀 Installation & Deployment

### 1. Clone and Install Dependencies

```bash
# Clone repository
git clone <repository-url>
cd EmberSportsPool

# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your deployer private key and RPC URL
# PRIVATE_KEY=0x...
# SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

### 3. Compile Contracts

```bash
npm run compile
```

This compiles:
- `EmberSportsPool.sol` - Main betting contract
- `TestUSD.sol` - 6-decimal ERC-20 test token with faucet

### 4. Deploy to Sepolia

```bash
npm run deploy
```

Expected output:
```
Deploying TestUSD...
TestUSD deployed to: 0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C

Deploying EmberSportsPool...
EmberSportsPool deployed to: 0x859b0Ae5E1841B05dCECDe69765943F4bB0c34AC
```

### 5. Create Test Markets

```bash
cd scripts
node create-markets.cjs
```

Creates 12 diverse markets:
- NBA: MVP, Conference Finals, Championship
- NFL: Super Bowl, MVP, Playoffs
- MLB: World Series, MVP
- NHL: Stanley Cup
- Soccer: UCL, EPL, La Liga
- Tennis: Wimbledon

### 6. Configure Frontend

Update `frontend/.env`:
```bash
VITE_CONTRACT_ADDRESS=0x859b0Ae5E1841B05dCECDe69765943F4bB0c34AC
VITE_TESTUSD_ADDRESS=0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C
VITE_STAKE_TOKEN=0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C
```

### 7. Run Development Server

```bash
cd frontend
npm run dev
```

Access at: http://localhost:8080

### 8. Build for Production

```bash
cd frontend
npm run build
```

Output: `frontend/dist/`

---

## 🎮 User Guide

### For Bettors

**1. Get Test Tokens**
- Connect wallet to Sepolia testnet
- Click "Claim tUSD" to get 1000 test tokens from faucet
- Each address can claim once

**2. Browse Markets**
- View featured markets carousel (auto-scrolling)
- Filter by sport/league
- Check lock time and prize pool

**3. Place Encrypted Bet**
- Click market card to view details
- Select outcome (e.g., "Lakers" to win)
- Enter bet amount in tUSD
- Click "Approve tUSD" (one-time per amount)
- Wait for approval confirmation
- Click "Confirm Bet"
- FHE encryption happens automatically (5-10 seconds)
- Sign transaction
- Bet placed! Your share amount remains private ✅

**4. Monitor Position**
- View "My Bets" to see active positions
- Encrypted shares shown as locked 🔒
- Public payment visible (transparency)

**5. Claim Rewards**
- After market settles, "Claim" button appears
- Request position reveal (one-time setup)
- Submit reveal proof
- Claim proportional winnings

### For Market Creators (Owner Only)

**Create Market:**
```javascript
await pool.createMarket(
  "nba-finals-2025",           // marketId
  "Championship Winner",        // lineType
  "2024-25 NBA Finals",        // description
  "NBA",                       // league
  ["Lakers", "Celtics", "Nuggets"], // outcomes
  30 * 24 * 60 * 60,           // duration (30 days)
  parseUnits("1", 6),          // sharePrice (1 tUSD)
  resolverAddress              // oracle address
);
```

**Resolve Market:**
```javascript
await pool.resolveMarket("nba-finals-2025", 0); // 0 = Lakers win
```

---

## 🔧 Contract API Reference

### Public Functions

#### `createMarket(string marketId, ...)`
Creates new betting market (owner only)

**Parameters:**
- `marketId`: Unique identifier
- `lineType`: Bet type (e.g., "Moneyline", "Spread")
- `description`: Market title
- `league`: Sport category
- `outcomeNames`: Array of possible results
- `duration`: Seconds until lock time
- `sharePrice`: Cost per share (wei)
- `resolver`: Oracle address for settlement

#### `placeWager(string marketId, uint8 outcomeId, uint256 paymentAmount, externalEuint64 encryptedShares, bytes proof)`
Places encrypted bet

**Parameters:**
- `marketId`: Target market
- `outcomeId`: Index of chosen outcome
- `paymentAmount`: ERC-20 payment (public)
- `encryptedShares`: FHE-encrypted share count
- `proof`: Zero-knowledge proof from Relayer SDK

**Requirements:**
- Market status = Trading
- Current time < lockTime
- Prior approval for `stakeToken`
- `sharePrice * shareCount = paymentAmount`

#### `requestExposureReveal(string marketId)`
Initiates total shares decryption (post-lockTime)

#### `submitExposureTotals(string marketId, uint64[] totals, bytes[] signatures)`
Submits decrypted outcome totals with gateway signatures

#### `resolveMarket(string marketId, uint8 winningOutcome)`
Settles market (resolver or owner only)

#### `claimWinnings(string marketId, uint8 outcomeId)`
Claims proportional prize (winning outcome only)

**Formula:**
```
userPrize = (userShares / totalWinningShares) * prizePool
```

#### `claimRefund(string marketId, uint8 outcomeId)`
Refunds bet if market cancelled or pushed

---

## 🔍 Privacy Guarantees

### What's Hidden (FHE-Protected)

✅ **Individual bet sizes** - Encrypted as `euint64`, only user can reveal
✅ **Real-time pool distribution** - Total shares per outcome encrypted until lockTime
✅ **Position details during betting** - Competitor can't see your exact shares
✅ **Settlement calculations** - Shares remain encrypted until claim process

### What's Visible (Public)

❌ **Market metadata** - Necessary for discovery (league, outcomes, deadlines)
❌ **Payment amounts** - ERC-20 transfers are inherently public
❌ **Total prize pool** - Sum of all payments (transparent reward)
❌ **User participation** - That you bet (but not how much)
❌ **Revealed shares** - After user-initiated decryption request

### Attack Resistance

| Attack Vector | Mitigation |
|--------------|------------|
| **Front-running** | Encrypted mempool bets - bots can't see amounts |
| **Whale copying** | Individual positions hidden until self-reveal |
| **Market manipulation** | No one knows true odds until betting closes |
| **Insider trading** | Resolver can't see positions before settlement |
| **Collusion** | Users can't prove bet sizes to coordinate |

---

## 📊 Gas Costs (Sepolia Testnet)

| Operation | Estimated Gas | Cost at 2 Gwei |
|-----------|--------------|----------------|
| Claim tUSD (faucet) | ~50,000 | $0.0002 |
| Approve tUSD | ~45,000 | $0.0002 |
| Place bet (encrypted) | ~180,000 | $0.0007 |
| Request exposure reveal | ~120,000 | $0.0005 |
| Submit exposure totals | ~250,000 | $0.001 |
| Claim winnings | ~90,000 | $0.0004 |

*Note: Mainnet gas prices vary significantly*

---

## 🧪 Testing

### Local Development

```bash
# Run Hardhat tests
npm test

# Test specific contract
npx hardhat test test/EmberSportsPool.test.js

# Test with gas reporting
REPORT_GAS=true npx hardhat test
```

### Integration Testing

```bash
# Start local frontend
cd frontend
npm run dev

# In separate terminal, monitor transactions
npx hardhat console --network sepolia
```

### Test Scenarios

1. **Happy Path**: Bet → Market locks → Reveal exposure → Resolve → Claim
2. **Refund Path**: Bet → Cancel market → Claim refund
3. **Push Path**: Bet → Resolve with push → Claim refund
4. **Multiple Bets**: Same user bets on multiple outcomes
5. **Sell Shares**: Reveal position during Trading → Sell shares

---

## 🌐 Deployment Information

**Live Production:**
- Frontend: https://embersportspool.vercel.app
- Network: Ethereum Sepolia Testnet
- EmberSportsPool: `0x859b0Ae5E1841B05dCECDe69765943F4bB0c34AC`
- TestUSD: `0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C`

**Vercel Configuration:**
```json
{
  "buildCommand": "cd frontend && npm install && npm run build",
  "outputDirectory": "frontend/dist",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

## 🤝 Contributing

We welcome contributions! Areas for improvement:

- [ ] Oracle integration for automatic settlement
- [ ] Multi-token support (USDC, DAI)
- [ ] Advanced bet types (parlays, teasers)
- [ ] Mobile-responsive optimizations
- [ ] Mainnet deployment guide
- [ ] Automated market maker for odds
- [ ] DAO governance for resolvers

---

## 📜 License

MIT License - see LICENSE file

---

## 🙏 Acknowledgments

- **Zama** - fhEVM technology and encryption primitives
- **OpenZeppelin** - Secure smart contract libraries
- **Radix UI** - Accessible component primitives
- **Vercel** - Deployment platform

---

## 📞 Support & Resources

- **Documentation**: https://docs.zama.ai/fhevm
- **Zama Discord**: https://discord.fhe.org
- **Report Issues**: [GitHub Issues](link-to-repo)
- **Security**: security@example.com

---

**Built with ❤️ using Fully Homomorphic Encryption**
