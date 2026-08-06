# Smart Contract Security Labs

This repository contains four hands-on smart contract security labs inspired by famous blockchain exploits. Each lab includes vulnerable and secure Solidity contracts along with Hardhat test cases that demonstrate both the exploit and its mitigation.

## Directory layout

```text
contracts/
  01-reentrancy/
    VulnerableDAO.sol
    Attacker.sol
    SafeDAO.sol
  02-access-control/
    VulnerableBridge.sol
    SafeBridge.sol
  03-signature-verification/
    Verifiers.sol
    VulnerableTokenBridge.sol
    SafeTokenBridge.sol
  04-privilege-trap/
    CrossChainData.sol
    VulnerableManager.sol
    SafeManager.sol
    Greeter.sol

test/
  01-reentrancy.test.js
  02-access-control.test.js
  03-signature-verification.test.js
  04-privilege-trap.test.js
```

## Technologies Used

- Solidity
- Hardhat
- Ethers.js
- Chai
- OpenZeppelin Contracts

---

## Lab 1 - Reentrancy Attack (The DAO Hack)

### Description
This lab demonstrates the famous DAO reentrancy vulnerability, where an attacker repeatedly calls the vulnerable contract before its internal state is updated.

### Vulnerability
The vulnerable contract performs an external call before updating the user's balance, allowing an attacker to recursively withdraw funds from the contract.

### Mitigation
The secure implementation uses:

- Checks-Effects-Interactions (CEI) pattern.
- ReentrancyGuard-style protection.

---

## Lab 2 - Duplicate Signature Bug (Ronin Bridge)

### Description
This lab models the Ronin Bridge validator signature vulnerability.

### Vulnerability
The vulnerable contract counts validator signatures without ensuring that they belong to distinct validators. As a result, duplicate signatures can satisfy the required threshold.

### Mitigation
The secure implementation:

- Requires validator signatures to be distinct.
- Enforces sorted validator addresses before accepting signatures.

---

## Lab 3 - Wormhole Token Bridge Verification Bug

### Description
This lab demonstrates a Wormhole-style token bridge verification vulnerability.

### Vulnerability
The vulnerable token bridge allows the caller to provide the verifier contract address. An attacker can supply a malicious verifier that always returns true and mint wrapped tokens without legitimate authorization.

### Mitigation
The secure implementation:

- Stores a trusted verifier during deployment.
- Uses immutable storage so the verifier cannot be modified.

---

## Lab 4 - Privilege Trap (Poly Network)

### Description
This lab models the Poly Network privilege escalation vulnerability.

### Vulnerability
The vulnerable manager contract executes arbitrary target addresses and calldata. An attacker can abuse the manager's privileges to invoke privileged functions on another contract.

### Mitigation
The secure implementation:

- Uses a whitelist of approved target contracts and function selectors.
- Allows only explicitly permitted cross-chain calls.

---

## Project Structure

```text
Smart-Contract-Security-Labs/
├── contracts/
├── test/
├── screenshots/
│   ├── reentrancy.png
│   ├── access-control.png
│   ├── signature-verification.png
│   └── privilege-trap.png
├── README.md
├── package.json
└── hardhat.config.js
```

---

## Running Tests Screenshot

The following image shows the test run output captured on the host machine:

![Running Tests](screenshots/running-tests.png)

If the image doesn't render on GitHub, open the raw image directly:

https://raw.githubusercontent.com/purvai12/Auditing-LAB1/main/screenshots/running-tests.png

## Installation

Install all project dependencies:

```bash
npm install
```

Compile the smart contracts:

```bash
npm run compile
```

---

## Running the Tests

Run all tests:

```bash
npm run test
```

Run individual labs:

### Lab 1 - Reentrancy

```bash
npm run test:reentrancy
```

### Lab 2 - Duplicate Signature Bug

```bash
npm run test:access-control
```

### Lab 3 - Wormhole Token Bridge

```bash
npx hardhat test test/03-signature-verification.test.js
```

### Lab 4 - Privilege Trap

```bash
npm run test:privilege-trap
```

---

## Learning Outcomes

By completing these labs, the following smart contract security concepts are demonstrated:

- Reentrancy vulnerabilities and mitigations.
- Signature verification and validator threshold checks.
- Trust assumptions in cross-chain bridges.
- Privilege escalation attacks.
- Access control mechanisms.
- Function selector whitelisting.
- Secure smart contract development practices.

---

## Disclaimer

This repository is intended for educational purposes only. All exploits are executed locally on a Hardhat development network to demonstrate smart contract vulnerabilities and their corresponding security mitigations.
