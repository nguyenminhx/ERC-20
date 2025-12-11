# MinhToken - ERC-20 Token

![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)
![Hardhat](https://img.shields.io/badge/Hardhat-2.19.0-yellow)
![React](https://img.shields.io/badge/React-18.2-61DAFB)
![License](https://img.shields.io/badge/License-MIT-green)

Token ERC-20 chuẩn với các tính năng nâng cao, bao gồm Web DApp để tương tác.

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Cài đặt](#-cài-đặt)
- [Deploy Smart Contract](#-deploy-smart-contract)
- [Chạy Web DApp](#-chạy-web-dapp)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [API Reference](#-api-reference)
- [Testing](#-testing)

---

## ✨ Tính năng

### Core ERC-20 Functions
| Function | Mô tả |
|----------|-------|
| `transfer(to, amount)` | Chuyển token đến địa chỉ khác |
| `approve(spender, amount)` | Cho phép spender chi tiêu token |
| `transferFrom(from, to, amount)` | Chuyển token từ địa chỉ được approve |
| `balanceOf(account)` | Xem số dư token |
| `allowance(owner, spender)` | Xem số token được approve |

### Advanced Features
| Feature | Mô tả |
|---------|-------|
| 🪙 **Mint** | Owner có thể tạo thêm token |
| 🔥 **Burn** | Đốt token để giảm supply |
| ⏸️ **Pause/Unpause** | Tạm dừng tất cả giao dịch |
| 🚫 **Blacklist** | Chặn địa chỉ xấu giao dịch |
| 💸 **Transaction Fee** | Phí giao dịch có thể cấu hình |
| 👑 **Ownership** | Chuyển quyền owner |

---

## 🚀 Cài đặt

### Yêu cầu
- Node.js >= 18.0
- npm >= 9.0
- MetaMask browser extension
- Ganache (cho local testing)

### Bước 1: Clone và cài đặt dependencies

```bash
cd erc20-token
npm install
```

### Bước 2: Cài đặt frontend

```bash
cd frontend
npm install
```

---

## 📦 Deploy Smart Contract

### Option 1: Deploy lên Ganache (Local)

1. **Khởi động Ganache**
   - Mở Ganache Desktop
   - Tạo workspace mới hoặc quickstart
   - Đảm bảo RPC URL là `http://127.0.0.1:7545`

2. **Deploy contract**
```bash
npx hardhat run scripts/deploy.js --network ganache
```

3. **Copy contract address** từ output để sử dụng trong DApp

### Option 2: Deploy lên Hardhat Network (Local)

1. **Chạy Hardhat node**
```bash
npx hardhat node
```

2. **Deploy contract** (terminal mới)
```bash
npx hardhat run scripts/deploy.js --network localhost
```

### Option 3: Deploy lên Sepolia Testnet

1. **Cấu hình .env file**
```bash
cp .env.example .env
# Edit .env với Infura key và private key
```

2. **Deploy**
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

---

## 🌐 Chạy Web DApp

```bash
cd frontend
npm run dev
```

Mở browser tại `http://localhost:3000`

### Hướng dẫn sử dụng

1. **Kết nối MetaMask** - Click nút "Kết nối MetaMask"
2. **Nhập Contract Address** - Paste địa chỉ contract đã deploy
3. **Tương tác với token**:
   - **Transfer**: Chuyển token đến địa chỉ khác
   - **Approve**: Cho phép địa chỉ khác sử dụng token
   - **Burn**: Đốt token của bạn
   - **Owner functions**: Mint, Pause, Blacklist (chỉ owner)

### Add Token vào MetaMask

1. Mở MetaMask → Click "Import tokens"
2. Paste contract address
3. Token Symbol (MTK) và Decimals (18) sẽ tự động điền
4. Click "Add Custom Token"

---

## 📁 Cấu trúc dự án

```
erc20-token/
├── contracts/
│   ├── MinhToken.sol          # Smart contract chính
│   └── interfaces/
│       └── IERC20.sol         # ERC-20 interface
├── scripts/
│   └── deploy.js              # Deploy script
├── test/
│   └── MinhToken.test.js      # Unit tests (25+ test cases)
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # React component chính
│   │   ├── index.css          # Styling
│   │   └── utils/
│   │       └── contract.js    # ABI & utilities
│   ├── index.html
│   └── package.json
├── hardhat.config.js
├── package.json
└── README.md
```

---

## 📖 API Reference

### Core Mappings

```solidity
// Số dư của mỗi địa chỉ
mapping(address => uint256) public balances;

// Số token được approve cho mỗi spender
mapping(address => mapping(address => uint256)) public allowances;
```

### Events

```solidity
event Transfer(address indexed from, address indexed to, uint256 value);
event Approval(address indexed owner, address indexed spender, uint256 value);
event Mint(address indexed to, uint256 amount);
event Burn(address indexed from, uint256 amount);
event Paused(address indexed by);
event Unpaused(address indexed by);
event Blacklisted(address indexed account);
```

---

## 🧪 Testing

Chạy toàn bộ test suite:

```bash
npm test
```

### Test Coverage

| Category | Tests |
|----------|-------|
| Deployment | 4 tests |
| Transfer | 3 tests |
| Approve & TransferFrom | 4 tests |
| Mint | 2 tests |
| Burn | 2 tests |
| Pause | 3 tests |
| Blacklist | 4 tests |
| Fee | 3 tests |
| Ownership | 2 tests |

---

## 🔒 Security Features

1. **Modifiers**
   - `onlyOwner`: Chỉ owner mới gọi được
   - `whenNotPaused`: Không cho phép khi đang pause
   - `notBlacklisted`: Chặn địa chỉ trong blacklist

2. **Validations**
   - Kiểm tra zero address
   - Kiểm tra sufficient balance
   - Kiểm tra sufficient allowance
   - Fee cap tối đa 10%

---

## 📝 License

MIT License - xem file [LICENSE](LICENSE) để biết thêm chi tiết.

---

## 👨‍💻 Author

**Minh** - MinhToken ERC-20 Project

---

## 🙏 Acknowledgments

- [OpenZeppelin](https://openzeppelin.com/) - ERC-20 Standard Reference
- [Hardhat](https://hardhat.org/) - Development Environment
- [ethers.js](https://docs.ethers.org/) - Ethereum Library
