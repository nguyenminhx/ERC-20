const hre = require("hardhat");

async function main() {
    console.log("Deploying MinhToken...\n");

    // Get deployer account
    const [deployer] = await hre.ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);

    const balance = await hre.ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", hre.ethers.formatEther(balance), "ETH\n");

    // Initial supply: 1,000,000 tokens
    const initialSupply = 1000000;

    // Deploy contract
    const MinhToken = await hre.ethers.getContractFactory("MinhToken");
    const token = await MinhToken.deploy(initialSupply);

    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();

    console.log("=============================================");
    console.log("MinhToken deployed successfully!");
    console.log("=============================================");
    console.log("Contract Address:", tokenAddress);
    console.log("Token Name:", await token.name());
    console.log("Token Symbol:", await token.symbol());
    console.log("Decimals:", await token.decimals());
    console.log("Total Supply:", hre.ethers.formatEther(await token.totalSupply()), "MTK");
    console.log("Owner:", await token.owner());
    console.log("=============================================\n");

    console.log("To add this token to MetaMask:");
    console.log("1. Open MetaMask");
    console.log("2. Click 'Import tokens'");
    console.log("3. Paste contract address:", tokenAddress);
    console.log("4. Token Symbol will auto-fill: MTK");
    console.log("5. Decimals will auto-fill: 18");
    console.log("=============================================\n");

    // Write deployment info to file
    const fs = require("fs");
    const deploymentInfo = {
        network: hre.network.name,
        contractAddress: tokenAddress,
        deployer: deployer.address,
        initialSupply: initialSupply,
        timestamp: new Date().toISOString()
    };

    fs.writeFileSync(
        "deployment.json",
        JSON.stringify(deploymentInfo, null, 2)
    );
    console.log("Deployment info saved to deployment.json");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
