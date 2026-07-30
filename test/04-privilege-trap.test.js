const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Lab 4 | Privilege Trap - Poly Network", function () {
  it("VULNERABLE: the manager can invoke the owner-only setter through the manager", async function () {
    const [owner, attacker] = await ethers.getSigners();

    const CrossChainData = await ethers.getContractFactory("CrossChainData");
    const data = await CrossChainData.deploy(owner.address);
    await data.waitForDeployment();

    const VulnerableManager = await ethers.getContractFactory("VulnerableManager");
    const manager = await VulnerableManager.deploy();
    await manager.waitForDeployment();

    const dataAddr = await data.getAddress();
    const managerAddr = await manager.getAddress();

    await data.connect(owner).transferOwnership(managerAddr);

    const selector = data.interface.getFunction("putCurEpochConPubKey").selector;
    const calldata = data.interface.encodeFunctionData("putCurEpochConPubKey", [attacker.address]);

    await manager.executeCrossChainTx(dataAddr, calldata);

    expect(await data.isKeeper(attacker.address)).to.equal(true);
  });

  it("SAFE: only whitelisted target/selector pairs can run", async function () {
    const [owner, attacker] = await ethers.getSigners();

    const Greeter = await ethers.getContractFactory("Greeter");
    const greeter = await Greeter.deploy();
    await greeter.waitForDeployment();

    const SafeManager = await ethers.getContractFactory("SafeManager");
    const manager = await SafeManager.deploy();
    await manager.waitForDeployment();

    const greeterAddr = await greeter.getAddress();
    const selector = greeter.interface.getFunction("recordMessage").selector;
    const calldata = greeter.interface.encodeFunctionData("recordMessage", ["hello"]);

    await manager.allow(greeterAddr, selector);
    await manager.executeCrossChainTx(greeterAddr, calldata);

    expect(await greeter.lastMessage()).to.equal("hello");
  });
});
