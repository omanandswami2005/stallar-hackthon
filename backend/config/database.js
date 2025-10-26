import postgres from 'postgres'
import dotenv from 'dotenv'

dotenv.config()

const connectionString = process.env.POSTGRES_URL

if (!connectionString) {
    throw new Error('Missing POSTGRES_URL environment variable')
}

// Create the database client with the connection string
// (lazy connection pooling; SSL required for Supabase)
const sql = postgres(connectionString, {
    ssl: 'require',
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
})

// Database connection test
export const testConnection = async () => {
    try {
        // Simple test query to verify connection
        await sql`SELECT 1`
        console.log('✅ Database connection successful')
        return true
    } catch (error) {
        console.error('Database connection error:', error)
        return false
    }
}

// CRUD Operations for Users
// CREATE: Insert a new user
export const createUser = async (userData) => {
    try {
        // Handle undefined values by converting them to null
        const cleanData = {
            email: userData.email || null,
            password_hash: userData.password_hash || null,
            first_name: userData.first_name || null,
            last_name: userData.last_name || null,
            institution: userData.institution || null,
            major: userData.major || null,
            graduation_year: userData.graduation_year || null,
            role: userData.role || 'student',
            stellar_address: userData.stellar_address || null,
            verified: userData.verified || false
        }

        const users = await sql`
            INSERT INTO users (
                email, password_hash, first_name, last_name, 
                institution, major, graduation_year, role, 
                stellar_address, verified
            ) VALUES (
                ${cleanData.email}, ${cleanData.password_hash}, ${cleanData.first_name}, ${cleanData.last_name},
                ${cleanData.institution}, ${cleanData.major}, ${cleanData.graduation_year}, ${cleanData.role},
                ${cleanData.stellar_address}, ${cleanData.verified}
            )
            RETURNING *
        `
        return users[0] // Returns the inserted row
    } catch (err) {
        console.error('Error creating user:', err)
        throw err
    }
}

// READ: Get all users
export const getAllUsers = async () => {
    try {
        const users = await sql`SELECT * FROM users ORDER BY created_at DESC`
        return users // Array of rows
    } catch (err) {
        console.error('Error fetching users:', err)
        throw err
    }
}

// READ: Get a user by ID
export const getUserById = async (id) => {
    try {
        const users = await sql`SELECT * FROM users WHERE id = ${id}`
        return users[0] // Single row or undefined
    } catch (err) {
        console.error('Error fetching user:', err)
        throw err
    }
}

// READ: Get a user by email
export const getUserByEmail = async (email) => {
    try {
        const users = await sql`SELECT * FROM users WHERE email = ${email}`
        return users[0] // Single row or undefined
    } catch (err) {
        console.error('Error fetching user by email:', err)
        throw err
    }
}

// UPDATE: Update a user by ID
export const updateUser = async (id, updates) => {
    try {
        // Filter out undefined values
        const cleanUpdates = {}
        Object.keys(updates).forEach(key => {
            if (updates[key] !== undefined) {
                cleanUpdates[key] = updates[key]
            }
        })

        if (Object.keys(cleanUpdates).length === 0) {
            // No valid updates, just return the current user
            return await getUserById(id)
        }

        const users = await sql`
            UPDATE users 
            SET ${sql(cleanUpdates)}, updated_at = NOW()
            WHERE id = ${id}
            RETURNING *
        `
        return users[0] // Returns the updated row
    } catch (err) {
        console.error('Error updating user:', err)
        throw err
    }
}

// DELETE: Delete a user by ID
export const deleteUser = async (id) => {
    try {
        const users = await sql`
            DELETE FROM users
            WHERE id = ${id}
            RETURNING *
        `
        return users[0] // Returns the deleted row
    } catch (err) {
        console.error('Error deleting user:', err)
        throw err
    }
}

// Get users pending verification
export const getPendingUsers = async () => {
    try {
        const users = await sql`
            SELECT * FROM users 
            WHERE verified = false 
            ORDER BY created_at DESC
        `
        return users
    } catch (err) {
        console.error('Error fetching pending users:', err)
        throw err
    }
}

// Verify user
export const verifyUser = async (userId, verified = true) => {
    try {
        const users = await sql`
            UPDATE users 
            SET verified = ${verified}, updated_at = NOW()
            WHERE id = ${userId}
            RETURNING *
        `
        return users[0]
    } catch (err) {
        console.error('Error verifying user:', err)
        throw err
    }
}

export default sql