import fetch from 'node-fetch'

const testRegistration = async () => {
    try {
        console.log('🧪 Testing user registration...')

        const userData = {
            first_name: 'Test',
            last_name: 'User',
            email: 'test@university.edu',
            password: 'password123',
            role: 'student',
            institution: 'Test University',
            major: 'Computer Science',
            graduation_year: 2025
        }

        const response = await fetch('http://localhost:3001/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        })

        const result = await response.json()

        if (response.ok) {
            console.log('✅ Registration successful:', result)
        } else {
            console.log('❌ Registration failed:', result)
        }

    } catch (error) {
        console.error('❌ Test error:', error)
    }
}

testRegistration()