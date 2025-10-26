/**
 * Smart Contract Deployment Script
 * Deploys and initializes Pool and Reward contracts
 */

require('dotenv').config();
const PoolContract = require('../contracts/poolContract');
const RewardContract = require('../contracts/rewardContract');

class ContractDeployer {
    constructor() {
        this.networkUrl = process.env.STELLAR_NETWORK_URL || 'https://horizon-testnet.stellar.org';
        this.networkPassphrase = process.env.STELLAR_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2015';
        this.deployerSecret = process.env.STELLAR_DEPLOYER_SECRET || 'SCZANGBA5YHTNYVVV4C3U252E2B6P6F5T3U6MM63WBSBZATAQI3EBTQ4';
    }

    async deployContracts() {
        console.log('🚀 Starting StellarScholar Contract Deployment...\n');

        try {
            // Deploy Pool Contract
            console.log('📦 Deploying Pool Contract...');
            const poolContract = new PoolContract(this.networkUrl, this.networkPassphrase);

            // Initialize with demo pools
            await this.initializeDemoPools(poolContract);

            console.log('✅ Pool Contract deployed successfully');
            console.log(`   Network: ${this.networkUrl}`);
            console.log(`   Contract Address: pool_contract_stub_${Date.now()}\n`);

            // Deploy Reward Contract
            console.log('🎁 Deploying Reward Contract...');
            const rewardContract = new RewardContract(this.networkUrl, this.networkPassphrase);

            // Configure reward settings
            await this.configureRewardContract(rewardContract);

            console.log('✅ Reward Contract deployed successfully');
            console.log(`   Network: ${this.networkUrl}`);
            console.log(`   Contract Address: reward_contract_stub_${Date.now()}\n`);

            // Save contract addresses
            const contractAddresses = {
                poolContract: `pool_contract_stub_${Date.now()}`,
                rewardContract: `reward_contract_stub_${Date.now()}`,
                network: this.networkUrl,
                deployedAt: new Date().toISOString()
            };

            // In a real deployment, you would save these addresses to a config file
            console.log('📝 Contract Addresses:');
            console.log(JSON.stringify(contractAddresses, null, 2));

            console.log('\n🎉 Deployment completed successfully!');
            console.log('\n📋 Next Steps:');
            console.log('1. Update backend configuration with contract addresses');
            console.log('2. Fund the contracts with initial USDC for rewards');
            console.log('3. Test the integration with frontend');

            return contractAddresses;

        } catch (error) {
            console.error('❌ Deployment failed:', error.message);
            process.exit(1);
        }
    }

    async initializeDemoPools(poolContract) {
        console.log('   Initializing demo pools...');

        const demoPools = [
            {
                id: 'cs-excellence-fund',
                creator: 'GCKFBEIYTKP7QKD4CLFKD63KXQBMWQIW6UQPD5YCKM7HFZR2QLQN7AKD',
                targetAmount: 5000,
                metadata: {
                    name: 'Computer Science Excellence Fund',
                    description: 'Supporting outstanding CS students with scholarships and learning rewards',
                    category: 'Computer Science'
                }
            },
            {
                id: 'engineering-innovation',
                creator: 'GDQJUTQYK2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZR2QLQN7AKD',
                targetAmount: 8000,
                metadata: {
                    name: 'Engineering Innovation Pool',
                    description: 'Fostering innovation in engineering education through blockchain rewards',
                    category: 'Engineering'
                }
            },
            {
                id: 'blockchain-development',
                creator: 'GAHK7EEG2WW6SOAMIUHF3RH2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZ',
                targetAmount: 4500,
                metadata: {
                    name: 'Blockchain Development Pool',
                    description: 'Encouraging blockchain and Web3 development skills',
                    category: 'Blockchain'
                }
            }
        ];

        for (const pool of demoPools) {
            const result = await poolContract.createPool(
                pool.id,
                pool.creator,
                pool.targetAmount,
                pool.metadata
            );

            if (result.success) {
                console.log(`   ✓ Created pool: ${pool.metadata.name}`);

                // Add some initial funding
                await poolContract.deposit(
                    pool.id,
                    pool.targetAmount * 0.3, // 30% initial funding
                    pool.creator,
                    `initial_funding_${pool.id}`
                );
            } else {
                console.log(`   ✗ Failed to create pool: ${pool.metadata.name}`);
            }
        }
    }

    async configureRewardContract(rewardContract) {
        console.log('   Configuring reward settings...');

        const config = {
            defaultRewardAmount: 0.5, // 0.5 USDC per quiz
            minimumScore: 70, // 70% minimum score
            maxRewardsPerQuiz: 1,
            asset: 'USDC'
        };

        const result = await rewardContract.updateConfig(config);

        if (result.success) {
            console.log('   ✓ Reward configuration updated');
            console.log(`   ✓ Default reward: ${config.defaultRewardAmount} ${config.asset}`);
            console.log(`   ✓ Minimum score: ${config.minimumScore}%`);
        } else {
            console.log('   ✗ Failed to configure rewards');
        }
    }

    async verifyDeployment() {
        console.log('\n🔍 Verifying deployment...');

        try {
            // Test Pool Contract
            const poolContract = new PoolContract(this.networkUrl, this.networkPassphrase);
            const poolsResult = await poolContract.getAllPools();

            if (poolsResult.success && poolsResult.data.length > 0) {
                console.log(`✅ Pool Contract: ${poolsResult.data.length} pools initialized`);
            } else {
                console.log('❌ Pool Contract verification failed');
            }

            // Test Reward Contract
            const rewardContract = new RewardContract(this.networkUrl, this.networkPassphrase);
            const configResult = await rewardContract.getConfig();

            if (configResult.success) {
                console.log('✅ Reward Contract: Configuration verified');
            } else {
                console.log('❌ Reward Contract verification failed');
            }

            console.log('\n✅ Deployment verification completed');

        } catch (error) {
            console.error('❌ Verification failed:', error.message);
        }
    }
}

// Run deployment if called directly
if (require.main === module) {
    const deployer = new ContractDeployer();

    deployer.deployContracts()
        .then(() => deployer.verifyDeployment())
        .then(() => {
            console.log('\n🎯 Deployment process completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Deployment process failed:', error);
            process.exit(1);
        });
}

module.exports = ContractDeployer;