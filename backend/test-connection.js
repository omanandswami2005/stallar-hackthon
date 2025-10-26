import postgres from 'postgres'
import dotenv from 'dotenv'

dotenv.config()

const sql = postgres(process.env.POSTGRES_URL, {
    ssl: 'require',
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
})

async function testConnection() {
    try {
        console.log('🔗 Testing database connection...')
        const result = await sql`SELECT 1 as test`
        console.log('✅ Connection successful:', result)

        console.log('📋 Creating users table...')
        await sql`
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                first_name VARCHAR(100) NOT NULL,
                last_name VARCHAR(100) NOT NULL,
                stellar_address VARCHAR(56) UNIQUE,
                role VARCHAR(20) NOT NULL CHECK (role IN ('student', 'contributor', 'graduate', 'admin')) DEFAULT 'student',
                institution VARCHAR(255),
                major VARCHAR(255),
                graduation_year INTEGER,
                verified BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
            )
        `
        console.log('✅ Users table created successfully')

        console.log('👤 Creating admin user...')
        await sql`
            INSERT INTO users (
                email, password_hash, first_name, last_name, role, verified
            ) VALUES (
                'admin@stellarscholar.com',
                '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5W',
                'Admin', 'User', 'admin', true
            ) ON CONFLICT (email) DO NOTHING
        `
        console.log('✅ Admin user created successfully')

        console.log('🎉 Database setup completed!')

    } catch (error) {
        console.error('❌ Database error:', error)
    } finally {
        await sql.end()
        process.exit(0)
    }
}

testConnection()