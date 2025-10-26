-- StellarScholar Database Setup
-- Run this script in your Supabase SQL Editor

-- Create users table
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
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_stellar_address ON users(stellar_address);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_verified ON users(verified);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for users table
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Create admin user (password is 'admin123' hashed with bcrypt)
INSERT INTO users (
    email, 
    password_hash, 
    first_name, 
    last_name, 
    role, 
    verified
) VALUES (
    'admin@stellarscholar.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj3bp.Gm.F5W', -- 'admin123'
    'Admin',
    'User',
    'admin',
    true
) ON CONFLICT (email) DO NOTHING;

-- Create scholarship_pools table
CREATE TABLE IF NOT EXISTS scholarship_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    target_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    current_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'paused', 'completed', 'cancelled')) DEFAULT 'active',
    creator_id UUID REFERENCES users(id),
    category VARCHAR(50),
    deadline TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create pool_contributions table
CREATE TABLE IF NOT EXISTS pool_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    contributor_id UUID REFERENCES users(id),
    amount DECIMAL(15,2) NOT NULL,
    stellar_transaction_id VARCHAR(255),
    is_anonymous BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    questions JSONB NOT NULL,
    reward_amount DECIMAL(10,2) DEFAULT 0.5,
    passing_score INTEGER DEFAULT 70,
    category VARCHAR(50),
    difficulty VARCHAR(20) CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')) DEFAULT 'beginner',
    is_active BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create quiz_attempts table
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id),
    score INTEGER NOT NULL,
    answers JSONB NOT NULL,
    passed BOOLEAN NOT NULL,
    reward_paid BOOLEAN DEFAULT FALSE,
    stellar_transaction_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create scholarship_distributions table
CREATE TABLE IF NOT EXISTS scholarship_distributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES users(id),
    amount DECIMAL(15,2) NOT NULL,
    stellar_transaction_id VARCHAR(255),
    reason TEXT,
    distributed_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_pool_contributions_pool_id ON pool_contributions(pool_id);
CREATE INDEX IF NOT EXISTS idx_pool_contributions_contributor_id ON pool_contributions(contributor_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student_id ON quiz_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_distributions_pool_id ON scholarship_distributions(pool_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_distributions_recipient_id ON scholarship_distributions(recipient_id);

-- Add triggers for updated_at columns
CREATE TRIGGER update_scholarship_pools_updated_at 
    BEFORE UPDATE ON scholarship_pools 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quizzes_updated_at 
    BEFORE UPDATE ON quizzes 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for testing
INSERT INTO scholarship_pools (name, description, target_amount, current_balance, category, creator_id) 
SELECT 
    'Computer Science Excellence Fund',
    'Supporting outstanding CS students with scholarships and learning rewards',
    5000.00,
    1250.00,
    'stem',
    id
FROM users WHERE email = 'admin@stellarscholar.com'
ON CONFLICT DO NOTHING;

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'StellarScholar database setup completed successfully!';
    RAISE NOTICE 'Admin user created: admin@stellarscholar.com (password: admin123)';
    RAISE NOTICE 'You can now start the backend server and test the application.';
END $$;