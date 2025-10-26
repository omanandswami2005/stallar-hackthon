-- Create pool_contributions table
CREATE TABLE IF NOT EXISTS pool_contributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    contributor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    amount DECIMAL(20,7) NOT NULL CHECK (amount > 0),
    stellar_transaction_id VARCHAR(64) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_pool_contributions_pool_id ON pool_contributions(pool_id);
CREATE INDEX IF NOT EXISTS idx_pool_contributions_contributor_id ON pool_contributions(contributor_id);
CREATE INDEX IF NOT EXISTS idx_pool_contributions_stellar_tx ON pool_contributions(stellar_transaction_id);
CREATE INDEX IF NOT EXISTS idx_pool_contributions_created_at ON pool_contributions(created_at);

-- Enable Row Level Security
ALTER TABLE pool_contributions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for pool_contributions table
CREATE POLICY "Anyone can view contributions to active pools" ON pool_contributions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM scholarship_pools 
            WHERE id = pool_contributions.pool_id AND status = 'active'
        )
    );

CREATE POLICY "Contributors can view their own contributions" ON pool_contributions
    FOR SELECT USING (auth.uid() = contributor_id);

CREATE POLICY "Verified users can create contributions" ON pool_contributions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND verified = true
        )
    );

CREATE POLICY "Admins can view all contributions" ON pool_contributions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Function to update pool balance when contribution is added
CREATE OR REPLACE FUNCTION update_pool_balance_on_contribution()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE scholarship_pools 
    SET current_balance = current_balance + NEW.amount,
        updated_at = NOW()
    WHERE id = NEW.pool_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_pool_balance_after_contribution
    AFTER INSERT ON pool_contributions
    FOR EACH ROW
    EXECUTE FUNCTION update_pool_balance_on_contribution();