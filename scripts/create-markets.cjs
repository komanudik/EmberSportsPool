const hre = require("hardhat");

async function main() {
  const contractAddress = "0x859b0Ae5E1841B05dCECDe69765943F4bB0c34AC";
  const pool = await hre.ethers.getContractAt("EmberSportsPool", contractAddress);

  const [signer] = await hre.ethers.getSigners();
  const resolver = signer.address;

  console.log("Creating test markets on EmberSportsPool...\n");

  const markets = [
    // Basketball
    {
      marketId: "nba-mvp-2025",
      lineType: "Award Winner",
      description: "2024-25 NBA MVP",
      league: "NBA",
      outcomes: ["Jokic", "Giannis", "Luka", "Embiid"],
      sharePrice: 1000000,
      duration: 15 * 24 * 60 * 60, // 15 days
      resolver
    },
    {
      marketId: "nba-west-finals-2025",
      lineType: "Conference Winner",
      description: "Western Conference Finals Winner",
      league: "NBA",
      outcomes: ["Lakers", "Nuggets", "Suns"],
      sharePrice: 1500000,
      duration: 20 * 24 * 60 * 60,
      resolver
    },
    {
      marketId: "nba-east-finals-2025",
      lineType: "Conference Winner",
      description: "Eastern Conference Finals Winner",
      league: "NBA",
      outcomes: ["Celtics", "Bucks", "76ers"],
      sharePrice: 1500000,
      duration: 20 * 24 * 60 * 60,
      resolver
    },
    // Soccer
    {
      marketId: "ucl-top-scorer-2025",
      lineType: "Top Scorer",
      description: "UEFA Champions League Top Scorer 2024-25",
      league: "UEFA Champions League",
      outcomes: ["Haaland", "Mbappe", "Kane", "Vinicius"],
      sharePrice: 1000000,
      duration: 25 * 24 * 60 * 60,
      resolver
    },
    {
      marketId: "epl-top4-2025",
      lineType: "Top 4 Finish",
      description: "Will Arsenal Finish Top 4?",
      league: "English Premier League",
      outcomes: ["Yes", "No"],
      sharePrice: 2000000,
      duration: 35 * 24 * 60 * 60,
      resolver
    },
    {
      marketId: "laliga-champion-2025",
      lineType: "Championship Winner",
      description: "2024-25 La Liga Champion",
      league: "La Liga",
      outcomes: ["Real Madrid", "Barcelona", "Atletico"],
      sharePrice: 1500000,
      duration: 40 * 24 * 60 * 60,
      resolver
    },
    // American Football
    {
      marketId: "nfl-afc-champion-2025",
      lineType: "Conference Winner",
      description: "AFC Championship Winner",
      league: "NFL",
      outcomes: ["Chiefs", "Bills", "Ravens"],
      sharePrice: 1500000,
      duration: 30 * 24 * 60 * 60,
      resolver
    },
    {
      marketId: "nfl-nfc-champion-2025",
      lineType: "Conference Winner",
      description: "NFC Championship Winner",
      league: "NFL",
      outcomes: ["49ers", "Eagles", "Cowboys"],
      sharePrice: 1500000,
      duration: 30 * 24 * 60 * 60,
      resolver
    },
    {
      marketId: "nfl-offensive-mvp-2025",
      lineType: "Award Winner",
      description: "NFL Offensive Player of the Year",
      league: "NFL",
      outcomes: ["Mahomes", "Allen", "Purdy", "Prescott"],
      sharePrice: 1000000,
      duration: 28 * 24 * 60 * 60,
      resolver
    },
    // Baseball
    {
      marketId: "mlb-al-pennant-2025",
      lineType: "League Winner",
      description: "American League Pennant Winner",
      league: "MLB",
      outcomes: ["Yankees", "Astros", "Rays", "Orioles"],
      sharePrice: 1500000,
      duration: 45 * 24 * 60 * 60,
      resolver
    },
    {
      marketId: "mlb-nl-pennant-2025",
      lineType: "League Winner",
      description: "National League Pennant Winner",
      league: "MLB",
      outcomes: ["Dodgers", "Braves", "Phillies"],
      sharePrice: 1500000,
      duration: 45 * 24 * 60 * 60,
      resolver
    },
    // Hockey
    {
      marketId: "nhl-stanley-cup-2025",
      lineType: "Championship Winner",
      description: "2025 Stanley Cup Winner",
      league: "NHL",
      outcomes: ["Bruins", "Avalanche", "Panthers", "Oilers"],
      sharePrice: 2000000,
      duration: 50 * 24 * 60 * 60,
      resolver
    },
    // Tennis
    {
      marketId: "wimbledon-mens-2025",
      lineType: "Tournament Winner",
      description: "Wimbledon Men's Singles Champion 2025",
      league: "Tennis",
      outcomes: ["Djokovic", "Alcaraz", "Sinner"],
      sharePrice: 1500000,
      duration: 35 * 24 * 60 * 60,
      resolver
    }
  ];

  for (const market of markets) {
    try {
      console.log(`Creating market: ${market.marketId}...`);
      const tx = await pool.createMarket(
        market.marketId,
        market.lineType,
        market.description,
        market.league,
        market.outcomes,
        market.sharePrice,
        market.duration,
        market.resolver
      );
      await tx.wait();

      const lockTime = Math.floor(Date.now() / 1000) + market.duration;
      console.log(`✅ Created: ${market.marketId}`);
      console.log(`   League: ${market.league}`);
      console.log(`   Outcomes: ${market.outcomes.join(", ")}`);
      console.log(`   Lock Time: ${new Date(lockTime * 1000).toLocaleString()}`);
      console.log(`   Share Price: ${market.sharePrice / 1000000} tUSD`);
      console.log("");
    } catch (error) {
      console.error(`❌ Failed to create ${market.marketId}:`, error.message);
    }
  }

  console.log("\n📊 Test markets created successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
