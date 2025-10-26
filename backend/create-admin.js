import { createUser, getUserByEmail } from './config/database.js'
import bcrypt from 'bcryptjs'
import sql from './config/database.js'

const createAdmin = async () => {
    try {
        console.log('🧪 Creating admin user...')

        // Delete existing admin if exists
        await sql`DELETE FROM users WHERE email = 'admin@stellarscholar.com'`

        // Hash the password
        const hashedPassword = await bcrypt.hash('admin123', 12)
        console.log('🔐 Password hash created')

        // Create admin user
        const adminData = {
            email: 'admin@stellarscholar.com',
            password_hash: hashedPassword,
            first_name: 'Admin',
            last_name: 'User',
            role: 'admin',
            verified: true
        }

        const admin = await createUser(adminData)
        console.log('✅ Admin user created:', {
            id: admin.id,
            email: admin.email,
            role: admin.role,
            verified: admin.verified
        })

        // Test the password
        const isValidPassword = await bcrypt.compare('admin123', admin.password_hash)
        console.log('🔐 Password test:', isValidPassword ? '✅ Valid' : '❌ Invalid')

    } catch (error) {
        console.error('❌ Error:', error)
    } finally {
        process.exit(0)
    }
}

createAdmin()