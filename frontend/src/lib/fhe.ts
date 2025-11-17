import { bytesToHex, getAddress } from 'viem';

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let relayerInstance: any = null;

const pollSDK = async (retries = 10, delayMs = 300): Promise<any> => {
  console.log("[FHE] 🔍 Polling for RelayerSDK...");
  for (let i = 0; i < retries; i++) {
    const sdk = (typeof window !== 'undefined' && (window.RelayerSDK || window.relayerSDK)) || null;
    if (sdk) {
      console.log("[FHE] ✅ RelayerSDK found after", i + 1, "attempts");
      return sdk;
    }
    console.log(`[FHE] ⏳ SDK not found, retry ${i + 1}/${retries}...`);
    await new Promise((res) => setTimeout(res, delayMs));
  }
  console.error("[FHE] ❌ RelayerSDK not loaded after", retries, "retries");
  throw new Error('RelayerSDK not loaded. Please ensure the script tag is injected (cdn.zama.org/relayer-sdk-js)');
};

async function ensureRelayer() {
  console.log("[FHE] 📦 ensureRelayer called");

  if (relayerInstance) {
    console.log("[FHE] ✅ Using cached relayer instance");
    return relayerInstance;
  }

  if (typeof window === 'undefined') {
    console.error("[FHE] ❌ Window not available (SSR context)");
    throw new Error('Window not available');
  }

  const provider = window.ethereum || window.okxwallet?.provider || window.okxwallet;
  if (!provider) {
    console.error("[FHE] ❌ No Ethereum provider found");
    throw new Error('No Ethereum provider detected. Please connect your wallet first.');
  }

  console.log("[FHE] ✅ Ethereum provider found:", provider.constructor?.name || "Unknown");

  try {
    console.log("[FHE] 🔄 Fetching RelayerSDK...");
    const sdkBundle = await pollSDK();

    console.log("[FHE] 🔄 Extracting SDK methods...");
    const { initSDK, createInstance, SepoliaConfig } = sdkBundle;

    console.log("[FHE] 🔄 Initializing SDK...");
    await initSDK();
    console.log("[FHE] ✅ SDK initialized");

    console.log("[FHE] 🔄 Creating relayer instance with Sepolia config...");
    const config = { ...SepoliaConfig, network: provider };
    relayerInstance = await createInstance(config);
    console.log("[FHE] ✅ Relayer instance created successfully");

    return relayerInstance;
  } catch (error) {
    console.error("[FHE] ❌ Error in ensureRelayer:", error);
    throw error;
  }
}

export async function encryptValue(params: {
  value: bigint;
  userAddress: string;
  contractAddress: string;
}): Promise<{ ciphertext: `0x${string}`; proof: `0x${string}` }> {
  console.log("[FHE] 🔐 encryptValue called with:", {
    value: params.value.toString(),
    userAddress: params.userAddress,
    contractAddress: params.contractAddress,
  });

  console.log("[FHE] 🔄 Getting relayer instance...");
  const relayer = await ensureRelayer();
  console.log("[FHE] ✅ Relayer instance ready");

  try {
    console.log("[FHE] 🔄 Getting contract address...");
    const contract = getAddress(params.contractAddress);
    console.log("[FHE] ✅ Contract address:", contract);

    console.log("[FHE] 🔄 Creating encrypted input...");
    const input = relayer.createEncryptedInput(contract, params.userAddress);
    console.log("[FHE] ✅ Encrypted input created");

    console.log("[FHE] 🔄 Adding value to input...");
    input.add64(params.value);
    console.log("[FHE] ✅ Value added");

    console.log("[FHE] 🔄 Encrypting (this may take a few seconds)...");
    const { handles, inputProof } = await input.encrypt();
    console.log("[FHE] ✅ Encryption complete");

    console.log("[FHE] 🔄 Converting to hex...");
    const handle = bytesToHex(handles[0]) as `0x${string}`;
    const proof = bytesToHex(inputProof) as `0x${string}`;
    console.log("[FHE] ✅ Hex conversion complete:", {
      handleLength: handle.length,
      proofLength: proof.length,
    });

    return { ciphertext: handle, proof };
  } catch (error) {
    console.error("[FHE] ❌ Encryption failed:", error);
    throw new Error(`Failed to encrypt value: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function isRelayerReady() {
  try {
    await ensureRelayer();
    return true;
  } catch {
    return false;
  }
}
