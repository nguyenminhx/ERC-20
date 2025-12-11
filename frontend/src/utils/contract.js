// Contract ABI - chỉ bao gồm các function cần thiết
export const CONTRACT_ABI = [
    // ERC-20 Standard
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function decimals() view returns (uint8)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address account) view returns (uint256)",
    "function balances(address account) view returns (uint256)",
    "function allowances(address owner, address spender) view returns (uint256)",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function approve(address spender, uint256 amount) returns (bool)",
    "function transferFrom(address from, address to, uint256 amount) returns (bool)",

    // Advanced Functions
    "function owner() view returns (address)",
    "function paused() view returns (bool)",
    "function blacklisted(address account) view returns (bool)",
    "function feeEnabled() view returns (bool)",
    "function feePercent() view returns (uint256)",
    "function feeCollector() view returns (address)",
    "function mint(address to, uint256 amount)",
    "function burn(uint256 amount)",
    "function pause()",
    "function unpause()",
    "function blacklist(address account)",
    "function unblacklist(address account)",
    "function setFee(bool enabled, uint256 percent)",
    "function transferOwnership(address newOwner)",
    "function getFeeInfo() view returns (bool enabled, uint256 percent, address collector)",

    // Events
    "event Transfer(address indexed from, address indexed to, uint256 value)",
    "event Approval(address indexed owner, address indexed spender, uint256 value)",
    "event Mint(address indexed to, uint256 amount)",
    "event Burn(address indexed from, uint256 amount)",
    "event Paused(address indexed by)",
    "event Unpaused(address indexed by)",
    "event Blacklisted(address indexed account)",
    "event Unblacklisted(address indexed account)",
];

// Default contract address (sẽ được cập nhật sau khi deploy)
export const DEFAULT_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

// Network configurations
export const NETWORKS = {
    1337: {
        name: "Ganache Local",
        rpcUrl: "http://127.0.0.1:8545",
        chainId: "0x7a69",
    },
    31337: {
        name: "Hardhat Local",
        rpcUrl: "http://127.0.0.1:8545",
        chainId: "0x7a69",
    },
    11155111: {
        name: "Sepolia Testnet",
        rpcUrl: "https://sepolia.infura.io/v3/",
        chainId: "0xaa36a7",
        blockExplorer: "https://sepolia.etherscan.io",
    },
};

// Format address để hiển thị ngắn gọn  
export function formatAddress(address) {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Format số token với decimals
export function formatTokenAmount(amount, decimals = 18) {
    if (!amount) return "0";
    const value = Number(amount) / Math.pow(10, decimals);
    return value.toLocaleString("en-US", { maximumFractionDigits: 4 });
}

// Parse số token sang wei
export function parseTokenAmount(amount, decimals = 18) {
    if (!amount || isNaN(amount)) return BigInt(0);
    const value = parseFloat(amount) * Math.pow(10, decimals);
    return BigInt(Math.floor(value));
}
