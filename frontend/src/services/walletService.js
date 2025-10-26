/**
 * Wallet Service - Freighter Wallet Integration
 * Handles wallet connection, transaction signing, and balance queries
 */

import { Horizon, Networks, Asset, Keypair, Operation, TransactionBuilder } from '@stellar/stellar-sdk';
import {
    isConnected,
    requestAccess,
    getAddress,
    getNetwork,
    signTransaction
} from '@stellar/freighter-api';

class WalletService {
    constructor() {
        this.server = new Horizon.Server(
            import.meta.env.VITE_STELLAR_NETWORK_URL || 'https://horizon-testnet.stellar.org'
        );
        this.networkPassphrase = import.meta.env.VITE_STELLAR_NETWORK_PASSPHRASE || Networks.TESTNET;
        this.isFreighterAvailable = false;

        // Check Freighter availability
        this.checkFreighterAvailability();
    }

    /**
     * Check if Freighter wallet is available
     */
    async checkFreighterAvailability() {
        try {
            // Use the official Freighter API to check if installed
            const result = await isConnected();
            this.isFreighterAvailable = result.isConnected;

            if (!result.isConnected) {
                console.warn('Freighter wallet not detected. Please install Freighter extension.');
            } else {
                console.log('✅ Freighter wallet detected');
            }
        } catch (error) {
            console.warn('Error checking Freighter availability:', error);
            this.isFreighterAvailable = false;
        }

        // Re-check periodically in case Freighter loads later
        if (!this.isFreighterAvailable && typeof window !== 'undefined') {
            setTimeout(() => {
                this.checkFreighterAvailability();
            }, 1000);
        }
    }

    /**
     * Connect to Freighter wallet
     */
    async connectWallet() {
        try {
            // Re-check Freighter availability
            await this.checkFreighterAvailability();

            if (!this.isFreighterAvailable) {
                return {
                    success: false,
                    error: 'Freighter wallet not detected. Please install the Freighter browser extension from https://www.freighter.app/'
                };
            }

            // Request access and get public key
            const accessResult = await requestAccess();

            if (accessResult.error) {
                return {
                    success: false,
                    error: accessResult.error
                };
            }

            const publicKey = accessResult.address;

            if (!publicKey) {
                return {
                    success: false,
                    error: 'Wallet connection was rejected. Please approve the connection request in Freighter.'
                };
            }

            // Validate the public key
            if (!this.isValidStellarAddress(publicKey)) {
                return {
                    success: false,
                    error: 'Invalid wallet address received from Freighter'
                };
            }

            // Check network
            const networkResult = await getNetwork();

            if (networkResult.error) {
                return {
                    success: false,
                    error: networkResult.error
                };
            }

            const expectedNetwork = this.networkPassphrase === Networks.TESTNET ? 'TESTNET' : 'PUBLIC';

            if (networkResult.network !== expectedNetwork) {
                return {
                    success: false,
                    error: `Please switch Freighter to ${expectedNetwork} network`
                };
            }

            // Get wallet balance
            const balance = await this.getBalance(publicKey);

            return {
                success: true,
                data: {
                    publicKey,
                    balance,
                    network: this.networkPassphrase
                }
            };
        } catch (error) {
            console.error('Wallet connection error:', error);
            return {
                success: false,
                error: this.getWalletErrorMessage(error)
            };
        }
    }

    /**
     * Get wallet balance
     */
    async getBalance(publicKey) {
        try {
            if (!publicKey) {
                throw new Error('Public key is required');
            }

            const account = await this.server.loadAccount(publicKey);

            // Find USDC balance (or XLM if USDC not found)
            let balance = 0;

            for (const balanceItem of account.balances) {
                if (balanceItem.asset_type === 'native') {
                    // XLM balance
                    balance = parseFloat(balanceItem.balance);
                } else if (balanceItem.asset_code === 'USDC') {
                    // USDC balance (preferred)
                    balance = parseFloat(balanceItem.balance);
                    break;
                }
            }

            return balance;
        } catch (error) {
            console.error('Balance query error:', error);

            // If account doesn't exist, return 0
            if (error.response && error.response.status === 404) {
                return 0;
            }

            throw error;
        }
    }

