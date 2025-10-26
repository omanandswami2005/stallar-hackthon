/**
 * Initialize Smart Contracts - Direct approach without Address conversion
 * Based on Stellar docs: just use the contract ID string directly
 */

import {
    Keypair,
    Contract,
    SorobanRpc,
    TransactionBuilder,
    Networks,
    BASE_FEE,
    nativeToScVal
} from '@stellar/stellar-sdk'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Load environment from backend/.env
dotenv.config({ path: path.join(__dirname, '../backend/.env') })

// Configuration
const RPC_URL = process.env.STELLAR_RPC_URL || 'https://soroban-testnet.stellar.org'
const NETWORK_PASSPHRASE = Networks.TESTNET

const POOL_CONTRACT_ID = process.env.POOL_CONTRACT_ID
const REWARD_CONTRACT_ID = process.env.REWARD_CONTRACT_ID
const USDC_CONTRACT_ID = process.env.USDC_CONTRACT_ID
const ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY
const ADMIN_PUBLIC_KEY = process.env.ADMIN_PUBLIC_KEY

const DEFAULT_REWARD_AMOUNT = 5000000 // 0.5 USDC (7 decimals)
const MINIMUM_SCORE = 70

// Helper: Sleep
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Initialize a contract - try using nativeToScVal with 'address' type for all addresses
 */
async function initializeContract(contractId, method, params, sourceKeypair) {
    console.log(`\n📝 Initializing contract: ${contractId.slice(0, 8)}...`)
    console.log(`   Method: ${method}`)
    console.log(`   Parameters:`, params.map(p => p.toString().slice(0, 50)))

    try {
        const provider = new SorobanRpc.Server(RPC_URL, { allowHttp: false })

        // Load source account
        const sourceAccount = await provider.getAccount(sourceKeypair.publicKey())
        console.log('✅ Source account loaded')

        // Create contract instance
        const contract = new Contract(contractId)

        // Build transaction
        const buildTx = new TransactionBuilder(sourceAccount, {
            fee: BASE_FEE,
            networkPassphrase: NETWORK_PASSPHRASE,
        })
            .addOperation(contract.call(method, ...params))
            .setTimeout(30)
            .build()

        console.log('✅ Transaction built')

        // Prepare transaction (simulate and assemble)
        console.log('⚙️  Preparing transaction...')
        let preparedTx = await provider.prepareTransaction(buildTx)
        console.log('✅ Transaction prepared')

        // Sign transaction
        console.log('✍️  Signing transaction...')
        preparedTx.sign(sourceKeypair)
        console.log('✅ Transaction signed')

        // Submit transaction
        console.log('📤 Sending transaction...')
        const response = await provider.sendTransaction(preparedTx)

        if (response.errorResult) {
            throw new Error('Unable to submit transaction')
        }

        console.log(`✅ Transaction submitted: ${response.hash}`)
        console.log('⏳ Waiting for confirmation...')

        // Poll for result
        let txResponse = await provider.getTransaction(response.hash)

        while (txResponse.status === 'NOT_FOUND') {
            await sleep(1000)
            txResponse = await provider.getTransaction(response.hash)
        }

        if (txResponse.status === 'SUCCESS') {
            console.log(`✅ Contract initialized successfully!`)
            console.log(`   Ledger: ${txResponse.ledger}`)
            return {
                success: true,
                hash: response.hash,
                ledger: txResponse.ledger
            }
        } else {
            throw new Error(`Transaction failed with status: ${txResponse.status}`)
        }

    } catch (error) {
        console.error('\n❌ Initialization failed:', error.message)
        if (error.response?.data) {
            console.error('   Error details:', JSON.stringify(error.response.data, null, 2))
        }
        throw error
    }
}

async function main() {
    console.log('🚀 Initializing Stellar Smart Contracts\n')
    console.log('='.repeat(60))
    console.log('Environment Configuration:')
    console.log('  RPC URL:', RPC_URL)
    console.log('  Network:', NETWORK_PASSPHRASE)
    console.log('  Admin:', ADMIN_PUBLIC_KEY)
    console.log('  Pool Contract:', POOL_CONTRACT_ID)
    console.log('  Reward Contract:', REWARD_CONTRACT_ID)
    console.log('  USDC Contract:', USDC_CONTRACT_ID)
    console.log('='.repeat(60))

    // Validate environment
    if (!ADMIN_SECRET_KEY || ADMIN_SECRET_KEY === 'your_admin_secret_key_here') {
        throw new Error('ADMIN_SECRET_KEY not set in backend/.env')
    }

    // Create keypair
    const adminKeypair = Keypair.fromSecret(ADMIN_SECRET_KEY)

    // Initialize Pool Contract
    // Try using nativeToScVal with 'address' type for ALL addresses
    console.log('\n' + '='.repeat(60))
    console.log('1️⃣  POOL CONTRACT INITIALIZATION')
    console.log('='.repeat(60))

    await initializeContract(
        POOL_CONTRACT_ID,
        'initialize',
        [
            nativeToScVal(ADMIN_PUBLIC_KEY, { type: 'address' }),
            nativeToScVal(USDC_CONTRACT_ID, { type: 'address' })
        ],
        adminKeypair
    )

    // Small delay between transactions
    await sleep(3000)

    // Initialize Reward Contract
    console.log('\n' + '='.repeat(60))
    console.log('2️⃣  REWARD CONTRACT INITIALIZATION')
    console.log('='.repeat(60))

    await initializeContract(
        REWARD_CONTRACT_ID,
        'initialize',
        [
            nativeToScVal(ADMIN_PUBLIC_KEY, { type: 'address' }),
            nativeToScVal(USDC_CONTRACT_ID, { type: 'address' }),
            nativeToScVal(POOL_CONTRACT_ID, { type: 'address' }),
            nativeToScVal(DEFAULT_REWARD_AMOUNT, { type: 'i128' }),
            nativeToScVal(MINIMUM_SCORE, { type: 'u32' })
        ],
        adminKeypair
    )

    console.log('\n' + '='.repeat(60))
    console.log('🎉 ALL CONTRACTS INITIALIZED SUCCESSFULLY!')
    console.log('='.repeat(60))
    console.log('\n✨ Your contracts are now ready to use!')
    console.log('\n📋 Next Steps:')
    console.log('  1. Run tests: node test-contracts-full.js')
    console.log('  2. Start backend: cd ../backend && npm run dev')
    console.log('  3. Start frontend: cd ../frontend && npm run dev')
    console.log('')
}

main().catch(error => {
    console.error('\n❌ Fatal Error:', error.message)
    if (error.response?.data) {
        console.error('Error details:', JSON.stringify(error.response.data, null, 2))
    }
    process.exit(1)
})
