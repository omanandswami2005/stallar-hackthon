import { StrKey } from '@stellar/stellar-sdk'

const contractIds = [
    'CD46MYYXHQNLGGAGJBMQWMIZOGZ6VXOFLGMCJID343MRWNW3TGJWJ5IC',
    'CA3V4PKWWORJTAPCSB7RFG6EI6NB6SFLPUHBTOMZA25BRCSJ3M3WQ5C3',
    'CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYQS'
]

console.log('Validating Contract IDs:\n')

contractIds.forEach((id, index) => {
    console.log(`${index + 1}. ${id}`)
    console.log(`   Length: ${id.length}`)
    console.log(`   Starts with C: ${id.startsWith('C')}`)

    try {
        const isValid = StrKey.isValidContract(id)
        console.log(`   ✅ isValidContract: ${isValid}`)

        if (isValid) {
            const decoded = StrKey.decodeContract(id)
            console.log(`   ✅ Can decode (${decoded.length} bytes)`)
        }
    } catch (e) {
        console.log(`   ❌ Validation error: ${e.message}`)
    }
    console.log('')
})
