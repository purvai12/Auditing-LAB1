const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Lab 2 | Access Control - Ronin", function () {
  function encodeWithdrawId(to, amount, nonce) {
    const abi = new ethers.AbiCoder();
    return ethers.keccak256(abi.encode(["address", "uint256", "uint256"], [to, amount, nonce]));
  }

  async function deployBridge(name) {
    const [owner, validatorOne, validatorTwo, validatorThree] = await ethers.getSigners();
    const Bridge = await ethers.getContractFactory(name);
    const bridge = await Bridge.deploy(
      [validatorOne.address, validatorTwo.address, validatorThree.address],
      3
    );
    await bridge.waitForDeployment();
    return { bridge, owner, validatorOne, validatorTwo, validatorThree };
  }

  it("VULNERABLE: one validator can reuse the same key and satisfy the threshold", async function () {
    const { bridge, owner, validatorOne } = await deployBridge("VulnerableBridge");
    await owner.sendTransaction({ to: await bridge.getAddress(), value: ethers.parseEther("1") });

    const recipient = ethers.Wallet.createRandom().address;
    const amount = 1;
    const nonce = 1;
    const id = encodeWithdrawId(recipient, amount, nonce);
    const signature = await validatorOne.signMessage(ethers.getBytes(id));

    await expect(
      bridge.withdraw(recipient, amount, nonce, [signature, signature, signature])
    ).to.not.be.reverted;
  });

  it("SAFE: duplicate signers are rejected", async function () {
    const { bridge, validatorOne } = await deployBridge("SafeBridge");

    const recipient = ethers.Wallet.createRandom().address;
    const amount = 1;
    const nonce = 2;
    const id = encodeWithdrawId(recipient, amount, nonce);
    const signature = await validatorOne.signMessage(ethers.getBytes(id));

    await expect(
      bridge.withdraw(recipient, amount, nonce, [signature, signature, signature])
    ).to.be.reverted;
  });

  it("LESSON: even distinct compromised keys can still break the system", async function () {
    const { bridge, owner, validatorOne, validatorTwo, validatorThree } = await deployBridge("VulnerableBridge");
    await owner.sendTransaction({ to: await bridge.getAddress(), value: ethers.parseEther("1") });

    const recipient = ethers.Wallet.createRandom().address;
    const amount = 1;
    const nonce = 3;
    const id = encodeWithdrawId(recipient, amount, nonce);
    const sig1 = await validatorOne.signMessage(ethers.getBytes(id));
    const sig2 = await validatorTwo.signMessage(ethers.getBytes(id));
    const sig3 = await validatorThree.signMessage(ethers.getBytes(id));

    await expect(
      bridge.withdraw(recipient, amount, nonce, [sig1, sig2, sig3])
    ).to.not.be.reverted;
  });
});
