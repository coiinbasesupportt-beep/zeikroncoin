const { ethers } = require("hardhat");

async function main() {
  console.log("Starting ZeikronCoin deployment...");

  const [deployer] = await ethers.getSigners();

  if (!deployer) {
    throw new Error("No deployer wallet configured.");
  }

  console.log("Deployer:", deployer.address);

  const ZeikronCoin = await ethers.getContractFactory("ZeikronCoin");
  const token = await ZeikronCoin.deploy(deployer.address);

  console.log("Waiting for deployment...");
  await token.waitForDeployment();

  const address = await token.getAddress();

  console.log("Deployment successful!");
  console.log("Contract address:", address);
  console.log("Network:", await ethers.provider.getNetwork().then(n => n.name));
  console.log("Genesis supply: 100,000,000 ZKC");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
