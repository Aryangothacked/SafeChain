// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract AuthorityRegistry {
    address public owner;

    struct AuthorityInfo {
        string jurisdiction;
        uint8 level;
        bool isRegistered;
    }

    mapping(address => AuthorityInfo) public authorities;

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerAuthority(address wallet, string memory jurisdiction, uint8 level) public onlyOwner {
        authorities[wallet] = AuthorityInfo({
            jurisdiction: jurisdiction,
            level: level,
            isRegistered: true
        });
    }

    function isAuthority(address wallet) public view returns (bool) {
        return authorities[wallet].isRegistered;
    }

    function getAuthorityInfo(address wallet) public view returns (string memory jurisdiction, uint8 level) {
        require(authorities[wallet].isRegistered, "Wallet is not a registered authority");
        return (authorities[wallet].jurisdiction, authorities[wallet].level);
    }

    function revokeAuthority(address wallet) public onlyOwner {
        authorities[wallet].isRegistered = false;
    }
}