    /**
     * Get detailed account information
     */
    async getAccountInfo(publicKey) {
        try {
            const account = await this.server.loadAccount(publicKey);

            const balances = account.balances.map(balance => ({
                asset_type: balance.asset_type,
                asset_code: balance.asset_code || 'XLM',
                asset_issuer: balance.asset_issuer,
                balance: parseFloat(balance.balance),
                limit: balance.limit ? parseFloat(balance.limit) : null
            }));

            return {
                success: true,
                data: {
                    id: account.id,
                    sequence: account.sequence,
                    balances,
                    signers: account.signers,
                    thresholds: account.thresholds,
                    flags: account.flags
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Sign transaction with Freighter
     */
    async signTransaction(transactionXDR) {
        try {
            if (!this.isFreighterAvailable) {
                throw new Error('Freighter wallet not available');
            }

            // Use the official Freighter API
            const signedResult = await signTransaction(
                transactionXDR,
                {
                    networkPassphrase: this.networkPassphrase
                }
            );

            if (signedResult.error) {
                throw new Error(signedResult.error);
            }

            return {
                success: true,
                data: {
                    signedXDR: signedResult.signedTxXdr
                }
            };
        } catch (error) {
            console.error('Transaction signing error:', error);
            return {
                success: false,
                error: this.getWalletErrorMessage(error)
            };
        }
    }

    /**
     * Submit signed transaction to network
     */
    async submitTransaction(signedXDR) {
        try {
            const transaction = TransactionBuilder.fromXDR(signedXDR, this.networkPassphrase);
            const result = await this.server.submitTransaction(transaction);

            return {
                success: true,
                data: {
                    hash: result.hash,
                    ledger: result.ledger,
                    envelope_xdr: result.envelope_xdr,
                    result_xdr: result.result_xdr
                }
            };
        } catch (error) {
            console.error('Transaction submission error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Get transaction history for an account
     */
    async getTransactionHistory(publicKey, limit = 10) {
        try {
            const transactions = await this.server
                .transactions()
                .forAccount(publicKey)
                .limit(limit)
                .order('desc')
                .call();

            const formattedTransactions = transactions.records.map(tx => ({
                id: tx.id,
                hash: tx.hash,
                ledger: tx.ledger_attr,
                created_at: tx.created_at,
                source_account: tx.source_account,
                fee_charged: tx.fee_charged,
                operation_count: tx.operation_count,
                memo: tx.memo,
                memo_type: tx.memo_type
            }));

            return {
                success: true,
                data: formattedTransactions
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Create a payment transaction (unsigned)
     */
    async createPaymentTransaction(sourcePublicKey, destinationPublicKey, amount, asset = 'native', memo = '') {
        try {
            const sourceAccount = await this.server.loadAccount(sourcePublicKey);
            const fee = await this.server.fetchBaseFee();

            let paymentAsset;
            if (asset === 'native') {
                paymentAsset = Asset.native();
            } else {
                // For USDC or other assets, you'd need the issuer
                // This is a simplified version
                paymentAsset = new Asset(asset.code, asset.issuer);
            }

            const transaction = new TransactionBuilder(sourceAccount, {
                fee,
                networkPassphrase: this.networkPassphrase
            })
                .addOperation(Operation.payment({
                    destination: destinationPublicKey,
                    asset: paymentAsset,
                    amount: amount.toString()
                }))
                .setTimeout(30);

            if (memo) {
                transaction.addMemo(Memo.text(memo));
            }

            const builtTransaction = transaction.build();

            return {
                success: true,
                data: {
                    xdr: builtTransaction.toXDR()
                }
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Send payment (create, sign, and submit)
     */
    async sendPayment(sourcePublicKey, destinationPublicKey, amount, asset = 'native', memo = '') {
        try {
            // Create transaction
            const createResult = await this.createPaymentTransaction(
                sourcePublicKey,
                destinationPublicKey,
                amount,
                asset,
                memo
            );

            if (!createResult.success) {
                return createResult;
            }

            // Sign transaction
            const signResult = await this.signTransaction(createResult.data.xdr);

            if (!signResult.success) {
                return signResult;
            }

            // Submit transaction
            const submitResult = await this.submitTransaction(signResult.data.signedXDR);

            return submitResult;
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Check if wallet is currently connected
     */
    async isWalletConnected() {
        try {
            if (!this.isFreighterAvailable) {
                return false;
            }

            // Use the official Freighter API
            const addressResult = await getAddress();
            return !!addressResult.address && !addressResult.error;
        } catch (error) {
            return false;
        }
    }

    /**
     * Check if Freighter is installed
     */
    async isFreighterInstalled() {
        try {
            const result = await isConnected();
            return result.isConnected;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get Freighter installation URL
     */
    getFreighterInstallUrl() {
        const userAgent = navigator.userAgent;

        if (userAgent.includes('Chrome')) {
            return 'https://chrome.google.com/webstore/detail/freighter/bcacfldlkkdogcmkkibnjlakofdplcbk';
        } else if (userAgent.includes('Firefox')) {
            return 'https://addons.mozilla.org/en-US/firefox/addon/freighter/';
        } else {
            return 'https://www.freighter.app/';
        }
    }

    /**
     * Get current wallet public key
     */
    async getCurrentWalletAddress() {
        try {
            if (!this.isFreighterAvailable) {
                return null;
            }

            // Use the official Freighter API
            const addressResult = await getAddress();

            if (addressResult.error) {
                return null;
            }

            return addressResult.address;
        } catch (error) {
            return null;
        }
    }

    /**
     * Validate Stellar address format
     */
    isValidStellarAddress(address) {
        try {
            Keypair.fromPublicKey(address);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Get user-friendly error message
     */
    getWalletErrorMessage(error) {
        if (typeof error === 'string') {
            return error;
        }

        if (error.message) {
            // Common Freighter error messages
            if (error.message.includes('User declined access')) {
                return 'Wallet connection was declined. Please try again and approve the connection.';
            }

            if (error.message.includes('Freighter is locked')) {
                return 'Freighter wallet is locked. Please unlock your wallet and try again.';
            }

            if (error.message.includes('No account')) {
                return 'No account found in Freighter wallet. Please create or import an account.';
            }

            return error.message;
        }

        return 'An unexpected wallet error occurred. Please try again.';
    }

    /**
     * Format balance for display
     */
    formatBalance(balance, decimals = 7) {
        if (typeof balance !== 'number') {
            return '0.00';
        }

        return balance.toFixed(decimals).replace(/\.?0+$/, '');
    }

    /**
     * Get network info
     */
    getNetworkInfo() {
        return {
            networkPassphrase: this.networkPassphrase,
            horizonUrl: this.server.serverURL.toString(),
            isTestnet: this.networkPassphrase === Networks.TESTNET
        };
    }
}

// Export singleton instance
export const walletService = new WalletService();
export default walletService;