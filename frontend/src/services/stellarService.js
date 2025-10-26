import {
    Keypair,
    TransactionBuilder,
    Operation,
    Memo
} from '@stellar/stellar-sdk'
import {
    requestAccess,
    getAddress,
    getNetwork,
    signTransaction
} from '@stellar/freighter-api'
import {
    server,
    STELLAR_CONFIG,
    USDC_ASSET,
    XLM_ASSET,
    isFreighterAvailable,
    checkFreighterPermission,
    checkFreighterConnection
} from '../config/stellar'

export const stellarService = {
    // Connect to Freighter wallet using proper @stellar/freighter-api methods
    async connectWallet() {
        try {
            console.log('🔌 Starting wallet connection...')

            // Check if Freighter is available
            if (!isFreighterAvailable()) {
                console.error('❌ Freighter not available')
                return {
                    success: false,
                    error: 'Freighter wallet is not installed. Please install the Freighter browser extension.'
                }
            }

            console.log('✅ Freighter is available')

            // Check if Freighter is connected using isConnected() from docs
            const connectionStatus = await checkFreighterConnection()
            console.log('🔍 Connection status:', connectionStatus)

            if (!connectionStatus.isConnected) {
                return {
                    success: false,
                    error: 'Freighter wallet is not connected. Please ensure Freighter extension is enabled and unlocked.'
                }
            }

            // Use the official Freighter API methods directly
            console.log('🎯 Using Freighter API')

            // Request access and get public key
            let publicKey
            try {
                console.log('🔑 Requesting access...')

                // Request access using official API
                const accessResult = await requestAccess()

                if (accessResult.error) {
                    throw new Error(accessResult.error)
                }

                publicKey = accessResult.address
                console.log('✅ Got public key:', publicKey)

                if (!publicKey) {
                    throw new Error('No address returned from Freighter')
                }
            } catch (error) {
                console.error('❌ Access error:', error)

                // Handle user rejection
                if (error.message && (error.message.includes('User declined') || error.message.includes('User denied'))) {
                    return {
                        success: false,
                        error: 'Connection request was rejected. Please approve the connection in Freighter.'
                    }
                }

                throw new Error(error.message || 'Failed to get wallet address')
            }

            // Get network using official API
            const networkResult = await getNetwork()

            if (networkResult.error) {
                return {
                    success: false,
                    error: networkResult.error
                }
            }

            const network = networkResult.network
            console.log('🌐 Network:', network)

            // Validate network
            if (network !== STELLAR_CONFIG.network) {
                return {
                    success: false,
                    error: `Please switch Freighter to ${STELLAR_CONFIG.network} network`
                }
            }

            // Check if account exists and is funded
            try {
                await server.loadAccount(publicKey)
                console.log('✅ Account loaded successfully')
            } catch (accountError) {
                console.error('⚠️ Account error:', accountError)
                if (accountError.response?.status === 404) {
                    return {
                        success: false,
                        error: 'Account not found. Please fund your account first.',
                        needsFunding: true,
                        publicKey
                    }
                }
            }

            console.log('🎉 Wallet connection successful!')
            return {
                publicKey,
                network,
                success: true
            }
        } catch (error) {
            let errorMessage = error.message

            // Handle specific Freighter errors
            if (error.message.includes('User declined access')) {
                errorMessage = 'Connection cancelled. Please approve the connection request.'
            } else if (error.message.includes('Freighter is locked')) {
                errorMessage = 'Freighter wallet is locked. Please unlock your wallet.'
            } else if (error.message.includes('User denied')) {
                errorMessage = 'Connection request denied. Please try again and approve the request.'
            }

            return {
                success: false,
                error: errorMessage
            }
        }
    },

    // Check if wallet is connected
    async isWalletConnected() {
        try {
            if (!isFreighterAvailable()) {
                return false
            }

            return await checkFreighterPermission()
        } catch (error) {
            return false
        }
    },

    // Get current wallet info
    async getWalletInfo() {
        try {
            if (!isFreighterAvailable()) {
                return {
                    success: false,
                    error: 'Freighter wallet not available'
                }
            }

            // Use official Freighter API
            const addressResult = await getAddress()

            if (addressResult.error) {
                return {
                    success: false,
                    error: addressResult.error
                }
            }

            const publicKey = addressResult.address

            const networkResult = await getNetwork()

            if (networkResult.error) {
                return {
                    success: false,
                    error: networkResult.error
                }
            }

            return {
                success: true,
                publicKey,
                network: networkResult.network,
                isCorrectNetwork: networkResult.network === STELLAR_CONFIG.network
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    },

    // Get account balance
    async getAccountBalance(publicKey) {
        try {
            const account = await server.loadAccount(publicKey)
            const balances = account.balances.map(balance => ({
                asset: balance.asset_type === 'native' ? 'XLM' : `${balance.asset_code}:${balance.asset_issuer}`,
                balance: balance.balance,
                assetType: balance.asset_type,
                assetCode: balance.asset_code,
                assetIssuer: balance.asset_issuer
            }))

            return { balances, success: true }
        } catch (error) {
            return {
                success: false,
                error: error.message,
                balances: []
            }
        }
    },

    // Send payment
    async sendPayment(fromPublicKey, toPublicKey, amount, asset = XLM_ASSET, memo = '') {
        try {
            // Load sender account
            const account = await server.loadAccount(fromPublicKey)
            const fee = await server.fetchBaseFee()

            // Build transaction
            const transactionBuilder = new TransactionBuilder(account, {
                fee,
                networkPassphrase: STELLAR_CONFIG.networkPassphrase
            })

            // Add payment operation
            transactionBuilder.addOperation(
                Operation.payment({
                    destination: toPublicKey,
                    asset: asset,
                    amount: amount.toString()
                })
            )

            // Add memo if provided
            if (memo) {
                transactionBuilder.addMemo(Memo.text(memo))
            }

            // Set timeout and build
            const transaction = transactionBuilder.setTimeout(30).build()

            // Sign with Freighter using official API
            const signResult = await signTransaction(
                transaction.toXDR(),
                {
                    networkPassphrase: STELLAR_CONFIG.networkPassphrase
                }
            )

            if (signResult.error) {
                throw new Error(`Failed to sign transaction: ${signResult.error}`)
            }

            // Submit transaction
            const signedTransaction = TransactionBuilder.fromXDR(signResult.signedTxXdr, STELLAR_CONFIG.networkPassphrase)
            const result = await server.submitTransaction(signedTransaction)

            return {
                success: true,
                transactionHash: result.hash,
                result
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    },

    // Send quiz reward (handled by backend in production)
    async sendQuizReward(toPublicKey, memo = 'Quiz completion reward') {
        // In production, this would be handled by the backend
        // The backend would have access to a funding account and would
        // process the payment after verifying the quiz completion

        try {
            // For demo purposes, we'll simulate the payment process
            const rewardAmount = STELLAR_CONFIG.quizRewardAmount;

            // This would typically call a backend endpoint that handles the payment
            // const response = await fetch('/api/stellar/send-reward', {
            //     method: 'POST',
            //     headers: { 'Content-Type': 'application/json' },
            //     body: JSON.stringify({ recipient: toPublicKey, memo })
            // });

            // For now, return a simulated success response
            return {
                success: true,
                transactionHash: 'demo_tx_' + Date.now(),
                amount: rewardAmount,
                message: 'Reward payment processed successfully'
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    // Get transaction history
    async getTransactionHistory(publicKey, limit = 10) {
        try {
            const transactions = await server
                .transactions()
                .forAccount(publicKey)
                .limit(limit)
                .order('desc')
                .call()

            return {
                success: true,
                transactions: transactions.records
            }
        } catch (error) {
            return {
                success: false,
                error: error.message,
                transactions: []
            }
        }
    },

    // Create trustline for USDC
    async createUSDCTrustline(publicKey) {
        try {
            // Load account
            const account = await server.loadAccount(publicKey)
            const fee = await server.fetchBaseFee()

            // Build transaction
            const transaction = new TransactionBuilder(account, {
                fee,
                networkPassphrase: STELLAR_CONFIG.networkPassphrase
            })
                .addOperation(
                    Operation.changeTrust({
                        asset: USDC_ASSET
                    })
                )
                .setTimeout(30)
                .build()

            // Sign with Freighter using official API
            const signResult = await signTransaction(
                transaction.toXDR(),
                {
                    networkPassphrase: STELLAR_CONFIG.networkPassphrase
                }
            )

            if (signResult.error) {
                throw new Error(`Failed to sign transaction: ${signResult.error}`)
            }

            // Submit transaction
            const signedTransaction = TransactionBuilder.fromXDR(signResult.signedTxXdr, STELLAR_CONFIG.networkPassphrase)
            const result = await server.submitTransaction(signedTransaction)

            return {
                success: true,
                transactionHash: result.hash,
                result
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    },

    // Fund account using Friendbot (testnet only)
    async fundAccount(publicKey) {
        try {
            if (STELLAR_CONFIG.network !== 'testnet') {
                return {
                    success: false,
                    error: 'Account funding only available on testnet'
                }
            }

            const response = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`)

            if (!response.ok) {
                throw new Error('Friendbot funding failed')
            }

            const result = await response.json()

            return {
                success: true,
                transactionHash: result.hash,
                message: 'Account funded successfully'
            }
        } catch (error) {
            return {
                success: false,
                error: error.message
            }
        }
    },

    // Check if account has USDC trustline
    async hasUSDCTrustline(publicKey) {
        try {
            const account = await server.loadAccount(publicKey)

            const usdcTrustline = account.balances.find(balance =>
                balance.asset_code === 'USDC' &&
                balance.asset_issuer === USDC_ASSET.getIssuer()
            )

            return {
                success: true,
                hasTrustline: !!usdcTrustline,
                balance: usdcTrustline ? usdcTrustline.balance : '0'
            }
        } catch (error) {
            return {
                success: false,
                error: error.message,
                hasTrustline: false
            }
        }
    }
}