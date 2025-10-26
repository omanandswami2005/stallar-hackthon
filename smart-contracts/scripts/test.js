/**
 * Smart Contract Testing Script
 * Tests Pool and Reward contract functionality
 */

const PoolContract = require('../contracts/poolContract');
const RewardContract = require('../contracts/rewardContract');

class ContractTester {
    constructor() {
        this.networkUrl = 'https://horizon-testnet.stellar.org';
        this.networkPassphrase = 'Test SDF Network ; September 2015';

        // Test wallet addresses
        this.testWallets = {
            creator: 'GCKFBEIYTKP7QKD4CLFKD63KXQBMWQIW6UQPD5YCKM7HFZR2QLQN7AKD',
            student1: 'GDQJUTQYK2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZR2QLQN7AKD',
            student2: 'GAHK7EEG2WW6SOAMIUHF3RH2T4EAKVS4DAAKS4UZ2QX5LKAKJM7HFZ',
            contributor: 'GBBORXCY3PQRRDLJ7G7DWHQBXPCJVFGJ4RGMJQVAX6ORAUH6RWSPP6FM'
        };
    }

    async runAllTests() {
        console.log('🧪 Starting StellarScholar Contract Tests...\n');

        let passedTests = 0;
        let totalTests = 0;

        try {
            // Pool Contract Tests
            console.log('📦 Testing Pool Contract...');
            const poolResults = await this.testPoolContract();
            passedTests += poolResults.passed;
            totalTests += poolResults.total;

            console.log('\n🎁 Testing Reward Contract...');
            const rewardResults = await this.testRewardContract();
            passedTests += rewardResults.passed;
            totalTests += rewardResults.total;

            console.log('\n🔗 Testing Contract Integration...');
            const integrationResults = await this.testIntegration();
            passedTests += integrationResults.passed;
            totalTests += integrationResults.total;

            // Summary
            console.log('\n📊 Test Summary:');
            console.log(`✅ Passed: ${passedTests}/${totalTests}`);
            console.log(`❌ Failed: ${totalTests - passedTests}/${totalTests}`);
            console.log(`📈 Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

            if (passedTests === totalTests) {
                console.log('\n🎉 All tests passed! Contracts are ready for deployment.');
            } else {
                console.log('\n⚠️  Some tests failed. Please review and fix issues before deployment.');
            }

        } catch (error) {
            console.error('💥 Test suite failed:', error.message);
        }
    }

    async testPoolContract() {
        const poolContract = new PoolContract(this.networkUrl, this.networkPassphrase);
        let passed = 0;
        let total = 0;

        // Test 1: Create Pool
        total++;
        try {
            const result = await poolContract.createPool(
                'test-pool-1',
                this.testWallets.creator,
                1000,
                { name: 'Test Pool', description: 'Test pool for unit testing' }
            );

            if (result.success) {
                console.log('   ✅ Pool creation test passed');
                passed++;
            } else {
                console.log('   ❌ Pool creation test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Pool creation test failed:', error.message);
        }

        // Test 2: Deposit to Pool
        total++;
        try {
            const result = await poolContract.deposit(
                'test-pool-1',
                250,
                this.testWallets.contributor,
                'test_deposit_1'
            );

            if (result.success && result.newBalance === 250) {
                console.log('   ✅ Pool deposit test passed');
                passed++;
            } else {
                console.log('   ❌ Pool deposit test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Pool deposit test failed:', error.message);
        }

        // Test 3: Get Pool Balance
        total++;
        try {
            const result = await poolContract.getBalance('test-pool-1');

            if (result.success && result.balance === 250) {
                console.log('   ✅ Pool balance test passed');
                passed++;
            } else {
                console.log('   ❌ Pool balance test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Pool balance test failed:', error.message);
        }

        // Test 4: Withdraw from Pool
        total++;
        try {
            const result = await poolContract.withdraw(
                'test-pool-1',
                50,
                this.testWallets.student1,
                'scholarship'
            );

            if (result.success && result.newBalance === 200) {
                console.log('   ✅ Pool withdrawal test passed');
                passed++;
            } else {
                console.log('   ❌ Pool withdrawal test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Pool withdrawal test failed:', error.message);
        }

        // Test 5: Invalid Operations
        total++;
        try {
            // Try to withdraw more than available
            const result = await poolContract.withdraw(
                'test-pool-1',
                500,
                this.testWallets.student1,
                'scholarship'
            );

            if (!result.success && result.error.includes('Insufficient')) {
                console.log('   ✅ Invalid withdrawal test passed');
                passed++;
            } else {
                console.log('   ❌ Invalid withdrawal test failed: Should have rejected');
            }
        } catch (error) {
            console.log('   ❌ Invalid withdrawal test failed:', error.message);
        }

        return { passed, total };
    }

    async testRewardContract() {
        const rewardContract = new RewardContract(this.networkUrl, this.networkPassphrase);
        let passed = 0;
        let total = 0;

        // Test 1: Distribute Reward
        total++;
        try {
            const result = await rewardContract.distributeReward(
                this.testWallets.student1,
                0.5,
                'quiz-1',
                85,
                'test-pool-1'
            );

            if (result.success && result.amount === 0.5) {
                console.log('   ✅ Reward distribution test passed');
                passed++;
            } else {
                console.log('   ❌ Reward distribution test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Reward distribution test failed:', error.message);
        }

        // Test 2: Prevent Duplicate Rewards
        total++;
        try {
            const result = await rewardContract.distributeReward(
                this.testWallets.student1,
                0.5,
                'quiz-1',
                90,
                'test-pool-1'
            );

            if (!result.success && result.error.includes('already claimed')) {
                console.log('   ✅ Duplicate reward prevention test passed');
                passed++;
            } else {
                console.log('   ❌ Duplicate reward prevention test failed');
            }
        } catch (error) {
            console.log('   ❌ Duplicate reward prevention test failed:', error.message);
        }

        // Test 3: Minimum Score Validation
        total++;
        try {
            const result = await rewardContract.distributeReward(
                this.testWallets.student2,
                0.5,
                'quiz-2',
                65, // Below minimum score
                'test-pool-1'
            );

            if (!result.success && result.error.includes('below minimum')) {
                console.log('   ✅ Minimum score validation test passed');
                passed++;
            } else {
                console.log('   ❌ Minimum score validation test failed');
            }
        } catch (error) {
            console.log('   ❌ Minimum score validation test failed:', error.message);
        }

        // Test 4: Get Reward History
        total++;
        try {
            const result = await rewardContract.getRewardHistory(this.testWallets.student1);

            if (result.success && result.data.totalRewards === 1) {
                console.log('   ✅ Reward history test passed');
                passed++;
            } else {
                console.log('   ❌ Reward history test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Reward history test failed:', error.message);
        }

        // Test 5: Platform Statistics
        total++;
        try {
            const result = await rewardContract.getPlatformStats();

            if (result.success && result.data.totalRewards > 0) {
                console.log('   ✅ Platform statistics test passed');
                passed++;
            } else {
                console.log('   ❌ Platform statistics test failed:', result.error);
            }
        } catch (error) {
            console.log('   ❌ Platform statistics test failed:', error.message);
        }

        return { passed, total };
    }

    async testIntegration() {
        const poolContract = new PoolContract(this.networkUrl, this.networkPassphrase);
        const rewardContract = new RewardContract(this.networkUrl, this.networkPassphrase);
        let passed = 0;
        let total = 0;

        // Test 1: End-to-End Flow
        total++;
        try {
            // Create pool
            const poolResult = await poolContract.createPool(
                'integration-pool',
                this.testWallets.creator,
                500,
                { name: 'Integration Test Pool' }
            );

            // Fund pool
            const fundResult = await poolContract.deposit(
                'integration-pool',
                100,
                this.testWallets.contributor,
                'integration_funding'
            );

            // Distribute reward
            const rewardResult = await rewardContract.distributeReward(
                this.testWallets.student2,
                0.5,
                'integration-quiz',
                80,
                'integration-pool'
            );

            if (poolResult.success && fundResult.success && rewardResult.success) {
                console.log('   ✅ End-to-end integration test passed');
                passed++;
            } else {
                console.log('   ❌ End-to-end integration test failed');
            }
        } catch (error) {
            console.log('   ❌ End-to-end integration test failed:', error.message);
        }

        // Test 2: Event Emission
        total++;
        try {
            let eventReceived = false;

            // Mock event listener
            const originalLog = console.log;
            console.log = (...args) => {
                if (args[0] && args[0].includes('[PoolDeposit]')) {
                    eventReceived = true;
                }
                originalLog.apply(console, args);
            };

            await poolContract.deposit(
                'integration-pool',
                25,
                this.testWallets.contributor,
                'event_test'
            );

            // Restore console.log
            console.log = originalLog;

            if (eventReceived) {
                console.log('   ✅ Event emission test passed');
                passed++;
            } else {
                console.log('   ❌ Event emission test failed');
            }
        } catch (error) {
            console.log('   ❌ Event emission test failed:', error.message);
        }

        return { passed, total };
    }

    async performanceTest() {
        console.log('\n⚡ Running Performance Tests...');

        const poolContract = new PoolContract(this.networkUrl, this.networkPassphrase);
        const rewardContract = new RewardContract(this.networkUrl, this.networkPassphrase);

        // Test multiple operations
        const startTime = Date.now();
        const operations = [];

        for (let i = 0; i < 10; i++) {
            operations.push(
                poolContract.createPool(
                    `perf-pool-${i}`,
                    this.testWallets.creator,
                    1000,
                    { name: `Performance Pool ${i}` }
                )
            );
        }

        await Promise.all(operations);
        const endTime = Date.now();

        console.log(`   ⏱️  Created 10 pools in ${endTime - startTime}ms`);
        console.log(`   📊 Average: ${(endTime - startTime) / 10}ms per operation`);
    }
}

// Run tests if called directly
if (require.main === module) {
    const tester = new ContractTester();

    tester.runAllTests()
        .then(() => tester.performanceTest())
        .then(() => {
            console.log('\n🏁 Test suite completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Test suite failed:', error);
            process.exit(1);
        });
}

module.exports = ContractTester;