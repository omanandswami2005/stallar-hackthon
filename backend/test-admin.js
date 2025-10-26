import { getUserByEmail } from './config/database.js'
import bcrypt from 'bcryptjs'

const testAdmin = async () => {
    try {
        console.log('🧪 Testing admin user...')

        const admin = await getUserByEmail('admin@stellarscholar.com')

        if (admin) {
            console.log('✅ Admin user found:', {
                id: admin.id,
                email: admin.email,
                role: admin.role,
                verified: admin.verified
            })

            // Test password
            const isValidPassword = await bcrypt.compare('admin123', admin.password_hash)
            console.log('🔐 Password test:', isValidPassword ? '✅ Valid' : '❌ Invalid')

        } else {
            console.log('❌ Admin user not found')
        }

    } catch (error) {
        console.error('❌ Test error:', error)
    } finally {
        process.exit(0)
    }
}

testAdmin()