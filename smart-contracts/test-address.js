// Quick test to see how to convert contract IDs

import { Address, StrKey } from '@stellar/stellar-sdk'

const contractId = 'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYQS'
const accountId = 'GDRN3FJEQJSM7QAPXS7TC33ANPFXNJHYT5BNAB66RS6K7SRFUXRQV5LV'

console.log('Testing Address formats:\n')

// Test account
try {
    const addr = new Address(accountId)
    console.log('✅ Account Address works:', addr.toString())
} catch (e) {
    console.log('❌ Account failed:', e.message)
}

// Test contract with Address.contract()
try {
    // Contract IDs need to be decoded first
    const contractBuffer = StrKey.decodeContract(contractId)
    const addr = Address.contract(contractBuffer)
    console.log('✅ Contract with Address.contract() works:', addr.toString())
    console.log('   toScVal():', JSON.stringify(addr.toScVal(), null, 2))
} catch (e) {
    console.log('❌ Contract with Address.contract() failed:', e.message)
    console.error(e)
}
