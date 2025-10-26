-- Create scholarship_distributions table
CREATE TABLE IF NOT EXISTS scholarship_distributions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pool_id UUID REFERENCES scholarship_pools(id) ON DELETE CASCADE,
    recipient_id UUID REFERENCES users(id) ON DELETE SET NULL,
    amount DECIMAL(20,7) NOT NULL CHECK (amount > 0),
    stellar_transaction_id VARCHAR(64) UNIQUE NOT NULL,
    criteria_met JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_scholarship_distributions_pool_id ON scholarship_distributions(pool_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_distributions_recipient_id ON scholarship_distributions(recipient_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_distributions_stellar_tx ON scholarship_distributions(stellar_transaction_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_distributions_created_at ON scholarship_distributions(created_at);

-- Enable Row Level Security
ALTER TABLE scholarship_distributions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for scholarship_distributions table
CREATE POLICY "Anyone can view distributions from active pools" ON scholarship_distributions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM scholarship_pools 
            WHERE id = scholarship_distributions.pool_id AND status = 'active'
        )
    );

CREATE POLICY "Recipients can view their own distributions" ON scholarship_distributions
    FOR SELECT USING (auth.uid() = recipient_id);

CREATE POLICY "Admins can create distributions" ON scholarship_distributions
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can view all distributions" ON scholarship_distributions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Function to update pool balance when distribution is made
CREATE OR REPLACE FUNCTION update_pool_balance_on_distribution()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE scholarship_pools 
    SET current_balance = current_balance - NEW.amount,
        updated_at = NOW()
    WHERE id = NEW.pool_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_pool_balance_after_distribution
    AFTER INSERT ON scholarship_distributions
    FOR EACH ROW
    EXECUTE FUNCTION update_pool_balance_on_distribution();