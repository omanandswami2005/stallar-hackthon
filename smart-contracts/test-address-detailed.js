import { Address, StrKey } from '@stellar/stellar-sdk'

const accountAddress = 'GDRN3FJEQJSM7QAPXS7TC33ANPFXNJHYT5BNAB66RS6K7SRFUXRQV5LV'
const contractAddress = 'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYQS'

console.log('Testing Address API methods:\n')

// Test 1: Account address with new Address()
console.log('1. Account Address (G...):')
try {
    const addr = new Address(accountAddress)
    console.log('   ✅ new Address() works')
    console.log('   Type:', addr.constructor.name)
    const scVal = addr.toScVal()
    console.log('   ✅ toScVal() works')
    console.log('   ScVal type:', scVal.address()?.constructor?.name)
} catch (e) {
    console.log('   ❌ Error:', e.message)
}

// Test 2: Contract address with new Address()
console.log('\n2. Contract Address (C...) with new Address():')
try {
    const addr = new Address(contractAddress)
    console.log('   ✅ new Address() works')
    console.log('   Type:', addr.constructor.name)
    const scVal = addr.toScVal()
    console.log('   ✅ toScVal() works')
} catch (e) {
    console.log('   ❌ Error:', e.message)
}

// Test 3: Check what Address has as static methods
console.log('\n3. Address static methods:')
console.log('   Available methods:', Object.getOwnPropertyNames(Address).filter(m => typeof Address[m] === 'function'))

// Test 4: Try Address.fromScAddress if it exists
console.log('\n4. Try Address.fromScAddress:')
try {
    if (typeof Address.fromScAddress === 'function') {
        const addr = Address.fromScAddress(contractAddress)
        console.log('   ✅ fromScAddress works')
        const scVal = addr.toScVal()
        console.log('   ✅ toScVal() works')
    } else {
        console.log('   ⚠️  fromScAddress not available')
    }
} catch (e) {
    console.log('   ❌ Error:', e.message)
}

// Test 5: Check StrKey methods
console.log('\n5. StrKey methods for contracts:')
console.log('   Available:', Object.getOwnPropertyNames(StrKey).filter(m => m.toLowerCase().includes('contract')))

// Test 6: Try decoding and creating contract address manually
console.log('\n6. Manual contract address creation:')
try {
    // Decode the contract address
    const decoded = StrKey.decodeContract(contractAddress)
    console.log('   ✅ StrKey.decodeContract works')
    console.log('   Buffer length:', decoded.length)
    console.log('   Buffer (hex):', decoded.toString('hex'))

    // Try Address.contract()
    if (typeof Address.contract === 'function') {
        const addr = Address.contract(decoded)
        console.log('   ✅ Address.contract() works')
        const scVal = addr.toScVal()
        console.log('   ✅ toScVal() works')
        console.log('   Result type:', scVal.address()?.constructor?.name)
    }
} catch (e) {
    console.log('   ❌ Error:', e.message)
    console.log('   Stack:', e.stack)
}
