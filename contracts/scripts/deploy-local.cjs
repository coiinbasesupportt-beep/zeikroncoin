const { ethers } = require("ethers");
const fs = require("fs");

async function main() {
  const provider = new ethers.JsonRpcProvider("http://127.0.0.1:8545");

  const network = await provider.getNetwork();
  if (network.chainId !== 1337n) {
    throw new Error("Wrong network. Expected local Ganache chain 1337.");
  }

  const signer = await provider.getSigner(0);
  const owner = await signer.getAddress();

  const abi = JSON.parse(fs.readFileSync("contracts/abi.json", "utf8"));
  const bytecode = "0x" + fs.readFileSync(
    "contracts/compiled/contracts_ZeikronCoin_sol_ZeikronCoin.bin",
    "utf8"
  ).trim();

  const factory = new ethers.ContractFactory(abi, bytecode, signer);

  console.log("Network: Local Ganache (1337)");
  console.log("Owner:", owner);
  console.log("Deploying ZeikronCoin...");

  const token = await factory.deploy(owner);
  await token.waitForDeployment();

  const address = await token.getAddress();

  console.log("Deployment successful!");
  console.log("Contract address:", address);
  console.log("Name:", await token.name());
  console.log("Symbol:", await token.symbol());
  console.log("Decimals:", await token.decimals());
  console.log("Total supply:", ethers.formatUnits(await token.totalSupply(), 18), "ZKC");
  console.log("Maximum supply:", ethers.formatUnits(await token.MAX_SUPPLY(), 18), "ZKC");
  console.log("Owner:", await token.owner());
}

main().catch(error => {
  console.error("Deployment failed:", error.message);
  process.exitCode = 1;
});
