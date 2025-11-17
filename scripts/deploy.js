const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const stakeToken = process.env.STAKE_TOKEN;
  if (!stakeToken) throw new Error("Missing STAKE_TOKEN in .env");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const EmberSportsPool = await hre.ethers.getContractFactory("EmberSportsPool");
  const pool = await EmberSportsPool.deploy(stakeToken);
  await pool.waitForDeployment();
  const address = await pool.getAddress();

  console.log("✅ EmberSportsPool deployed:", address);
  console.log("Remember to update contract address in frontend/scripts and grant ERC20 allowance for users.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
