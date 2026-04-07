import hre from "hardhat";

async function main() {
  console.log("Resuming Smart Contract deployment to Sepolia...");
  
  const [deployer] = await hre.ethers.getSigners();
  if(!deployer) {
    throw new Error("No deployer account found! Check your .env file.");
  }
  
  console.log(`Deploying from account: ${deployer.address}`);

  const registryAddress = "0x0959BEe1E8afF782dcE1758e0B15a58eBd85732A";
  const reporterAddress = "0x62643fFdBBbaCC2D0b19C90b067113936B7Cc5D8";

  console.log(`Using existing AuthorityRegistry at: ${registryAddress}`);
  console.log(`Using existing POCSOReporter at: ${reporterAddress}`);

  // 3. Deploy CaseManager
  const CaseManager = await hre.ethers.getContractFactory("CaseManager");
  const caseManager = await CaseManager.deploy(reporterAddress, registryAddress);
  await caseManager.waitForDeployment();
  const caseManagerAddress = await caseManager.getAddress();
  console.log(`CaseManager deployed to: ${caseManagerAddress}`);

  console.log("\n==================================");
  console.log("🎉 Remaining contracts deployed successfully!");
  console.log("Registry: ", registryAddress);
  console.log("Reporter: ", reporterAddress);
  console.log("CaseManager: ", caseManagerAddress);
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
