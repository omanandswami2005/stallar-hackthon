-- Add blockchain_pool_id to scholarship_pools table
ALTER TABLE scholarship_pools 
ADD COLUMN IF NOT EXISTS blockchain_pool_id VARCHAR(255);

-- Create index for faster blockchain pool lookups
CREATE INDEX IF NOT EXISTS idx_blockchain_pool_id ON scholarship_pools(blockchain_pool_id);
