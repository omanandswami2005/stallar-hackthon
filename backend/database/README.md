# StellarScholar Database

This directory contains all database-related files for the StellarScholar platform.

## Structure

```
database/
├── migrations/          # Database schema migrations
├── seeds/              # Demo and test data
├── setup.js           # Complete database setup script
├── migrate.js         # Migration runner
└── README.md          # This file
```

## Setup

### Prerequisites

1. Supabase project created
2. Environment variables set:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`

### Quick Setup

Run the complete setup (migrations + seeds):

```bash
cd backend/database
node setup.js setup
```

### Individual Commands

```bash
# Run migrations only
node setup.js migrate

# Run seeds only
node setup.js seed

# Reset database (drops all tables and recreates)
node setup.js reset
```

## Migrations

Migrations are numbered and run in order:

- `001_create_users_table.sql` - User accounts and profiles
- `002_create_scholarship_pools_table.sql` - Scholarship pool management
- `003_create_pool_contributions_table.sql` - Pool funding tracking
- `004_create_quizzes_table.sql` - Quiz content and metadata
- `005_create_quiz_attempts_table.sql` - Student quiz attempts and rewards
- `006_create_scholarship_distributions_table.sql` - Scholarship payouts

## Seeds

Demo data for development and testing:

- `001_demo_data.sql` - Sample quizzes
- `002_demo_users.sql` - Test user accounts
- `003_demo_pools.sql` - Sample scholarship pools
- `004_demo_quiz_attempts.sql` - Quiz attempts and rewards

## Database Schema

### Core Tables

- **users** - User accounts (students, contributors, admins)
- **scholarship_pools** - Scholarship funding pools
- **pool_contributions** - Contributions to pools
- **quizzes** - Educational quiz content
- **quiz_attempts** - Student quiz submissions
- **scholarship_distributions** - Scholarship payouts

### Security

- Row Level Security (RLS) enabled on all tables
- Role-based access control
- Secure policies for data access

### Features

- Automatic balance updates for pools
- Unique constraints to prevent duplicate rewards
- Comprehensive indexing for performance
- Audit trails with timestamps

## Demo Data

The seed data includes:

- **4 demo users** (student, contributor, admin, graduate)
- **3 sample quizzes** (blockchain, coding, Stellar)
- **3 scholarship pools** with realistic funding
- **Quiz attempts** showing successful completions
- **Scholarship distribution** example

## Development

### Adding New Migrations

1. Create new file: `00X_description.sql`
2. Include both schema changes and RLS policies
3. Test with `node setup.js migrate`

### Adding New Seeds

1. Create new file: `00X_description.sql`
2. Use `ON CONFLICT DO NOTHING` for idempotency
3. Test with `node setup.js seed`

## Production Notes

- Seeds are for development only
- Use service role key for migrations
- Regular backups recommended
- Monitor RLS policy performance
