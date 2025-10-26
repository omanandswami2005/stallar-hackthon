import fetch from 'node-fetch'

const testLogin = async () => {
    try {
        console.log('🧪 Testing admin login...')

        const loginData = {
            email: 'admin@stellarscholar.com',
            password: 'admin123'
        }

        const response = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        })

        const result = await response.json()

        if (response.ok) {
            console.log('✅ Admin login successful:', result)
        } else {
            console.log('❌ Admin login failed:', result)
        }

    } catch (error) {
        console.error('❌ Test error:', error)
    }
}

testLogin()