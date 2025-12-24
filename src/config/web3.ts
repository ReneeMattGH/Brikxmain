import { http, createConfig } from 'wagmi';
import { mainnet, sepolia, polygon } from 'wagmi/chains';
import { injected, metaMask, coinbaseWallet } from 'wagmi/connectors';

// Configure chains and connectors
export const config = createConfig({
  chains: [mainnet, sepolia, polygon],
  connectors: [
    metaMask({
      dappMetadata: {
        name: 'Brikx',
        url: typeof window !== 'undefined' ? window.location.origin : '',
      },
    }),
    coinbaseWallet({
      appName: 'Brikx',
      appLogoUrl: 'https://brikx.app/logo.png',
    }),
    injected({
      shimDisconnect: true,
    }),
  ],
  transports: {
    [mainnet.id]: http('https://eth-mainnet.g.alchemy.com/v2/demo'),
    [sepolia.id]: http('https://eth-sepolia.g.alchemy.com/v2/demo'),
    [polygon.id]: http('https://polygon-mainnet.g.alchemy.com/v2/demo'),
  },
});

// Smart Contract ABI for Property Fractions NFT
export const PROPERTY_FRACTIONS_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'propertyId', type: 'string' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'mintFractions',
    outputs: [{ name: 'tokenIds', type: 'uint256[]' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [{ name: 'propertyId', type: 'string' }],
    name: 'getAvailableFractions',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { name: 'propertyId', type: 'string' },
      { name: 'owner', type: 'address' },
    ],
    name: 'getOwnershipPercentage',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

// Contract addresses (to be updated after deployment)
export const CONTRACT_ADDRESSES = {
  [mainnet.id]: '0x0000000000000000000000000000000000000000',
  [sepolia.id]: '0x0000000000000000000000000000000000000000',
  [polygon.id]: '0x0000000000000000000000000000000000000000',
} as const;
