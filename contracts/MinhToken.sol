// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./interfaces/IERC20.sol";

/**
 * @title MinhToken
 * @author Minh
 * @dev ERC-20 Token với các tính năng nâng cao:
 * - Mint: Owner có thể tạo thêm token
 * - Burn: Người dùng có thể đốt token của mình
 * - Pause: Owner có thể tạm dừng tất cả giao dịch
 * - Blacklist: Owner có thể chặn địa chỉ xấu
 * - Fee: Phí giao dịch (có thể bật/tắt)
 */
contract MinhToken is IERC20 {
    // ============ State Variables ============
    
    // Token metadata
    string public name = "MinhToken";
    string public symbol = "MTK";
    uint8 public decimals = 18;
    
    // Total supply
    uint256 private _totalSupply;
    
    // Core mappings (theo yêu cầu)
    mapping(address => uint256) public balances;
    mapping(address => mapping(address => uint256)) public allowances;
    
    // Advanced features
    address public owner;
    bool public paused;
    mapping(address => bool) public blacklisted;
    
    // Fee configuration
    bool public feeEnabled;
    uint256 public feePercent = 1; // 1% fee
    address public feeCollector;
    
    // ============ Events ============
    
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event Mint(address indexed to, uint256 amount);
    event Burn(address indexed from, uint256 amount);
    event Paused(address indexed by);
    event Unpaused(address indexed by);
    event Blacklisted(address indexed account);
    event Unblacklisted(address indexed account);
    event FeeUpdated(bool enabled, uint256 percent);
    
    // ============ Modifiers ============
    
    modifier onlyOwner() {
        require(msg.sender == owner, "MinhToken: caller is not the owner");
        _;
    }
    
    modifier whenNotPaused() {
        require(!paused, "MinhToken: token transfer is paused");
        _;
    }
    
    modifier notBlacklisted(address account) {
        require(!blacklisted[account], "MinhToken: account is blacklisted");
        _;
    }
    
    // ============ Constructor ============
    
    /**
     * @dev Khởi tạo token với supply ban đầu
     * @param initialSupply Số lượng token ban đầu (đã tính decimals)
     */
    constructor(uint256 initialSupply) {
        owner = msg.sender;
        feeCollector = msg.sender;
        _mint(msg.sender, initialSupply * 10**decimals);
    }
    
    // ============ ERC-20 Core Functions ============
    
    /**
     * @dev Trả về tổng supply
     */
    function totalSupply() external view override returns (uint256) {
        return _totalSupply;
    }
    
    /**
     * @dev Trả về số dư của tài khoản
     */
    function balanceOf(address account) external view override returns (uint256) {
        return balances[account];
    }
    
    /**
     * @dev Transfer token đến địa chỉ khác
     * Core function theo yêu cầu: transfer(to, amount)
     */
    function transfer(address to, uint256 amount) 
        external 
        override 
        whenNotPaused 
        notBlacklisted(msg.sender) 
        notBlacklisted(to) 
        returns (bool) 
    {
        _transfer(msg.sender, to, amount);
        return true;
    }
    
    /**
     * @dev Trả về allowance của spender
     */
    function allowance(address _owner, address spender) external view override returns (uint256) {
        return allowances[_owner][spender];
    }
    
    /**
     * @dev Approve cho spender chi tiêu token
     * Core function theo yêu cầu: approve(spender, amount)
     */
    function approve(address spender, uint256 amount) 
        external 
        override 
        whenNotPaused 
        notBlacklisted(msg.sender) 
        returns (bool) 
    {
        require(spender != address(0), "MinhToken: approve to zero address");
        
        allowances[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    /**
     * @dev Transfer token từ địa chỉ khác (cần approve trước)
     * Core function theo yêu cầu: transferFrom(from, to, amount)
     */
    function transferFrom(address from, address to, uint256 amount) 
        external 
        override 
        whenNotPaused 
        notBlacklisted(from) 
        notBlacklisted(to) 
        notBlacklisted(msg.sender)
        returns (bool) 
    {
        require(allowances[from][msg.sender] >= amount, "MinhToken: insufficient allowance");
        
        allowances[from][msg.sender] -= amount;
        _transfer(from, to, amount);
        return true;
    }
    
    // ============ Advanced Functions ============
    
    /**
     * @dev Mint thêm token (chỉ owner)
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Burn token của chính mình
     */
    function burn(uint256 amount) external whenNotPaused notBlacklisted(msg.sender) {
        require(balances[msg.sender] >= amount, "MinhToken: burn amount exceeds balance");
        
        balances[msg.sender] -= amount;
        _totalSupply -= amount;
        
        emit Burn(msg.sender, amount);
        emit Transfer(msg.sender, address(0), amount);
    }
    
    /**
     * @dev Tạm dừng tất cả giao dịch (chỉ owner)
     */
    function pause() external onlyOwner {
        paused = true;
        emit Paused(msg.sender);
    }
    
    /**
     * @dev Tiếp tục cho phép giao dịch (chỉ owner)
     */
    function unpause() external onlyOwner {
        paused = false;
        emit Unpaused(msg.sender);
    }
    
    /**
     * @dev Thêm địa chỉ vào blacklist (chỉ owner)
     */
    function blacklist(address account) external onlyOwner {
        require(account != owner, "MinhToken: cannot blacklist owner");
        blacklisted[account] = true;
        emit Blacklisted(account);
    }
    
    /**
     * @dev Xóa địa chỉ khỏi blacklist (chỉ owner)
     */
    function unblacklist(address account) external onlyOwner {
        blacklisted[account] = false;
        emit Unblacklisted(account);
    }
    
    /**
     * @dev Cấu hình phí giao dịch (chỉ owner)
     */
    function setFee(bool enabled, uint256 percent) external onlyOwner {
        require(percent <= 10, "MinhToken: fee too high (max 10%)");
        feeEnabled = enabled;
        feePercent = percent;
        emit FeeUpdated(enabled, percent);
    }
    
    /**
     * @dev Đặt địa chỉ nhận phí (chỉ owner)
     */
    function setFeeCollector(address collector) external onlyOwner {
        require(collector != address(0), "MinhToken: invalid collector address");
        feeCollector = collector;
    }
    
    /**
     * @dev Chuyển quyền sở hữu (chỉ owner)
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "MinhToken: new owner is zero address");
        
        address oldOwner = owner;
        owner = newOwner;
        
        emit OwnershipTransferred(oldOwner, newOwner);
    }
    
    // ============ Internal Functions ============
    
    /**
     * @dev Internal transfer với logic phí
     */
    function _transfer(address from, address to, uint256 amount) internal {
        require(from != address(0), "MinhToken: transfer from zero address");
        require(to != address(0), "MinhToken: transfer to zero address");
        require(balances[from] >= amount, "MinhToken: insufficient balance");
        
        uint256 transferAmount = amount;
        uint256 feeAmount = 0;
        
        // Tính phí nếu được bật và không phải owner
        if (feeEnabled && from != owner && to != owner) {
            feeAmount = (amount * feePercent) / 100;
            transferAmount = amount - feeAmount;
        }
        
        balances[from] -= amount;
        balances[to] += transferAmount;
        
        // Chuyển phí cho feeCollector
        if (feeAmount > 0) {
            balances[feeCollector] += feeAmount;
            emit Transfer(from, feeCollector, feeAmount);
        }
        
        emit Transfer(from, to, transferAmount);
    }
    
    /**
     * @dev Internal mint
     */
    function _mint(address to, uint256 amount) internal {
        require(to != address(0), "MinhToken: mint to zero address");
        
        _totalSupply += amount;
        balances[to] += amount;
        
        emit Mint(to, amount);
        emit Transfer(address(0), to, amount);
    }
    
    // ============ View Functions ============
    
    /**
     * @dev Kiểm tra contract có đang pause không
     */
    function isPaused() external view returns (bool) {
        return paused;
    }
    
    /**
     * @dev Kiểm tra địa chỉ có bị blacklist không
     */
    function isBlacklisted(address account) external view returns (bool) {
        return blacklisted[account];
    }
    
    /**
     * @dev Trả về thông tin fee
     */
    function getFeeInfo() external view returns (bool enabled, uint256 percent, address collector) {
        return (feeEnabled, feePercent, feeCollector);
    }
}
