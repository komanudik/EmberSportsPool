const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const TestUSD = await hre.ethers.getContractFactory("TestUSD");
  const tusd = await TestUSD.deploy();
  await tusd.waitForDeployment();
  const addr = await tusd.getAddress();

  console.log("✅ TestUSD deployed at:", addr);
  console.log("Symbol: tUSD, Decimals: 6, Faucet: 1000 tUSD per address (claim)");
  console.log("Next steps:");
  console.log("  - Update .env => STAKE_TOKEN =", addr);
  console.log("  - In frontend, expose faucet button calling claim()");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
