// Deployment script for ZeikronCoin Smart Contract
const { ethers } = require("hardhat");

async function main() {
  console.log("Starting ZeikronCoin (ZKC) contract deployment...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contract with account:", deployer ? deployer.address : "0xDefaultDeployerAddress");

  const ZeikronCoin = await ethers.getContractFactory("ZeikronCoin");
  const zeikronToken = await ZeikronCoin.deploy(deployer.address);

  await zeikronToken.waitForDeployment();
  const address = await zeikronToken.getAddress();

  console.log("ZeikronCoin (ZKC) deployed successfully to address:", address);
  console.log("Genesis Supply: 100,000,000 ZKC minted to deployer");
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
