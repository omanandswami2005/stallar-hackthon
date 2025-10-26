import fetch from 'node-fetch'

const testAdminVerify = async () => {
    try {
        console.log('🧪 Testing admin verification flow...')

        // 1. Login as admin
        console.log('1. Logging in as admin...')
        const loginResponse = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@stellarscholar.com',
                password: 'admin123'
            })
        })

        const loginResult = await loginResponse.json()
        if (!loginResponse.ok) {
            console.log('❌ Admin login failed:', loginResult)
            return
        }

        const adminToken = loginResult.data.token
        console.log('✅ Admin logged in successfully')

        // 2. Get pending users
        console.log('2. Getting pending users...')
        const pendingResponse = await fetch('http://localhost:3001/api/admin/pending-verification', {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        })

        const pendingResult = await pendingResponse.json()
        if (!pendingResponse.ok) {
            console.log('❌ Failed to get pending users:', pendingResult)
            return
        }

        console.log('✅ Pending users:', pendingResult.users.length)

        if (pendingResult.users.length > 0) {
            const testUser = pendingResult.users[0]
            console.log('3. Verifying user:', testUser.email)

            // 3. Verify the user
            const verifyResponse = await fetch(`http://localhost:3001/api/admin/verify-user/${testUser.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${adminToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ verified: true })
            })

            const verifyResult = await verifyResponse.json()
            if (verifyResponse.ok) {
                console.log('✅ User verified successfully:', verifyResult.message)
            } else {
                console.log('❌ User verification failed:', verifyResult)
            }
        } else {
            console.log('ℹ️ No pending users to verify')
        }

    } catch (error) {
        console.error('❌ Test error:', error)
    }
}

testAdminVerify()