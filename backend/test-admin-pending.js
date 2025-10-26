import fetch from 'node-fetch';

const API_BASE = 'http://localhost:3001/api';

async function testAdminPendingUsers() {
    try {
        console.log('🔐 Testing Admin Pending Users Endpoint');

        // Step 1: Login as admin
        console.log('\n1. Logging in as admin...');
        const loginResponse = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'admin@stellarscholar.com',
                password: 'admin123'
            })
        });

        const loginResult = await loginResponse.json();

        if (!loginResponse.ok) {
            console.log('❌ Admin login failed:', loginResult);
            return;
        }

        console.log('✅ Admin login successful');
        const token = loginResult.data.token;

        // Step 2: Test pending users endpoint
        console.log('\n2. Fetching pending users...');
        const pendingResponse = await fetch(`${API_BASE}/admin/pending-verification`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const pendingResult = await pendingResponse.json();

        console.log('📊 Response Status:', pendingResponse.status);
        console.log('📊 Response Headers:', Object.fromEntries(pendingResponse.headers.entries()));
        console.log('📊 Response Body:', JSON.stringify(pendingResult, null, 2));

        if (pendingResponse.ok) {
            console.log(`✅ Found ${pendingResult.users?.length || 0} pending users`);
            if (pendingResult.users && pendingResult.users.length > 0) {
                console.log('\n📋 Pending Users:');
                pendingResult.users.forEach((user, index) => {
                    console.log(`${index + 1}. ${user.email} (${user.role}) - ID: ${user.id}`);
                });
            }
        } else {
            console.log('❌ Failed to fetch pending users:', pendingResult);
        }

        // Step 3: Test with frontend service format
        console.log('\n3. Testing frontend service format...');
        const frontendResult = {
            data: pendingResult.users,
            error: pendingResponse.ok ? null : pendingResult
        };
        console.log('🔧 Frontend Service Result:', JSON.stringify(frontendResult, null, 2));

    } catch (error) {
        console.error('❌ Test error:', error);
    }
}

testAdminPendingUsers();