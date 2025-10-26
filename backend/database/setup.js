import postgres from 'postgres'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Initialize PostgreSQL connection
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
    console.error('❌ Missing required environment variable:')
    console.error('   - DATABASE_URL')
    process.exit(1)
}

const sql = postgres(connectionString, {
    ssl: 'require',
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
})

async function executeSQLFile(filePath, description) {
    try {
        console.log(`📄 ${description}...`)
        const sqlContent = fs.readFileSync(filePath, 'utf8')

        // Execute the SQL file content
        await sql.unsafe(sqlContent)

        console.log(`✅ ${description} completed`)
    } catch (error) {
        console.error(`💥 Failed to execute ${description}:`, error)
        throw error
    }
}

async function runMigrations() {
    try {
        console.log('🚀 Running database migrations...')

        const migrationsDir = path.join(__dirname, 'migrations')
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort()

        for (const file of migrationFiles) {
            const filePath = path.join(migrationsDir, file)
            await executeSQLFile(filePath, `Migration: ${file}`)
        }

        console.log('✅ All migrations completed successfully!')
    } catch (error) {
        console.error('💥 Migration failed:', error)
        throw error
    }
}

async function runSeeds() {
    try {
        console.log('🌱 Running database seeds...')

        const seedsDir = path.join(__dirname, 'seeds')
        const seedFiles = fs.readdirSync(seedsDir)
            .filter(file => file.endsWith('.sql'))
            .sort()

        for (const file of seedFiles) {
            const filePath = path.join(seedsDir, file)
            await executeSQLFile(filePath, `Seed: ${file}`)
        }

        console.log('✅ All seeds completed successfully!')
    } catch (error) {
        console.error('💥 Seeding failed:', error)
        throw error
    }
}

async function setupDatabase() {
    try {
        console.log('🏗️  Setting up StellarScholar database...')
        console.log(`📡 Connected to: ${supabaseUrl}`)

        // Run migrations first
        await runMigrations()

        // Then run seeds
        await runSeeds()

        console.log('🎉 Database setup completed successfully!')
        console.log('')
        console.log('📋 Next steps:')
        console.log('   1. Update your frontend .env file with Supabase credentials')
        console.log('   2. Start your backend server: npm run dev')
        console.log('   3. Test the API endpoints')

    } catch (error) {
        console.error('💥 Database setup failed:', error)
        process.exit(1)
    }
}

async function resetDatabase() {
    try {
        console.log('🔄 Resetting database...')
        console.warn('⚠️  This will delete all data!')

        // Drop all tables in reverse order
        const dropStatements = [
            'DROP TABLE IF EXISTS scholarship_distributions CASCADE;',
            'DROP TABLE IF EXISTS quiz_attempts CASCADE;',
            'DROP TABLE IF EXISTS quizzes CASCADE;',
            'DROP TABLE IF EXISTS pool_contributions CASCADE;',
            'DROP TABLE IF EXISTS scholarship_pools CASCADE;',
            'DROP TABLE IF EXISTS users CASCADE;',
            'DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;',
            'DROP FUNCTION IF EXISTS update_pool_balance_on_contribution() CASCADE;',
            'DROP FUNCTION IF EXISTS update_pool_balance_on_distribution() CASCADE;'
        ]

        for (const statement of dropStatements) {
            const { error } = await supabase.rpc('exec_sql', { sql: statement })
            if (error && !error.message.includes('does not exist')) {
                console.error('Error dropping:', error)
            }
        }

        console.log('✅ Database reset completed')

        // Run setup again
        await setupDatabase()

    } catch (error) {
        console.error('💥 Database reset failed:', error)
        process.exit(1)
    }
}

// CLI interface
const command = process.argv[2]

switch (command) {
    case 'setup':
        setupDatabase()
        break
    case 'migrate':
        runMigrations()
        break
    case 'seed':
        runSeeds()
        break
    case 'reset':
        resetDatabase()
        break
    default:
        console.log('🛠️  StellarScholar Database Setup')
        console.log('')
        console.log('Usage:')
        console.log('  node setup.js setup   - Run migrations and seeds')
        console.log('  node setup.js migrate - Run migrations only')
        console.log('  node setup.js seed    - Run seeds only')
        console.log('  node setup.js reset   - Reset and setup database')
        console.log('')
        console.log('Environment variables required:')
        console.log('  SUPABASE_URL')
        console.log('  SUPABASE_SERVICE_ROLE_KEY')
        break
}

export { setupDatabase, runMigrations, runSeeds, resetDatabase }