import { walletService } from './walletService';
import { authService } from './authService';

/**
 * Stellar Rewards Service - Real USDC Payments
 * Handles actual Stellar transactions for quiz rewards
 */

class StellarRewardsService {
    constructor() {
        // Platform wallet that holds USDC for rewards
        this.PLATFORM_WALLET = process.env.VITE_PLATFORM_WALLET_ADDRESS;
        this.USDC_ISSUER = process.env.VITE_USDC_ISSUER || 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN'; // Circle USDC on testnet
    }

    /**
     * Send USDC reward to user's wallet
     */
    async sendReward(userWalletAddress, amount, quizId) {
        try {
            // 1. Verify user has connected wallet
            if (!userWalletAddress) {
                return {
                    success: false,
                    error: 'No wallet connected. Please connect your Freighter wallet first.'
                };
            }

            // 2. Create USDC payment transaction
            const paymentResult = await this.createUSDCPayment(
                userWalletAddress,
                amount,
                `Quiz reward: ${quizId}`
            );

            if (!paymentResult.success) {
                return paymentResult;
            }

            // 3. Record transaction in backend
            const recordResult = await this.recordRewardTransaction(
                userWalletAddress,
                amount,
                quizId,
                paymentResult.transactionHash
            );

            return {
                success: true,
                data: {
                    amount,
                    transactionHash: paymentResult.transactionHash,
                    walletAddress: userWalletAddress,
                    message: `Successfully sent ${amount} USDC to your wallet!`
                }
            };

        } catch (error) {
            console.error('Reward sending error:', error);
            return {
                success: false,
                error: 'Failed to send reward. Please try again.'
            };
        }
    }

    /**
     * Create USDC payment transaction
     */
    async createUSDCPayment(destinationAddress, amount, memo) {
        try {
            // For MVP: Use a funded platform wallet to send rewards
            // In production: This would be a backend service with proper key management

            const paymentData = {
                destination: destinationAddress,
                amount: amount.toString(),
                asset: {
                    code: 'USDC',
                    issuer: this.USDC_ISSUER
                },
                memo: memo
            };

            // Call backend to initiate payment
            const response = await fetch('/api/stellar/send-reward', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authService.getToken()}`
                },
                body: JSON.stringify(paymentData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Payment failed');
            }

            return {
                success: true,
                transactionHash: result.transactionHash
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Record reward transaction in database
     */
    async recordRewardTransaction(walletAddress, amount, quizId, transactionHash) {
        try {
            const response = await fetch('/api/transactions/reward', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authService.getToken()}`
                },
                body: JSON.stringify({
                    walletAddress,
                    amount,
                    quizId,
                    transactionHash,
                    type: 'quiz_reward'
                })
            });

            return await response.json();
        } catch (error) {
            console.error('Failed to record transaction:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if user has USDC trustline
     */
    async checkUSDCTrustline(walletAddress) {
        try {
            const accountInfo = await walletService.getAccountInfo(walletAddress);

            if (!accountInfo.success) {
                return { success: false, hasTrustline: false };
            }

            const hasTrustline = accountInfo.data.balances.some(
                balance => balance.asset_code === 'USDC' && balance.asset_issuer === this.USDC_ISSUER
            );

            return {
                success: true,
                hasTrustline
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Help user create USDC trustline
     */
    async createUSDCTrustline(walletAddress) {
        try {
            // This would create a trustline transaction for the user to sign
            const trustlineXDR = await this.buildTrustlineTransaction(walletAddress);

            // User signs with Freighter
            const signResult = await walletService.signTransaction(trustlineXDR);

            if (!signResult.success) {
                return signResult;
            }

            // Submit to network
            const submitResult = await walletService.submitTransaction(signResult.data.signedXDR);

            return submitResult;
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Build trustline transaction
     */
    async buildTrustlineTransaction(walletAddress) {
        // Implementation would use Stellar SDK to build trustline operation
        // This is a simplified version
        return "trustline_xdr_here";
    }
}

export const stellarRewardsService = new StellarRewardsService();
export default stellarRewardsService;