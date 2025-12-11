import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ABI, formatAddress, formatTokenAmount, parseTokenAmount, NETWORKS } from './utils/contract';

// Tab components
const TABS = [
    { id: 'transfer', label: '💸 Transfer', icon: '💸' },
    { id: 'approve', label: '✅ Approve', icon: '✅' },
    { id: 'burn', label: '🔥 Burn', icon: '🔥' },
    { id: 'info', label: '📊 Token Info', icon: '📊' },
];

function App() {
    // State
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [account, setAccount] = useState('');
    const [contractAddress, setContractAddress] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [isOwner, setIsOwner] = useState(false);
    const [activeTab, setActiveTab] = useState('transfer');

    // Token info
    const [tokenInfo, setTokenInfo] = useState({
        name: '',
        symbol: '',
        decimals: 18,
        totalSupply: '0',
        balance: '0',
        paused: false,
    });

    // Form states
    const [transferTo, setTransferTo] = useState('');
    const [transferAmount, setTransferAmount] = useState('');
    const [approveSpender, setApproveSpender] = useState('');
    const [approveAmount, setApproveAmount] = useState('');
    const [burnAmount, setBurnAmount] = useState('');
    const [mintTo, setMintTo] = useState('');
    const [mintAmount, setMintAmount] = useState('');
    const [blacklistAddr, setBlacklistAddr] = useState('');

    // Status
    const [status, setStatus] = useState({ type: '', message: '' });
    const [loading, setLoading] = useState(false);
    const [txHistory, setTxHistory] = useState([]);

    // Load token info
    const loadTokenInfo = useCallback(async () => {
        if (!contract || !account) return;

        try {
            const [name, symbol, decimals, totalSupply, balance, owner, paused] = await Promise.all([
                contract.name(),
                contract.symbol(),
                contract.decimals(),
                contract.totalSupply(),
                contract.balances(account),
                contract.owner(),
                contract.paused(),
            ]);

            setTokenInfo({
                name,
                symbol,
                decimals: Number(decimals),
                totalSupply: totalSupply.toString(),
                balance: balance.toString(),
                paused,
            });

            setIsOwner(owner.toLowerCase() === account.toLowerCase());
        } catch (error) {
            console.error('Error loading token info:', error);
        }
    }, [contract, account]);

    // Connect wallet
    const connectWallet = async () => {
        if (!window.ethereum) {
            setStatus({ type: 'error', message: 'Vui lòng cài đặt MetaMask!' });
            return;
        }

        try {
            setLoading(true);

            // Request accounts
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts'
            });

            if (accounts.length === 0) {
                throw new Error('Không có tài khoản nào được chọn');
            }

            const newProvider = new ethers.BrowserProvider(window.ethereum);
            const newSigner = await newProvider.getSigner();

            setProvider(newProvider);
            setSigner(newSigner);
            setAccount(accounts[0]);
            setIsConnected(true);

            setStatus({ type: 'success', message: 'Đã kết nối ví thành công!' });
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: error.message });
        } finally {
            setLoading(false);
        }
    };

    // Connect to contract
    const connectContract = async () => {
        if (!signer || !contractAddress) {
            setStatus({ type: 'error', message: 'Vui lòng nhập địa chỉ contract!' });
            return;
        }

        try {
            setLoading(true);
            const newContract = new ethers.Contract(contractAddress, CONTRACT_ABI, signer);

            // Verify contract exists by calling a view function
            await newContract.name();

            setContract(newContract);
            setStatus({ type: 'success', message: 'Đã kết nối với contract!' });
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: 'Không thể kết nối contract. Kiểm tra địa chỉ!' });
        } finally {
            setLoading(false);
        }
    };

    // Disconnect wallet
    const disconnect = () => {
        setProvider(null);
        setSigner(null);
        setContract(null);
        setAccount('');
        setIsConnected(false);
        setIsOwner(false);
        setTokenInfo({
            name: '',
            symbol: '',
            decimals: 18,
            totalSupply: '0',
            balance: '0',
            paused: false,
        });
    };

    // Transfer tokens
    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!contract) return;

        try {
            setLoading(true);
            setStatus({ type: 'loading', message: 'Đang xử lý giao dịch...' });

            const amount = parseTokenAmount(transferAmount, tokenInfo.decimals);
            const tx = await contract.transfer(transferTo, amount);

            setStatus({ type: 'loading', message: `Đang chờ xác nhận: ${tx.hash.slice(0, 10)}...` });
            await tx.wait();

            setStatus({ type: 'success', message: `Transfer thành công! Hash: ${tx.hash.slice(0, 20)}...` });
            setTxHistory(prev => [{ hash: tx.hash, type: 'Transfer', status: 'success' }, ...prev.slice(0, 4)]);
            setTransferTo('');
            setTransferAmount('');
            await loadTokenInfo();
        } catch (error) {
            console.error(error);
            setStatus({ type: 'error', message: error.reason || error.message });
        } finally {
            setLoading(false);
        }
    };

    // Approve tokens
    const handleApprove = async (e) => {
        e.preventDefault();
        if (!contract) return;

        try {
            setLoading(true);
            setStatus({ type: 'loading', message: 'Đang xử lý...' });

            const amount = parseTokenAmount(approveAmount, tokenInfo.decimals);
            const tx = await contract.approve(approveSpender, amount);

            await tx.wait();
            setStatus({ type: 'success', message: 'Approve thành công!' });
            setTxHistory(prev => [{ hash: tx.hash, type: 'Approve', status: 'success' }, ...prev.slice(0, 4)]);
            setApproveSpender('');
            setApproveAmount('');
        } catch (error) {
            setStatus({ type: 'error', message: error.reason || error.message });
        } finally {
            setLoading(false);
        }
    };

    // Burn tokens
    const handleBurn = async (e) => {
        e.preventDefault();
        if (!contract) return;

        try {
            setLoading(true);
            setStatus({ type: 'loading', message: 'Đang đốt token...' });

            const amount = parseTokenAmount(burnAmount, tokenInfo.decimals);
            const tx = await contract.burn(amount);

            await tx.wait();
            setStatus({ type: 'success', message: 'Burn thành công!' });
            setTxHistory(prev => [{ hash: tx.hash, type: 'Burn', status: 'success' }, ...prev.slice(0, 4)]);
            setBurnAmount('');
            await loadTokenInfo();
        } catch (error) {
            setStatus({ type: 'error', message: error.reason || error.message });
        } finally {
            setLoading(false);
        }
    };

    // Owner: Mint tokens
    const handleMint = async (e) => {
        e.preventDefault();
        if (!contract || !isOwner) return;

        try {
            setLoading(true);
            setStatus({ type: 'loading', message: 'Đang mint token...' });

            const amount = parseTokenAmount(mintAmount, tokenInfo.decimals);
            const tx = await contract.mint(mintTo, amount);

            await tx.wait();
            setStatus({ type: 'success', message: 'Mint thành công!' });
            setMintTo('');
            setMintAmount('');
            await loadTokenInfo();
        } catch (error) {
            setStatus({ type: 'error', message: error.reason || error.message });
        } finally {
            setLoading(false);
        }
    };

    // Owner: Toggle pause
    const handleTogglePause = async () => {
        if (!contract || !isOwner) return;

        try {
            setLoading(true);
            const tx = tokenInfo.paused
                ? await contract.unpause()
                : await contract.pause();

            await tx.wait();
            setStatus({ type: 'success', message: tokenInfo.paused ? 'Đã unpause!' : 'Đã pause!' });
            await loadTokenInfo();
        } catch (error) {
            setStatus({ type: 'error', message: error.reason || error.message });
        } finally {
            setLoading(false);
        }
    };

    // Owner: Blacklist address
    const handleBlacklist = async (e) => {
        e.preventDefault();
        if (!contract || !isOwner) return;

        try {
            setLoading(true);
            const tx = await contract.blacklist(blacklistAddr);
            await tx.wait();
            setStatus({ type: 'success', message: 'Đã thêm vào blacklist!' });
            setBlacklistAddr('');
        } catch (error) {
            setStatus({ type: 'error', message: error.reason || error.message });
        } finally {
            setLoading(false);
        }
    };

    // Effects
    useEffect(() => {
        if (contract && account) {
            loadTokenInfo();
        }
    }, [contract, account, loadTokenInfo]);

    // Listen for account changes
    useEffect(() => {
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', (accounts) => {
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                } else {
                    disconnect();
                }
            });

            window.ethereum.on('chainChanged', () => {
                window.location.reload();
            });
        }

        return () => {
            if (window.ethereum) {
                window.ethereum.removeAllListeners('accountsChanged');
                window.ethereum.removeAllListeners('chainChanged');
            }
        };
    }, []);

    return (
        <div className="app">
            {/* Header */}
            <header className="header">
                <div className="header__logo">🪙</div>
                <h1 className="header__title">MinhToken DApp</h1>
                <p className="header__subtitle">ERC-20 Token với các tính năng nâng cao</p>
            </header>

            {/* Wallet Connection */}
            <section className="wallet-section">
                {!isConnected ? (
                    <button className="connect-btn" onClick={connectWallet} disabled={loading}>
                        {loading ? <span className="spinner"></span> : '🦊'}
                        Kết nối MetaMask
                    </button>
                ) : (
                    <div className="wallet-info">
                        <span>🟢</span>
                        <span className="wallet-info__address">{formatAddress(account)}</span>
                        <button className="disconnect-btn" onClick={disconnect}>Ngắt kết nối</button>
                    </div>
                )}
            </section>

            {/* Contract Address Input */}
            {isConnected && !contract && (
                <div className="action-card" style={{ marginBottom: '2rem' }}>
                    <h3 className="action-card__title">📝 Nhập địa chỉ Contract</h3>
                    <p className="action-card__description">
                        Nhập địa chỉ contract MinhToken đã deploy để bắt đầu tương tác
                    </p>
                    <div className="form-group">
                        <input
                            type="text"
                            placeholder="0x..."
                            value={contractAddress}
                            onChange={(e) => setContractAddress(e.target.value)}
                        />
                    </div>
                    <button className="submit-btn" onClick={connectContract} disabled={loading || !contractAddress}>
                        {loading ? <span className="spinner"></span> : 'Kết nối Contract'}
                    </button>
                </div>
            )}

            {/* Main Content - Only show when contract connected */}
            {contract && (
                <>
                    {/* Token Info Cards */}
                    <div className="token-info">
                        <div className="info-card">
                            <div className="info-card__label">📛 Token Name</div>
                            <div className="info-card__value">{tokenInfo.name}</div>
                        </div>
                        <div className="info-card">
                            <div className="info-card__label">🏷️ Symbol</div>
                            <div className="info-card__value">{tokenInfo.symbol}</div>
                        </div>
                        <div className="info-card">
                            <div className="info-card__label">💰 Your Balance</div>
                            <div className="info-card__value info-card__value--balance">
                                {formatTokenAmount(tokenInfo.balance, tokenInfo.decimals)} {tokenInfo.symbol}
                            </div>
                        </div>
                        <div className="info-card">
                            <div className="info-card__label">📊 Total Supply</div>
                            <div className="info-card__value">
                                {formatTokenAmount(tokenInfo.totalSupply, tokenInfo.decimals)}
                            </div>
                        </div>
                    </div>

                    {/* Paused Warning */}
                    {tokenInfo.paused && (
                        <div className="status-message error" style={{ marginBottom: '1.5rem' }}>
                            ⚠️ Token đang bị PAUSE - Không thể thực hiện giao dịch
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="tabs">
                        {TABS.map(tab => (
                            <button
                                key={tab.id}
                                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(tab.id)}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'transfer' && (
                        <div className="action-card">
                            <h3 className="action-card__title">💸 Transfer Token</h3>
                            <p className="action-card__description">
                                Chuyển token đến địa chỉ khác
                            </p>
                            <form onSubmit={handleTransfer}>
                                <div className="form-group">
                                    <label>Địa chỉ nhận</label>
                                    <input
                                        type="text"
                                        placeholder="0x..."
                                        value={transferTo}
                                        onChange={(e) => setTransferTo(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Số lượng ({tokenInfo.symbol})</label>
                                    <input
                                        type="number"
                                        placeholder="0.0"
                                        min="0"
                                        step="any"
                                        value={transferAmount}
                                        onChange={(e) => setTransferAmount(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="submit-btn" disabled={loading}>
                                    {loading ? <span className="spinner"></span> : '🚀 Transfer'}
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'approve' && (
                        <div className="action-card">
                            <h3 className="action-card__title">✅ Approve Spender</h3>
                            <p className="action-card__description">
                                Cho phép địa chỉ khác chi tiêu token của bạn
                            </p>
                            <form onSubmit={handleApprove}>
                                <div className="form-group">
                                    <label>Địa chỉ Spender</label>
                                    <input
                                        type="text"
                                        placeholder="0x..."
                                        value={approveSpender}
                                        onChange={(e) => setApproveSpender(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Số lượng ({tokenInfo.symbol})</label>
                                    <input
                                        type="number"
                                        placeholder="0.0"
                                        min="0"
                                        step="any"
                                        value={approveAmount}
                                        onChange={(e) => setApproveAmount(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="submit-btn" disabled={loading}>
                                    {loading ? <span className="spinner"></span> : '✅ Approve'}
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'burn' && (
                        <div className="action-card">
                            <h3 className="action-card__title">🔥 Burn Token</h3>
                            <p className="action-card__description">
                                Đốt token để giảm supply vĩnh viễn
                            </p>
                            <form onSubmit={handleBurn}>
                                <div className="form-group">
                                    <label>Số lượng cần đốt ({tokenInfo.symbol})</label>
                                    <input
                                        type="number"
                                        placeholder="0.0"
                                        min="0"
                                        step="any"
                                        value={burnAmount}
                                        onChange={(e) => setBurnAmount(e.target.value)}
                                        required
                                    />
                                </div>
                                <button type="submit" className="submit-btn submit-btn--danger" disabled={loading}>
                                    {loading ? <span className="spinner"></span> : '🔥 Burn Token'}
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'info' && (
                        <div className="action-card">
                            <h3 className="action-card__title">📊 Token Information</h3>
                            <p className="action-card__description">Thông tin chi tiết về token</p>

                            <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Contract Address</span>
                                    <code style={{ color: 'var(--accent-primary)' }}>{formatAddress(contractAddress)}</code>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Decimals</span>
                                    <span>{tokenInfo.decimals}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                    <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                                    <span style={{ color: tokenInfo.paused ? 'var(--error)' : 'var(--success)' }}>
                                        {tokenInfo.paused ? '⏸️ Paused' : '▶️ Active'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Status Message */}
                    {status.message && (
                        <div className={`status-message ${status.type}`}>
                            {status.type === 'loading' && <span className="spinner"></span>}
                            {status.type === 'success' && '✅'}
                            {status.type === 'error' && '❌'}
                            {status.message}
                        </div>
                    )}

                    {/* Owner Panel */}
                    {isOwner && (
                        <div className="owner-panel">
                            <div className="owner-badge">👑 Owner Functions</div>

                            <div className="owner-actions">
                                {/* Mint */}
                                <div className="action-card">
                                    <h4>🪙 Mint Token</h4>
                                    <form onSubmit={handleMint} style={{ marginTop: '1rem' }}>
                                        <div className="form-group">
                                            <input
                                                type="text"
                                                placeholder="Địa chỉ nhận (0x...)"
                                                value={mintTo}
                                                onChange={(e) => setMintTo(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <input
                                                type="number"
                                                placeholder="Số lượng"
                                                min="0"
                                                step="any"
                                                value={mintAmount}
                                                onChange={(e) => setMintAmount(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <button type="submit" className="submit-btn" disabled={loading}>
                                            Mint Token
                                        </button>
                                    </form>
                                </div>

                                {/* Pause/Unpause */}
                                <div className="action-card">
                                    <h4>⏯️ Pause/Unpause</h4>
                                    <p style={{ color: 'var(--text-secondary)', margin: '1rem 0', fontSize: '0.9rem' }}>
                                        {tokenInfo.paused
                                            ? 'Token đang bị pause. Click để mở lại giao dịch.'
                                            : 'Token đang active. Click để tạm dừng tất cả giao dịch.'}
                                    </p>
                                    <button
                                        className={`submit-btn ${tokenInfo.paused ? '' : 'submit-btn--warning'}`}
                                        onClick={handleTogglePause}
                                        disabled={loading}
                                    >
                                        {tokenInfo.paused ? '▶️ Unpause' : '⏸️ Pause'}
                                    </button>
                                </div>

                                {/* Blacklist */}
                                <div className="action-card">
                                    <h4>🚫 Blacklist Address</h4>
                                    <form onSubmit={handleBlacklist} style={{ marginTop: '1rem' }}>
                                        <div className="form-group">
                                            <input
                                                type="text"
                                                placeholder="Địa chỉ cần chặn (0x...)"
                                                value={blacklistAddr}
                                                onChange={(e) => setBlacklistAddr(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <button type="submit" className="submit-btn submit-btn--danger" disabled={loading}>
                                            Blacklist
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Transaction History */}
                    {txHistory.length > 0 && (
                        <div className="tx-history">
                            <h4 className="tx-history__title">📜 Lịch sử giao dịch</h4>
                            <div className="tx-list">
                                {txHistory.map((tx, index) => (
                                    <div key={index} className="tx-item">
                                        <span>{tx.type}</span>
                                        <code className="tx-item__hash">{tx.hash.slice(0, 16)}...</code>
                                        <span className="tx-item__status tx-item__status--success">✓ Success</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Footer */}
            <footer className="footer">
                <p>MinhToken ERC-20 DApp © 2024</p>
                <p style={{ marginTop: '0.5rem' }}>
                    Built with ❤️ using React, ethers.js & Solidity
                </p>
            </footer>
        </div>
    );
}

export default App;
