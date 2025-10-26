-- Create scholarship_pools table
CREATE TABLE IF NOT EXISTS scholarship_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    creator_id UUID REFERENCES users(id) ON DELETE SET NULL,
    target_amount DECIMAL(20,7) NOT NULL CHECK (target_amount > 0),
    current_balance DECIMAL(20,7) DEFAULT 0 CHECK (current_balance >= 0),
    distribution_criteria JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_scholarship_pools_creator_id ON scholarship_pools(creator_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_pools_status ON scholarship_pools(status);
CREATE INDEX IF NOT EXISTS idx_scholarship_pools_created_at ON scholarship_pools(created_at);

-- Enable Row Level Security
ALTER TABLE scholarship_pools ENABLE ROW LEVEL SECURITY;

-- RLS Policies for scholarship_pools table
CREATE POLICY "Anyone can view active pools" ON scholarship_pools
    FOR SELECT USING (status = 'active');

CREATE POLICY "Creators can view their own pools" ON scholarship_pools
    FOR SELECT USING (auth.uid() = creator_id);

CREATE POLICY "Verified users can create pools" ON scholarship_pools
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND verified = true
        )
    );

CREATE POLICY "Creators can update their own pools" ON scholarship_pools
    FOR UPDATE USING (auth.uid() = creator_id);

CREATE POLICY "Admins can view all pools" ON scholarship_pools
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can update all pools" ON scholarship_pools
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Create updated_at trigger
CREATE TRIGGER update_scholarship_pools_updated_at 
    BEFORE UPDATE ON scholarship_pools 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();