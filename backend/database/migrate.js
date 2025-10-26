import { createClient } from '@supabase/supabase-js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Initialize Supabase client with service role key
const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    console.error('Missing required environment variables: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function runMigrations() {
    try {
        console.log('🚀 Starting database migrations...')

        const migrationsDir = path.join(__dirname, 'migrations')
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(file => file.endsWith('.sql'))
            .sort()

        console.log(`Found ${migrationFiles.length} migration files`)

        for (const file of migrationFiles) {
            console.log(`📄 Running migration: ${file}`)

            const filePath = path.join(migrationsDir, file)
            const sql = fs.readFileSync(filePath, 'utf8')

            const { error } = await supabase.rpc('exec_sql', { sql })

            if (error) {
                console.error(`❌ Error running migration ${file}:`, error)
                throw error
            }

            console.log(`✅ Migration ${file} completed successfully`)
        }

        console.log('🎉 All migrations completed successfully!')

    } catch (error) {
        console.error('💥 Migration failed:', error)
        process.exit(1)
    }
}

// Run migrations if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
    runMigrations()
}

export { runMigrations }