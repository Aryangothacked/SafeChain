const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await hre.ethers.provider.getBalance(deployer.address)).toString());

  // 1. Deploy AuthorityRegistry
  const AuthorityRegistry = await hre.ethers.getContractFactory("AuthorityRegistry");
  const registry = await AuthorityRegistry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("AuthorityRegistry deployed to:", registryAddress);

  // 2. Deploy POCSOReporter
  const POCSOReporter = await hre.ethers.getContractFactory("POCSOReporter");
  const reporter = await POCSOReporter.deploy(registryAddress);
  await reporter.waitForDeployment();
  const reporterAddress = await reporter.getAddress();
  console.log("POCSOReporter deployed to:", reporterAddress);

  // 3. Deploy CaseManager
  const CaseManager = await hre.ethers.getContractFactory("CaseManager");
  const caseManager = await CaseManager.deploy(registryAddress, reporterAddress);
  await caseManager.waitForDeployment();
  const caseManagerAddress = await caseManager.getAddress();
  console.log("CaseManager deployed to:", caseManagerAddress);

  // 4. Register 2 test authority wallets
  const signers = await hre.ethers.getSigners();
  await registry.registerAuthority(signers[1].address, "Mumbai Cyber Cell", 1);
  await registry.registerAuthority(signers[2].address, "Delhi Cyber Cell", 2);
  console.log("Test authorities registered:", signers[1].address, signers[2].address);

  // 5. Write addresses to both frontend config and backend config
  const addresses = {
    POCSO_REPORTER_ADDRESS: reporterAddress,
    AUTHORITY_REGISTRY_ADDRESS: registryAddress,
    CASE_MANAGER_ADDRESS: caseManagerAddress,
    CHAIN_ID: hre.network.config.chainId || 31337,
    NETWORK: hre.network.name,
    DEPLOYER: deployer.address,
    AUTHORITY_1: signers[1].address,
    AUTHORITY_2: signers[2].address,
    AUTHORITY_PRIVATE_KEY_1: "Use Hardhat account #1 private key from npx hardhat node output",
  };

  // Write to backend api config
  const backendConfigPath = path.join(__dirname, "../../api/config/contracts.json");
  fs.mkdirSync(path.dirname(backendConfigPath), { recursive: true });
  fs.writeFileSync(backendConfigPath, JSON.stringify(addresses, null, 2));
  console.log("Written to backend:", backendConfigPath);

  // Write to frontend config
  const frontendConfigPath = path.join(__dirname, "../../../frontend/src/config/contracts.json");
  fs.mkdirSync(path.dirname(frontendConfigPath), { recursive: true });

  // Copy ABIs
  const reporterABI = require("../artifacts/contracts/POCSOReporter.sol/POCSOReporter.json").abi;
  const registryABI = require("../artifacts/contracts/AuthorityRegistry.sol/AuthorityRegistry.json").abi;
  const caseManagerABI = require("../artifacts/contracts/CaseManager.sol/CaseManager.json").abi;

  const frontendConfig = {
    ...addresses,
    POCSO_REPORTER_ABI: reporterABI,
    AUTHORITY_REGISTRY_ABI: registryABI,
    CASE_MANAGER_ABI: caseManagerABI,
  };

  fs.writeFileSync(frontendConfigPath, JSON.stringify(frontendConfig, null, 2));
  console.log("Written to frontend:", frontendConfigPath);
  console.log("\n✅ Deployment complete! Run: npx hardhat run scripts/seed.js --network localhost");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
