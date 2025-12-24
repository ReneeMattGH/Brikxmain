# Brikx Property Fractions Smart Contract

## Overview
This Solidity smart contract implements fractional property ownership using ERC721 NFTs. Each NFT represents a fraction of a real estate property.

## Features
- **ERC721 Standard**: Each fraction is a unique NFT
- **Fractional Ownership**: Properties can be divided into multiple fractions
- **On-chain Ownership Tracking**: Ownership percentages calculated on-chain
- **Secure Transfers**: Built on OpenZeppelin's battle-tested contracts

## Contract Functions

### Owner Functions
- `addProperty(propertyId, totalFractions, pricePerFraction)`: Add a new property
- `deactivateProperty(propertyId)`: Deactivate property sales
- `withdraw()`: Withdraw contract balance

### Public Functions
- `mintFractions(to, propertyId, amount)`: Purchase property fractions
- `getAvailableFractions(propertyId)`: Check remaining fractions
- `getOwnershipPercentage(propertyId, owner)`: Get ownership percentage

## Deployment Instructions

### Prerequisites
```bash
npm install --save-dev hardhat @openzeppelin/contracts
npm install --save-dev @nomicfoundation/hardhat-toolbox
```

### 1. Initialize Hardhat Project
```bash
npx hardhat init
```

### 2. Update hardhat.config.js
```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY]
    },
    polygon: {
      url: process.env.POLYGON_RPC_URL,
      accounts: [process.env.PRIVATE_KEY]
    }
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY
  }
};
```

### 3. Create Deployment Script
Create `scripts/deploy.js`:
```javascript
async function main() {
  const PropertyFractionsNFT = await ethers.getContractFactory("PropertyFractionsNFT");
  const contract = await PropertyFractionsNFT.deploy();
  await contract.deployed();

  console.log("PropertyFractionsNFT deployed to:", contract.address);

  // Add properties
  const properties = [
    { id: "summit-living", fractions: 1000, price: ethers.utils.parseEther("0.225") },
    { id: "dreamscape-villas", fractions: 1000, price: ethers.utils.parseEther("0.185") },
    { id: "prime-abodes", fractions: 1000, price: ethers.utils.parseEther("0.350") },
    { id: "harmony-homes", fractions: 1000, price: ethers.utils.parseEther("0.195") },
    { id: "luxe-residences", fractions: 1000, price: ethers.utils.parseEther("0.425") },
    { id: "serene-estates", fractions: 1000, price: ethers.utils.parseEther("0.295") }
  ];

  for (const prop of properties) {
    const tx = await contract.addProperty(prop.id, prop.fractions, prop.price);
    await tx.wait();
    console.log(`Added property: ${prop.id}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
```

### 4. Deploy
```bash
# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Deploy to Polygon mainnet
npx hardhat run scripts/deploy.js --network polygon
```

### 5. Verify Contract
```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### 6. Update Frontend Configuration
After deployment, update the contract address in `src/config/web3.ts`:
```typescript
export const CONTRACT_ADDRESSES = {
  [sepolia.id]: 'YOUR_DEPLOYED_CONTRACT_ADDRESS',
  // ... other networks
};
```

## Testing

Create `test/PropertyFractionsNFT.test.js`:
```javascript
const { expect } = require("chai");

describe("PropertyFractionsNFT", function () {
  it("Should mint fractions correctly", async function () {
    const [owner, buyer] = await ethers.getSigners();
    const PropertyFractionsNFT = await ethers.getContractFactory("PropertyFractionsNFT");
    const contract = await PropertyFractionsNFT.deploy();
    
    await contract.addProperty("test-property", 100, ethers.utils.parseEther("0.1"));
    
    const tx = await contract.connect(buyer).mintFractions(
      buyer.address,
      "test-property",
      10,
      { value: ethers.utils.parseEther("1.0") }
    );
    
    expect(await contract.ownershipCount("test-property", buyer.address)).to.equal(10);
  });
});
```

Run tests:
```bash
npx hardhat test
```

## Security Considerations
- Contract uses OpenZeppelin's audited contracts
- Owner privileges should be transferred to a multisig wallet
- Consider implementing a time-lock for critical functions
- Audit smart contract before mainnet deployment

## Gas Optimization
- Batch minting reduces gas costs for multiple fractions
- Use `calldata` for read-only string parameters
- Consider ERC721A for gas-efficient batch minting

## License
MIT
