/**
 * Generate Test Admin Account
 * Creates a new funded test account for hackathon purposes
 */

import { Keypair } from '@stellar/stellar-sdk'
import fetch from 'node-fetch'

console.log('🎯 Generating Test Admin Account for Hackathon\n')

// Generate new keypair
const keypair = Keypair.random()
const publicKey = keypair.publicKey()
const secretKey = keypair.secret()

console.log('✅ New account generated:')
console.log('📋 Public Key:', publicKey)
console.log('🔑 Secret Key:', secretKey)
console.log('')

// Fund account on testnet
console.log('💰 Funding account on Stellar Testnet...')

try {
    const response = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`)

    if (response.ok) {
        console.log('✅ Account funded successfully!')
        console.log('💵 Balance: 10,000 XLM (testnet)')
        console.log('')

        console.log('📝 Update your backend/.env file:')
        console.log('─'.repeat(60))
        console.log(`ADMIN_SECRET_KEY=${secretKey}`)
        console.log(`ADMIN_PUBLIC_KEY=${publicKey}`)
        console.log('─'.repeat(60))
        console.log('')

        console.log('⚠️  IMPORTANT:')
        console.log('  1. Copy the keys above to backend/.env')
        console.log('  2. NEVER commit these keys to git')
        console.log('  3. For production, use a hardware wallet')
        console.log('')

        console.log('🚀 Next step:')
        console.log('  cd smart-contracts && node initialize-contracts-sdk.js')

    } else {
        const error = await response.text()
        console.error('❌ Failed to fund account:', error)
        console.log('\n💡 You can manually fund this account at:')
        console.log(`   https://laboratory.stellar.org/#account-creator?network=test`)
    }
} catch (error) {
    console.error('❌ Error funding account:', error.message)
    console.log('\n💡 You can manually fund this account at:')
    console.log(`   https://laboratory.stellar.org/#account-creator?network=test`)
}
