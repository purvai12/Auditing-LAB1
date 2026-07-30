const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Lab 3 | Signature Verification - Wormhole", function () {
  it("VULNERABLE: a caller-supplied verifier can be a fake and mint tokens", async function () {
    const [owner, recipient] = await ethers.getSigners();

    const VulnerableBridge = await ethers.getContractFactory("VulnerableTokenBridge");
    const vulnerableBridge = await VulnerableBridge.deploy();
    await vulnerableBridge.waitForDeployment();

    const FakeVerifier = await ethers.getContractFactory("FakeVerifier");
    const fakeVerifier = await FakeVerifier.deploy();
    await fakeVerifier.waitForDeployment();

    await vulnerableBridge.mint(
      recipient.address,
      1000,
      await fakeVerifier.getAddress(),
      ethers.id("vaa"),
      "0x"
    );

    expect(await vulnerableBridge.balanceOf(recipient.address)).to.equal(1000);
  });

  it("SAFE: the verifier is fixed at deploy time, so a forged VAA fails", async function () {
    const [owner, recipient] = await ethers.getSigners();

    const RealVerifier = await ethers.getContractFactory("RealVerifier");
    const realVerifier = await RealVerifier.deploy(owner.address);
    await realVerifier.waitForDeployment();

    const SafeBridge = await ethers.getContractFactory("SafeTokenBridge");
    const safeBridge = await SafeBridge.deploy(await realVerifier.getAddress());
    await safeBridge.waitForDeployment();

    await expect(
      safeBridge.mint(recipient.address, 1000, ethers.id("vaa"), "0x")
    ).to.be.reverted;
  });
});
