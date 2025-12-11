const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MinhToken", function () {
    let MinhToken;
    let token;
    let owner;
    let addr1;
    let addr2;
    const initialSupply = 1000000;

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        MinhToken = await ethers.getContractFactory("MinhToken");
        token = await MinhToken.deploy(initialSupply);
        await token.waitForDeployment();
    });

    // ============ Deployment Tests ============
    describe("Deployment", function () {
        it("Should set the correct token name and symbol", async function () {
            expect(await token.name()).to.equal("MinhToken");
            expect(await token.symbol()).to.equal("MTK");
        });

        it("Should set the correct decimals", async function () {
            expect(await token.decimals()).to.equal(18);
        });

        it("Should assign the total supply to the owner", async function () {
            const ownerBalance = await token.balances(owner.address);
            expect(await token.totalSupply()).to.equal(ownerBalance);
        });

        it("Should set the deployer as owner", async function () {
            expect(await token.owner()).to.equal(owner.address);
        });
    });

    // ============ Core Function Tests ============
    describe("Transfer", function () {
        it("Should transfer tokens between accounts", async function () {
            const amount = ethers.parseEther("100");

            await token.transfer(addr1.address, amount);
            expect(await token.balances(addr1.address)).to.equal(amount);

            await token.connect(addr1).transfer(addr2.address, amount);
            expect(await token.balances(addr2.address)).to.equal(amount);
        });

        it("Should fail if sender doesn't have enough tokens", async function () {
            const initialBalance = await token.balances(owner.address);

            await expect(
                token.connect(addr1).transfer(owner.address, 1)
            ).to.be.revertedWith("MinhToken: insufficient balance");

            expect(await token.balances(owner.address)).to.equal(initialBalance);
        });

        it("Should emit Transfer event", async function () {
            const amount = ethers.parseEther("100");

            await expect(token.transfer(addr1.address, amount))
                .to.emit(token, "Transfer")
                .withArgs(owner.address, addr1.address, amount);
        });
    });

    describe("Approve and TransferFrom", function () {
        it("Should approve tokens for spending", async function () {
            const amount = ethers.parseEther("100");

            await token.approve(addr1.address, amount);
            expect(await token.allowances(owner.address, addr1.address)).to.equal(amount);
        });

        it("Should emit Approval event", async function () {
            const amount = ethers.parseEther("100");

            await expect(token.approve(addr1.address, amount))
                .to.emit(token, "Approval")
                .withArgs(owner.address, addr1.address, amount);
        });

        it("Should transferFrom after approval", async function () {
            const amount = ethers.parseEther("100");

            await token.approve(addr1.address, amount);
            await token.connect(addr1).transferFrom(owner.address, addr2.address, amount);

            expect(await token.balances(addr2.address)).to.equal(amount);
            expect(await token.allowances(owner.address, addr1.address)).to.equal(0);
        });

        it("Should fail transferFrom without sufficient allowance", async function () {
            const amount = ethers.parseEther("100");

            await expect(
                token.connect(addr1).transferFrom(owner.address, addr2.address, amount)
            ).to.be.revertedWith("MinhToken: insufficient allowance");
        });
    });

    // ============ Advanced Feature Tests ============
    describe("Mint", function () {
        it("Should allow owner to mint tokens", async function () {
            const amount = ethers.parseEther("1000");
            const initialSupply = await token.totalSupply();

            await token.mint(addr1.address, amount);

            expect(await token.balances(addr1.address)).to.equal(amount);
            expect(await token.totalSupply()).to.equal(initialSupply + amount);
        });

        it("Should fail if non-owner tries to mint", async function () {
            await expect(
                token.connect(addr1).mint(addr2.address, 1000)
            ).to.be.revertedWith("MinhToken: caller is not the owner");
        });
    });

    describe("Burn", function () {
        it("Should allow users to burn their tokens", async function () {
            const amount = ethers.parseEther("100");
            const initialSupply = await token.totalSupply();

            await token.burn(amount);

            expect(await token.totalSupply()).to.equal(initialSupply - amount);
        });

        it("Should fail if burn amount exceeds balance", async function () {
            const balance = await token.balances(addr1.address);

            await expect(
                token.connect(addr1).burn(1)
            ).to.be.revertedWith("MinhToken: burn amount exceeds balance");
        });
    });

    describe("Pause", function () {
        it("Should allow owner to pause and unpause", async function () {
            await token.pause();
            expect(await token.paused()).to.equal(true);

            await token.unpause();
            expect(await token.paused()).to.equal(false);
        });

        it("Should prevent transfers when paused", async function () {
            await token.pause();

            await expect(
                token.transfer(addr1.address, 100)
            ).to.be.revertedWith("MinhToken: token transfer is paused");
        });

        it("Should fail if non-owner tries to pause", async function () {
            await expect(
                token.connect(addr1).pause()
            ).to.be.revertedWith("MinhToken: caller is not the owner");
        });
    });

    describe("Blacklist", function () {
        it("Should allow owner to blacklist address", async function () {
            await token.blacklist(addr1.address);
            expect(await token.blacklisted(addr1.address)).to.equal(true);
        });

        it("Should prevent blacklisted address from transferring", async function () {
            await token.transfer(addr1.address, ethers.parseEther("100"));
            await token.blacklist(addr1.address);

            await expect(
                token.connect(addr1).transfer(addr2.address, 1)
            ).to.be.revertedWith("MinhToken: account is blacklisted");
        });

        it("Should allow owner to unblacklist address", async function () {
            await token.blacklist(addr1.address);
            await token.unblacklist(addr1.address);
            expect(await token.blacklisted(addr1.address)).to.equal(false);
        });

        it("Should not allow blacklisting owner", async function () {
            await expect(
                token.blacklist(owner.address)
            ).to.be.revertedWith("MinhToken: cannot blacklist owner");
        });
    });

    describe("Fee", function () {
        it("Should allow owner to set fee", async function () {
            await token.setFee(true, 2);
            const feeInfo = await token.getFeeInfo();

            expect(feeInfo.enabled).to.equal(true);
            expect(feeInfo.percent).to.equal(2n);
        });

        it("Should deduct fee on transfer when enabled", async function () {
            await token.setFee(true, 10); // 10% fee
            await token.transfer(addr1.address, ethers.parseEther("100"));

            // addr1 transfers 100 tokens, 10% fee = 10 tokens
            const amount = ethers.parseEther("100");
            const initialOwnerBalance = await token.balances(owner.address);

            await token.connect(addr1).transfer(addr2.address, amount);

            // addr2 should receive 90 tokens
            expect(await token.balances(addr2.address)).to.equal(ethers.parseEther("90"));
            // Owner (fee collector) should receive 10 tokens
            expect(await token.balances(owner.address)).to.be.gt(initialOwnerBalance);
        });

        it("Should fail if fee percentage is too high", async function () {
            await expect(
                token.setFee(true, 11)
            ).to.be.revertedWith("MinhToken: fee too high (max 10%)");
        });
    });

    describe("Ownership", function () {
        it("Should transfer ownership", async function () {
            await token.transferOwnership(addr1.address);
            expect(await token.owner()).to.equal(addr1.address);
        });

        it("Should fail if non-owner tries to transfer ownership", async function () {
            await expect(
                token.connect(addr1).transferOwnership(addr2.address)
            ).to.be.revertedWith("MinhToken: caller is not the owner");
        });
    });
});
