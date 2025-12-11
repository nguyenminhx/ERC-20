// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title IERC20
 * @dev Interface chuẩn ERC-20 theo đặc tả Ethereum
 */
interface IERC20 {
    /**
     * @dev Trả về tổng supply của token
     */
    function totalSupply() external view returns (uint256);

    /**
     * @dev Trả về số dư token của một địa chỉ
     */
    function balanceOf(address account) external view returns (uint256);

    /**
     * @dev Chuyển token đến địa chỉ đích
     * @param to Địa chỉ nhận
     * @param amount Số lượng token
     * @return success True nếu thành công
     */
    function transfer(address to, uint256 amount) external returns (bool);

    /**
     * @dev Trả về số token mà spender được phép chi tiêu thay owner
     */
    function allowance(address owner, address spender) external view returns (uint256);

    /**
     * @dev Cho phép spender chi tiêu một lượng token
     * @param spender Địa chỉ được ủy quyền
     * @param amount Số lượng token được phép chi tiêu
     */
    function approve(address spender, uint256 amount) external returns (bool);

    /**
     * @dev Chuyển token từ địa chỉ này sang địa chỉ khác (cần approve trước)
     * @param from Địa chỉ gửi
     * @param to Địa chỉ nhận
     * @param amount Số lượng token
     */
    function transferFrom(address from, address to, uint256 amount) external returns (bool);

    // Events
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
}
