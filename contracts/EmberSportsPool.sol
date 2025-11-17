// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { FHE, euint64, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title EmberSportsPool
 * @notice Single-contract encrypted sports betting: All markets are distinguished by marketId,
 *         bets carry marketId/outcomeId/plaintext amount. Funds are held in this contract,
 *         encrypted shares are managed using fhEVM 0.9.1 API.
 */
contract EmberSportsPool is ZamaEthereumConfig {
    IERC20 public immutable stakeToken;
    address public immutable owner;

    enum MarketStatus {
        Trading,
        Locked,
        Exposing,
        Resolved,
        Cancelled
    }

    struct Market {
        bool exists;
        string marketId;
        string lineType;
        string description;
        string league;
        address resolver;
        uint256 sharePrice;
        uint256 lockTime;
        MarketStatus status;
        uint8 winningOutcome;
        bool pushAll;
        uint256 prizePool;
        uint256 totalShares;
        bool exposuresRequested;
        bool exposuresSubmitted;
        string[] outcomeNames;
    }

    struct OutcomeState {
        euint64 encryptedShares;
        uint256 publicVolume;
        uint64 revealedShares;
        bool decryptable;
        bytes32 decryptHandle;
    }

    struct Position {
        bool exists;
        bool claimed;
        bool decryptable;
        uint64 revealedShares;
        bytes32 decryptHandle;
        euint64 shareCipher;
        uint256 contribution;
    }

    struct OutcomeSnapshot {
        string name;
        uint256 publicVolume;
        uint64 revealedShares;
        bool decryptable;
        bytes32 decryptHandle;
    }

    struct PositionView {
        bool exists;
        bool claimed;
        bool decryptable;
        uint64 revealedShares;
        bytes32 decryptHandle;
        uint256 contribution;
    }

    mapping(bytes32 => Market) private markets;
    mapping(bytes32 => OutcomeState[]) private marketOutcomes;
    mapping(bytes32 => mapping(address => mapping(uint8 => Position))) private positions;
    mapping(bytes32 => mapping(address => bool)) private seenParticipant;
    mapping(bytes32 => address[]) private participants;
    string[] private marketIndex;

    event MarketCreated(string indexed marketId, string lineType, uint8 outcomeCount, uint256 lockTime, address resolver);
    event WagerPlaced(string indexed marketId, address indexed user, uint8 indexed outcomeId, uint64 shares, uint256 paid);
    event ExposureDecryptable(string indexed marketId, uint8 outcomeId, bytes32 handle);
    event ExposureSubmitted(string indexed marketId, uint64[] totals);
    event MarketResolved(string indexed marketId, uint8 winningOutcome, uint64 shares, bool pushAll);
    event MarketCancelled(string indexed marketId);
    event PositionDecryptable(string indexed marketId, address indexed user, uint8 indexed outcomeId, bytes32 handle);
    event PositionRevealed(string indexed marketId, address indexed user, uint8 indexed outcomeId, uint64 shares);
    event PrizeClaimed(string indexed marketId, address indexed user, uint256 amount);
    event RefundClaimed(string indexed marketId, address indexed user, uint256 amount);
    event SharesSold(string indexed marketId, address indexed user, uint8 outcomeId, uint64 shares, uint256 payout);

    error MarketExists();
    error MarketMissing();
    error InvalidParams();
    error InvalidOutcome();
    error MarketNotOpen();
    error MarketNotLocked();
    error ExposureAlreadyPending();
    error ExposureNotReady();
    error ResolutionMissing();
    error RewardUnavailable();
    error RefundUnavailable();
    error NothingToClaim();
    error Unauthorized();
    error NoPendingDecrypt();
    error InvalidShareAmount();
    error InvalidPayment();

    modifier onlyOwner() {
        if (msg.sender != owner) revert Unauthorized();
        _;
    }

    constructor(address stakeToken_) {
        require(stakeToken_ != address(0), "stake token missing");
        stakeToken = IERC20(stakeToken_);
        owner = msg.sender;
    }

    /* -------------------- Market management -------------------- */

    function createMarket(
        string calldata marketId,
        string calldata lineType,
        string calldata description,
        string calldata league,
        string[] calldata outcomeNames,
        uint256 sharePrice,
        uint256 duration,
        address resolver
    ) external onlyOwner {
        if (outcomeNames.length < 2) revert InvalidParams();
        if (sharePrice == 0) revert InvalidParams();
        if (duration < 10 minutes || duration > 60 days) revert InvalidParams();
        if (resolver == address(0)) revert InvalidParams();

        bytes32 key = keccak256(bytes(marketId));
        if (markets[key].exists) revert MarketExists();

        Market storage m = markets[key];
        m.exists = true;
        m.marketId = marketId;
        m.lineType = lineType;
        m.description = description;
        m.league = league;
        m.resolver = resolver;
        m.sharePrice = sharePrice;
        m.lockTime = block.timestamp + duration;
        m.status = MarketStatus.Trading;
        m.outcomeNames = outcomeNames;

        OutcomeState[] storage outcomes = marketOutcomes[key];
        for (uint256 i = 0; i < outcomeNames.length; i++) {
            OutcomeState storage outcome = outcomes.push();
            outcome.encryptedShares = FHE.asEuint64(0);
            FHE.allowThis(outcome.encryptedShares);
        }

        marketIndex.push(marketId);
        emit MarketCreated(marketId, lineType, uint8(outcomeNames.length), m.lockTime, resolver);
    }

    /* -------------------- Betting -------------------- */

    function placeWager(
        string calldata marketId,
        uint8 outcomeId,
        uint256 paymentAmount,
        externalEuint64 encryptedShares,
        bytes calldata shareProof
    ) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (m.status != MarketStatus.Trading || block.timestamp >= m.lockTime) revert MarketNotOpen();
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();
        if (paymentAmount < m.sharePrice || paymentAmount % m.sharePrice != 0) revert InvalidPayment();

        uint256 shareAmount = paymentAmount / m.sharePrice;
        if (shareAmount == 0 || shareAmount > type(uint64).max) revert InvalidShareAmount();
        uint64 shareCount = uint64(shareAmount);

        require(stakeToken.transferFrom(msg.sender, address(this), paymentAmount), "transfer failed");

        OutcomeState storage outcome = marketOutcomes[key][outcomeId];
        euint64 delta = FHE.fromExternal(encryptedShares, shareProof);
        outcome.encryptedShares = FHE.add(outcome.encryptedShares, delta);
        FHE.allowThis(outcome.encryptedShares);
        outcome.publicVolume += paymentAmount;

        Position storage position = positions[key][msg.sender][outcomeId];
        if (!position.exists) {
            position.exists = true;
            position.shareCipher = FHE.asEuint64(0);
            FHE.allowThis(position.shareCipher);
            if (!seenParticipant[key][msg.sender]) {
                seenParticipant[key][msg.sender] = true;
                participants[key].push(msg.sender);
            }
        }

        euint64 addition = FHE.asEuint64(shareCount);
        position.shareCipher = FHE.add(position.shareCipher, addition);
        FHE.allowThis(position.shareCipher);
        FHE.allow(position.shareCipher, msg.sender);
        position.contribution += paymentAmount;
        position.claimed = false;
        position.decryptable = false;
        position.revealedShares = 0;
        position.decryptHandle = bytes32(0);

        m.prizePool += paymentAmount;
        m.totalShares += shareCount;

        emit WagerPlaced(marketId, msg.sender, outcomeId, shareCount, paymentAmount);
    }

    /* -------------------- Exposure reveal -------------------- */

    function requestExposureReveal(string calldata marketId) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (block.timestamp < m.lockTime) revert MarketNotLocked();
        if (m.status == MarketStatus.Cancelled) revert MarketNotOpen();
        if (m.exposuresRequested) revert ExposureAlreadyPending();

        m.exposuresRequested = true;
        m.status = MarketStatus.Locked;

        OutcomeState[] storage outcomes = marketOutcomes[key];
        for (uint256 i = 0; i < outcomes.length; i++) {
            OutcomeState storage outcome = outcomes[i];
            outcome.encryptedShares = FHE.makePubliclyDecryptable(outcome.encryptedShares);
            FHE.allowThis(outcome.encryptedShares);
            outcome.decryptable = true;
            outcome.decryptHandle = FHE.toBytes32(outcome.encryptedShares);
            emit ExposureDecryptable(marketId, uint8(i), outcome.decryptHandle);
        }
    }

    function submitExposureTotals(string calldata marketId, bytes calldata cleartexts, bytes calldata proof) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (!m.exposuresRequested) revert ExposureNotReady();
        if (m.exposuresSubmitted) revert ExposureAlreadyPending();

        OutcomeState[] storage outcomes = marketOutcomes[key];
        bytes32[] memory handles = new bytes32[](outcomes.length);
        for (uint256 i = 0; i < outcomes.length; i++) {
            handles[i] = outcomes[i].decryptHandle;
            if (handles[i] == bytes32(0)) revert ExposureNotReady();
        }

        FHE.checkSignatures(handles, cleartexts, proof);
        uint64[] memory totals = abi.decode(cleartexts, (uint64[]));
        if (totals.length != outcomes.length) revert ExposureNotReady();

        for (uint256 i = 0; i < totals.length; i++) {
            OutcomeState storage outcome = outcomes[i];
            outcome.revealedShares = totals[i];
            outcome.decryptable = false;
            outcome.decryptHandle = bytes32(0);
        }

        m.exposuresSubmitted = true;
        m.status = MarketStatus.Exposing;
        emit ExposureSubmitted(marketId, totals);
    }

    /* -------------------- Resolution -------------------- */

    function resolveMarket(string calldata marketId, uint8 outcomeId) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (msg.sender != m.resolver && msg.sender != owner) revert Unauthorized();
        if (!m.exposuresSubmitted || m.status != MarketStatus.Exposing) revert ResolutionMissing();
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();

        OutcomeState storage outcome = marketOutcomes[key][outcomeId];
        m.winningOutcome = outcomeId;
        if (outcome.revealedShares == 0) {
            m.pushAll = true;
        }

        m.status = MarketStatus.Resolved;
        emit MarketResolved(marketId, outcomeId, outcome.revealedShares, m.pushAll);
    }

    function cancelMarket(string calldata marketId) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (msg.sender != m.resolver && msg.sender != owner) revert Unauthorized();
        if (m.status == MarketStatus.Resolved || m.status == MarketStatus.Cancelled) revert MarketNotOpen();
        m.status = MarketStatus.Cancelled;
        m.pushAll = true;
        emit MarketCancelled(marketId);
    }

    /* -------------------- Position reveal & payouts -------------------- */

    function requestPositionReveal(string calldata marketId, uint8 outcomeId) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        bool trading = m.status == MarketStatus.Trading && block.timestamp < m.lockTime;
        bool finished = m.status == MarketStatus.Resolved || m.status == MarketStatus.Cancelled;
        if (!(trading || finished)) revert MarketNotLocked();
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();

        Position storage position = positions[key][msg.sender][outcomeId];
        if (!position.exists) revert NothingToClaim();
        if (position.decryptable) revert ExposureAlreadyPending();
        if (position.claimed) revert NothingToClaim();

        position.shareCipher = FHE.makePubliclyDecryptable(position.shareCipher);
        FHE.allowThis(position.shareCipher);
        position.decryptable = true;
        position.decryptHandle = FHE.toBytes32(position.shareCipher);

        emit PositionDecryptable(marketId, msg.sender, outcomeId, position.decryptHandle);
    }

    function submitPositionShares(
        string calldata marketId,
        uint8 outcomeId,
        bytes calldata clearValue,
        bytes calldata proof
    ) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();

        Position storage position = positions[key][msg.sender][outcomeId];
        if (!position.decryptable) revert NoPendingDecrypt();

        bytes32[] memory handles = new bytes32[](1);
        handles[0] = position.decryptHandle;
        if (handles[0] == bytes32(0)) revert NoPendingDecrypt();

        FHE.checkSignatures(handles, clearValue, proof);
        uint64 shares = abi.decode(clearValue, (uint64));

        position.revealedShares = shares;
        position.decryptable = false;
        position.decryptHandle = bytes32(0);
        position.shareCipher = FHE.asEuint64(shares);
        FHE.allowThis(position.shareCipher);

        emit PositionRevealed(marketId, msg.sender, outcomeId, shares);
    }

    function claimWinnings(string calldata marketId, uint8 outcomeId) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (m.status != MarketStatus.Resolved || m.pushAll) revert RewardUnavailable();
        if (outcomeId != m.winningOutcome) revert RewardUnavailable();

        Position storage position = positions[key][msg.sender][outcomeId];
        if (!position.exists || position.claimed || position.revealedShares == 0) revert NothingToClaim();

        OutcomeState storage outcome = marketOutcomes[key][outcomeId];
        if (outcome.revealedShares == 0) revert RewardUnavailable();

        uint64 userShares = position.revealedShares;
        uint256 payout = (m.prizePool * userShares) / outcome.revealedShares;
        position.claimed = true;
        position.revealedShares = 0;
        position.contribution = 0;
        if (m.totalShares >= userShares) {
            m.totalShares -= userShares;
        } else {
            m.totalShares = 0;
        }
        m.prizePool -= payout;

        require(stakeToken.transfer(msg.sender, payout), "payout failed");
        emit PrizeClaimed(marketId, msg.sender, payout);
    }

    function sellRevealedShares(string calldata marketId, uint8 outcomeId, uint64 sellAmount) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (m.status != MarketStatus.Trading || block.timestamp >= m.lockTime) revert MarketNotOpen();
        if (sellAmount == 0) revert InvalidShareAmount();
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();

        Position storage position = positions[key][msg.sender][outcomeId];
        if (!position.exists || position.revealedShares < sellAmount) revert NothingToClaim();

        uint256 payout = uint256(sellAmount) * m.sharePrice;
        OutcomeState storage outcome = marketOutcomes[key][outcomeId];

        euint64 delta = FHE.asEuint64(sellAmount);
        position.shareCipher = FHE.sub(position.shareCipher, delta);
        FHE.allowThis(position.shareCipher);
        outcome.encryptedShares = FHE.sub(outcome.encryptedShares, delta);
        FHE.allowThis(outcome.encryptedShares);
        outcome.publicVolume -= payout;

        position.revealedShares -= sellAmount;
        if (position.contribution >= payout) {
            position.contribution -= payout;
        } else {
            position.contribution = 0;
        }

        if (m.prizePool >= payout) {
            m.prizePool -= payout;
        } else {
            m.prizePool = 0;
        }
        m.totalShares -= sellAmount;

        require(stakeToken.transfer(msg.sender, payout), "sell transfer failed");
        emit SharesSold(marketId, msg.sender, outcomeId, sellAmount, payout);
    }

    function claimRefund(string calldata marketId, uint8 outcomeId) external {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (!(m.status == MarketStatus.Cancelled || (m.status == MarketStatus.Resolved && m.pushAll))) {
            revert RefundUnavailable();
        }
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();

        Position storage position = positions[key][msg.sender][outcomeId];
        if (!position.exists || position.claimed || position.contribution == 0) revert NothingToClaim();

        uint256 refundAmount = position.contribution;
        position.claimed = true;
        position.contribution = 0;
        position.revealedShares = 0;
        position.decryptable = false;
        position.decryptHandle = bytes32(0);
        position.shareCipher = FHE.asEuint64(0);
        FHE.allowThis(position.shareCipher);

        require(stakeToken.transfer(msg.sender, refundAmount), "refund failed");
        emit RefundClaimed(marketId, msg.sender, refundAmount);
    }

    /* -------------------- Views -------------------- */

    function getMarket(string calldata marketId)
        external
        view
        returns (
            string memory lineType,
            string memory description,
            string memory league,
            address resolver,
            uint256 sharePrice,
            uint256 lockTime,
            MarketStatus status,
            uint8 winningOutcome,
            bool pushAll,
            uint256 prizePool,
            uint256 totalShares,
            string[] memory outcomeNames
        )
    {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        return (
            m.lineType,
            m.description,
            m.league,
            m.resolver,
            m.sharePrice,
            m.lockTime,
            m.status,
            m.winningOutcome,
            m.pushAll,
            m.prizePool,
            m.totalShares,
            m.outcomeNames
        );
    }

    function getOutcomeSnapshot(string calldata marketId) external view returns (OutcomeSnapshot[] memory snapshot) {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        OutcomeState[] storage outcomes = marketOutcomes[key];
        snapshot = new OutcomeSnapshot[](outcomes.length);
        for (uint256 i = 0; i < outcomes.length; i++) {
            snapshot[i] = OutcomeSnapshot({
                name: m.outcomeNames[i],
                publicVolume: outcomes[i].publicVolume,
                revealedShares: outcomes[i].revealedShares,
                decryptable: outcomes[i].decryptable,
                decryptHandle: outcomes[i].decryptHandle
            });
        }
    }

    function getPosition(string calldata marketId, address user, uint8 outcomeId)
        external
        view
        returns (PositionView memory viewPosition)
    {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        if (outcomeId >= m.outcomeNames.length) revert InvalidOutcome();

        Position storage stored = positions[key][user][outcomeId];
        viewPosition = PositionView({
            exists: stored.exists,
            claimed: stored.claimed,
            decryptable: stored.decryptable,
            revealedShares: stored.revealedShares,
            decryptHandle: stored.decryptHandle,
            contribution: stored.contribution
        });
    }

    function listMarkets() external view returns (string[] memory) {
        return marketIndex;
    }

    function marketParticipants(string calldata marketId) external view returns (address[] memory) {
        bytes32 key = keccak256(bytes(marketId));
        Market storage m = markets[key];
        if (!m.exists) revert MarketMissing();
        return participants[key];
    }
}
