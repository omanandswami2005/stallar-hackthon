/**
 * Setup Admin Account for Smart Contracts
 * This script helps you set up or use an existing admin account
 */

import { Keypair } from '@stellar/stellar-sdk'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

console.log('🔐 Admin Account Setup\n')

// Check if admin secret key is already in .env
const backendEnvPath = path.join(__dirname, '../backend/.env')
const envContent = fs.readFileSync(backendEnvPath, 'utf8')

const adminSecretMatch = envContent.match(/ADMIN_SECRET_KEY=(.+)/)
const adminPublicMatch = envContent.match(/ADMIN_PUBLIC_KEY=(.+)/)

if (adminSecretMatch && adminSecretMatch[1] && adminSecretMatch[1] !== 'your_admin_secret_key_here') {
    console.log('✅ Admin account already configured!')
    console.log('📋 Public Key:', adminPublicMatch[1])
    console.log('🔑 Secret Key: Set in .env (hidden for security)')
    console.log('\n🎯 You can proceed with contract initialization')
    console.log('\nRun: cd smart-contracts && node initialize-contracts-sdk.js')
    process.exit(0)
}

console.log('⚠️  Admin secret key not set in backend/.env')
console.log('\n📌 You have two options:\n')

console.log('Option 1: Use your Freighter wallet account (Recommended)')
console.log('  1. Open Freighter extension')
console.log('  2. Go to Settings → Security & Privacy')
console.log('  3. Click "Show Secret Key" and copy it')
console.log('  4. Update backend/.env:')
console.log('     ADMIN_SECRET_KEY=S...')
console.log('     ADMIN_PUBLIC_KEY=G...')
console.log('')

console.log('Option 2: Generate a new test account (For testing only)')
console.log('  Run: node generate-test-admin.js')
console.log('')

console.log('⚠️  WARNING: Never share your secret key or commit it to git!')
console.log('💡 For hackathon: Using your Freighter account is easiest')
