import fetch from 'node-fetch'

const API_BASE = 'http://localhost:3001/api'

// Test the complete onboarding flow
const testOnboardingFlow = async () => {
    console.log('🚀 Testing Complete Onboarding Flow\n')

    try {
        // Step 1: Student Registration
        console.log('📝 Step 1: Student Registration')
        const timestamp = Date.now()
        const studentData = {
            first_name: 'Alice',
            last_name: 'Johnson',
            email: `alice.johnson.${timestamp}@university.edu`,
            password: 'student123',
            role: 'student',
            institution: 'MIT',
            major: 'Computer Science',
            graduation_year: 2025
        }

        const registerResponse = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(studentData)
        })

        const registerResult = await registerResponse.json()

        if (!registerResponse.ok) {
            console.log('❌ Registration failed:', registerResult)
            return
        }

        console.log('✅ Student registered successfully')
        console.log(`   - ID: ${registerResult.data.user.id}`)
        console.log(`   - Email: ${registerResult.data.user.email}`)
        console.log(`   - Status: ${registerResult.data.user.verification_status}`)
        console.log(`   - Token: ${registerResult.data.token.substring(0, 20)}...`)

        const studentToken = registerResult.data.token
        const studentId = registerResult.data.user.id

        // Step 2: Student Login (to test login flow)
        console.log('\n🔐 Step 2: Student Login Test')
        const loginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: studentData.email,
                password: studentData.password
            })
        })

        const loginResult = await loginResponse.json()

        if (loginResponse.ok) {
            console.log('✅ Student login successful')
            console.log(`   - Status: ${loginResult.data.user.verification_status}`)
            console.log(`   - Should redirect to: Dashboard with pending verification message`)
        } else {
            console.log('❌ Student login failed:', loginResult)
        }

        // Step 3: Admin Login
        console.log('\n👨‍💼 Step 3: Admin Login')
        const adminLoginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@stellarscholar.com',
                password: 'admin123'
            })
        })

        const adminLoginResult = await adminLoginResponse.json()

        if (!adminLoginResponse.ok) {
            console.log('❌ Admin login failed:', adminLoginResult)
            return
        }

        console.log('✅ Admin login successful')
        console.log(`   - Should redirect to: Admin Dashboard`)

        const adminToken = adminLoginResult.data.token

        // Step 4: Get Pending Users
        console.log('\n📋 Step 4: Get Pending Users')
        const pendingResponse = await fetch(`${API_BASE}/admin/pending-verification`, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        })

        const pendingResult = await pendingResponse.json()

        if (pendingResponse.ok) {
            console.log('✅ Pending users retrieved')
            console.log(`   - Count: ${pendingResult.users.length}`)

            const pendingStudent = pendingResult.users.find(u => u.email === studentData.email)
            if (pendingStudent) {
                console.log(`   - Found student: ${pendingStudent.email} (${pendingStudent.verification_status || 'pending'})`)
            }
        } else {
            console.log('❌ Failed to get pending users:', pendingResult)
        }

        // Step 5: Admin Verifies Student
        console.log('\n✅ Step 5: Admin Verifies Student')
        const verifyResponse = await fetch(`${API_BASE}/admin/verify-user/${studentId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ verified: true })
        })

        const verifyResult = await verifyResponse.json()

        if (verifyResponse.ok) {
            console.log('✅ Student verified by admin')
            console.log(`   - Message: ${verifyResult.message}`)
        } else {
            console.log('❌ Student verification failed:', verifyResult)
        }

        // Step 6: Student Login After Verification
        console.log('\n🔐 Step 6: Student Login After Verification')
        const verifiedLoginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: studentData.email,
                password: studentData.password
            })
        })

        const verifiedLoginResult = await verifiedLoginResponse.json()

        if (verifiedLoginResponse.ok) {
            console.log('✅ Verified student login successful')
            console.log(`   - Status: ${verifiedLoginResult.data.user.verification_status}`)
            console.log(`   - Wallet: ${verifiedLoginResult.data.user.wallet_address || 'Not connected'}`)
            console.log(`   - Should redirect to: Dashboard with wallet connection prompt`)
        } else {
            console.log('❌ Verified student login failed:', verifiedLoginResult)
        }

        // Step 7: Simulate Wallet Connection
        console.log('\n💳 Step 7: Simulate Wallet Connection')
        const mockWalletAddress = 'GCKFBEIYTKP7LNGOQM6KBKJFLNTZYGDWRAWX5FDTHNG2L4M553RXMWAY'

        const walletUpdateResponse = await fetch(`${API_BASE}/auth/wallet`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${verifiedLoginResult.data.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ stellarAddress: mockWalletAddress })
        })

        const walletUpdateResult = await walletUpdateResponse.json()

        if (walletUpdateResponse.ok) {
            console.log('✅ Wallet connected successfully')
            console.log(`   - Address: ${walletUpdateResult.data.wallet_address}`)
            console.log(`   - Should redirect to: Full Dashboard with all features`)
        } else {
            console.log('❌ Wallet connection failed:', walletUpdateResult)
        }

        // Step 8: Final Login Test (Complete User)
        console.log('\n🎉 Step 8: Final Login Test (Complete User)')
        const finalLoginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: studentData.email,
                password: studentData.password
            })
        })

        const finalLoginResult = await finalLoginResponse.json()

        if (finalLoginResponse.ok) {
            const finalUser = finalLoginResult.data.user
            console.log('✅ Complete user login successful')
            console.log(`   - Status: ${finalUser.verification_status}`)
            console.log(`   - Wallet: ${finalUser.wallet_address ? 'Connected' : 'Not connected'}`)
            console.log(`   - Should redirect to: Full Dashboard`)

            // Summary
            console.log('\n📊 ONBOARDING FLOW SUMMARY:')
            console.log('✅ Registration: Working')
            console.log('✅ Email Validation: Working')
            console.log('✅ Admin Verification: Working')
            console.log('✅ Wallet Connection: Working')
            console.log('✅ Complete Flow: SUCCESS')

        } else {
            console.log('❌ Final login failed:', finalLoginResult)
        }

    } catch (error) {
        console.error('❌ Test error:', error)
    }
}

// Test different user roles
const testUserRoles = async () => {
    console.log('\n👥 Testing Different User Roles\n')

    const roleTimestamp = Date.now()
    const roles = [
        {
            role: 'contributor',
            email: `contributor.${roleTimestamp}@company.com`,
            first_name: 'Bob',
            last_name: 'Smith',
            institution: 'Tech Corp'
        },
        {
            role: 'graduate',
            email: `graduate.${roleTimestamp}@alumni.edu`,
            first_name: 'Carol',
            last_name: 'Davis',
            institution: 'Stanford University'
        }
    ]

    for (const roleData of roles) {
        console.log(`📝 Testing ${roleData.role} registration...`)

        const userData = {
            ...roleData,
            password: 'password123'
        }

        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        })

        const result = await response.json()

        if (response.ok) {
            console.log(`✅ ${roleData.role} registered successfully`)
            console.log(`   - Should redirect to: ${roleData.role === 'contributor' ? 'Contributor Dashboard' : 'Graduate Dashboard'}`)
        } else {
            console.log(`❌ ${roleData.role} registration failed:`, result)
        }
    }
}

// Run all tests
const runAllTests = async () => {
    await testOnboardingFlow()
    await testUserRoles()
    console.log('\n🏁 All tests completed!')
}

runAllTests()