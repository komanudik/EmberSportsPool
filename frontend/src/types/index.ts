export enum MarketStatus {
  Trading = 0,
  Locked = 1,
  Exposing = 2,
  Resolved = 3,
  Cancelled = 4,
}

export interface Market {
  marketId: string;
  lineType: string;
  description: string;
  league: string;
  resolver: string;
  sharePrice: bigint;
  lockTime: bigint;
  status: MarketStatus;
  winningOutcome: number;
  pushAll: boolean;
  prizePool: bigint;
  totalShares: bigint;
  outcomeNames: string[];
}

export interface Outcome {
  name: string;
  publicVolume: bigint;
  revealedShares: bigint;
  decryptable: boolean;
  decryptHandle: string;
}

export interface Position {
  exists: boolean;
  claimed: boolean;
  decryptable: boolean;
  revealedShares: bigint;
  decryptHandle: string;
  contribution: bigint;
}

export interface MarketWithOutcomes extends Market {
  outcomes: Outcome[];
}

export interface UserPosition {
  marketId: string;
  outcomeId: number;
  position: Position;
}
