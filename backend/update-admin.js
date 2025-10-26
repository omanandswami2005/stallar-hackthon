import { updateUser, getUserByEmail } from './config/database.js'
import bcrypt from 'bcryptjs'

const updateAdmin = async () => {
    try {
        console.log('🧪 Updating admin password...')

        // Get existing admin
        const admin = await getUserByEmail('admin@stellarscholar.com')
        if (!admin) {
            console.log('❌ Admin user not found')
            return
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash('admin123', 12)
        console.log('🔐 New password hash created')

        // Update admin password
        const updatedAdmin = await updateUser(admin.id, {
            password_hash: hashedPassword
        })

        console.log('✅ Admin password updated')

        // Test the password
        const isValidPassword = await bcrypt.compare('admin123', updatedAdmin.password_hash)
        console.log('🔐 Password test:', isValidPassword ? '✅ Valid' : '❌ Invalid')

    } catch (error) {
        console.error('❌ Error:', error)
    } finally {
        process.exit(0)
    }
}

updateAdmin()