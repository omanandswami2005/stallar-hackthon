import { Address, Contract, StrKey } from '@stellar/stellar-sdk'

const contractId = 'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYQS'
const accountId = 'GDRN3FJEQJSM7QAPXS7TC33ANPFXNJHYT5BNAB66RS6K7SRFUXRQV5LV'

console.log('Testing Address Conversion Methods:\n')

// Test 1: Direct Address.contract() with string
console.log('1. Try Address.contract(contractId) directly:')
try {
    const addr = Address.contract(contractId)
    console.log('   ✅ Created Address')
    const scVal = addr.toScVal()
    console.log('   ✅ Converted to ScVal')
} catch (e) {
    console.log('   ❌ Error:', e.message)
}

// Test 2: Try using Contract class directly
console.log('\n2. Try using Contract class:')
try {
    const contract = new Contract(contractId)
    console.log('   ✅ Created Contract instance')
    console.log('   Contract ID:', contract.contractId())
} catch (e) {
    console.log('   ❌ Error:', e.message)
}

// Test 3: Account address (should work)
console.log('\n3. Account address (for comparison):')
try {
    const addr = new Address(accountId)
    console.log('   ✅ Created Address')
    const scVal = addr.toScVal()
    console.log('   ✅ Converted to ScVal')
} catch (e) {
    console.log('   ❌ Error:', e.message)
}

// Test 4: Check if contract ID is valid format
console.log('\n4. Validate contract ID format:')
console.log('   Starts with C:', contractId.startsWith('C'))
console.log('   Length:', contractId.length, '(should be 56)')
console.log('   isValidContract:', StrKey.isValidContract(contractId))

// Test 5: Try to manually create contract address from the Contract instance
console.log('\n5. Get address from Contract instance:')
try {
    const contract = new Contract(contractId)
    const contractAddress = contract.address()
    console.log('   ✅ Got contract address')
    console.log('   Type:', contractAddress.constructor.name)
    const scVal = contractAddress.toScVal()
    console.log('   ✅ Converted to ScVal')
} catch (e) {
    console.log('   ❌ Error:', e.message)
}
