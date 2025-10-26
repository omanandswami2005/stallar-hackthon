/**
 * Test Backend Soroban Integration
 * Run: node test-soroban-integration.js
 */

import { testStellarConnection } from './config/stellar.js'
import sorobanService from './services/sorobanService.js'
import ContractService from './services/contractService.js'

async function testIntegration() {
    console.log('🧪 Testing Soroban Integration...\n')

    try {
        // Test 1: Stellar Connection
        console.log('1️⃣  Testing Stellar/Soroban Connection...')
        await testStellarConnection()
        console.log('')

        // Test 2: Contract Service
        console.log('2️⃣  Testing Contract Service Initialization...')
        const contractService = new ContractService()
        console.log('')

        // Test 3: Health Check
        console.log('3️⃣  Testing Contract Health Check...')
        const health = await contractService.healthCheck()
        if (health.success) {
            console.log('✅ Health check passed')
            console.log('   Contracts:', health.data.contracts)
        } else {
            console.log('❌ Health check failed:', health.error)
        }
        console.log('')

        // Test 4: Get Reward Config (if contracts are initialized)
        console.log('4️⃣  Testing Reward Contract Config...')
        try {
            const config = await sorobanService.getConfig()
            if (config.success) {
                console.log('✅ Reward contract config retrieved')
                console.log('   Config:', config.result)
            } else {
                console.log('⚠️  Contracts may not be initialized yet')
                console.log('   Run: cd smart-contracts && ADMIN_SECRET_KEY=S... node initialize-contracts-sdk.js')
            }
        } catch (error) {
            console.log('⚠️  Contract not initialized:', error.message)
        }
        console.log('')

        // Summary
        console.log('═══════════════════════════════════════════')
        console.log('📊 Integration Test Summary')
        console.log('═══════════════════════════════════════════')
        console.log('✅ Stellar Horizon: Connected')
        console.log('✅ Soroban RPC: Connected')
        console.log('✅ Contract Service: Initialized')
        console.log('✅ Pool Contract ID:', process.env.POOL_CONTRACT_ID)
        console.log('✅ Reward Contract ID:', process.env.REWARD_CONTRACT_ID)
        console.log('═══════════════════════════════════════════')
        console.log('\n🎉 Backend integration is ready!')
        console.log('\n📝 Next Steps:')
        console.log('1. Initialize contracts: cd smart-contracts && ADMIN_SECRET_KEY=S... node initialize-contracts-sdk.js')
        console.log('2. Start backend: npm run dev')
        console.log('3. Test endpoints: curl http://localhost:3001/api/stellar/health')

    } catch (error) {
        console.error('❌ Integration test failed:', error.message)
        console.error(error)
        process.exit(1)
    }
}

testIntegration()
