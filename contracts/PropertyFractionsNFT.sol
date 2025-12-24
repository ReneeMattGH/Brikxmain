// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title PropertyFractionsNFT
 * @dev ERC721 token representing fractional ownership of real estate properties
 */
contract PropertyFractionsNFT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    struct Property {
        string propertyId;
        uint256 totalFractions;
        uint256 availableFractions;
        uint256 pricePerFraction;
        bool isActive;
    }

    mapping(string => Property) public properties;
    mapping(uint256 => string) public tokenToProperty;
    mapping(string => mapping(address => uint256)) public ownershipCount;

    event PropertyAdded(string indexed propertyId, uint256 totalFractions, uint256 pricePerFraction);
    event FractionsMinted(address indexed buyer, string indexed propertyId, uint256[] tokenIds, uint256 amount);
    event FractionsTransferred(address indexed from, address indexed to, string indexed propertyId, uint256 tokenId);

    constructor() ERC721("Brikx Property Fractions", "BRIKX") Ownable(msg.sender) {}

    /**
     * @dev Add a new property for fractional ownership
     */
    function addProperty(
        string memory propertyId,
        uint256 totalFractions,
        uint256 pricePerFraction
    ) external onlyOwner {
        require(properties[propertyId].totalFractions == 0, "Property already exists");
        require(totalFractions > 0, "Total fractions must be greater than 0");
        require(pricePerFraction > 0, "Price must be greater than 0");

        properties[propertyId] = Property({
            propertyId: propertyId,
            totalFractions: totalFractions,
            availableFractions: totalFractions,
            pricePerFraction: pricePerFraction,
            isActive: true
        });

        emit PropertyAdded(propertyId, totalFractions, pricePerFraction);
    }

    /**
     * @dev Mint multiple fractions of a property
     */
    function mintFractions(
        address to,
        string memory propertyId,
        uint256 amount
    ) external payable returns (uint256[] memory) {
        Property storage property = properties[propertyId];
        require(property.isActive, "Property is not active");
        require(amount > 0 && amount <= property.availableFractions, "Invalid amount");
        require(msg.value >= property.pricePerFraction * amount, "Insufficient payment");

        uint256[] memory tokenIds = new uint256[](amount);
        
        for (uint256 i = 0; i < amount; i++) {
            uint256 tokenId = _tokenIdCounter.current();
            _tokenIdCounter.increment();
            
            _safeMint(to, tokenId);
            tokenToProperty[tokenId] = propertyId;
            tokenIds[i] = tokenId;
        }

        property.availableFractions -= amount;
        ownershipCount[propertyId][to] += amount;

        emit FractionsMinted(to, propertyId, tokenIds, amount);

        return tokenIds;
    }

    /**
     * @dev Get available fractions for a property
     */
    function getAvailableFractions(string memory propertyId) external view returns (uint256) {
        return properties[propertyId].availableFractions;
    }

    /**
     * @dev Get ownership percentage for an address
     */
    function getOwnershipPercentage(string memory propertyId, address owner) external view returns (uint256) {
        Property memory property = properties[propertyId];
        if (property.totalFractions == 0) return 0;
        
        uint256 owned = ownershipCount[propertyId][owner];
        return (owned * 10000) / property.totalFractions; // Returns percentage * 100 (e.g., 1550 = 15.50%)
    }

    /**
     * @dev Override transfer to update ownership counts
     */
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        address from = _ownerOf(tokenId);
        string memory propertyId = tokenToProperty[tokenId];

        if (from != address(0)) {
            ownershipCount[propertyId][from] -= 1;
        }
        if (to != address(0)) {
            ownershipCount[propertyId][to] += 1;
        }

        if (from != address(0) && to != address(0)) {
            emit FractionsTransferred(from, to, propertyId, tokenId);
        }

        return super._update(to, tokenId, auth);
    }

    /**
     * @dev Withdraw funds (only owner)
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        payable(owner()).transfer(balance);
    }

    /**
     * @dev Deactivate a property
     */
    function deactivateProperty(string memory propertyId) external onlyOwner {
        properties[propertyId].isActive = false;
    }
}
