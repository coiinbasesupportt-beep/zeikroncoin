// Hardhat Configuration for ZeikronCoin Smart Contracts
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 1337,
    },
    sepolia: {
      url: process.env.ETH_RPC_URL || "https://rpc.sepolia.org",
      accounts: process.env.ADMIN_WALLET_PRIVATE_KEY !== "0x0000000000000000000000000000000000000000000000000000000000000000"
        ? [process.env.ADMIN_WALLET_PRIVATE_KEY]
        : [],
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./contracts/test",
    cache: "./contracts/cache",
    artifacts: "./contracts/artifacts"
  }
};
