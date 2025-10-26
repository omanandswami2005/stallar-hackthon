-- Create quiz_attempts table
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    answers JSONB NOT NULL,
    score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
    passed BOOLEAN NOT NULL,
    reward_paid BOOLEAN DEFAULT FALSE,
    stellar_transaction_id VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_student_id ON quiz_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_passed ON quiz_attempts(passed);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_reward_paid ON quiz_attempts(reward_paid);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_stellar_tx ON quiz_attempts(stellar_transaction_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_created_at ON quiz_attempts(created_at);

-- Unique constraint to prevent multiple passed attempts per quiz per student
CREATE UNIQUE INDEX IF NOT EXISTS idx_quiz_attempts_unique_passed 
    ON quiz_attempts(quiz_id, student_id) 
    WHERE passed = true;

-- Enable Row Level Security
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for quiz_attempts table
CREATE POLICY "Students can view their own attempts" ON quiz_attempts
    FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create their own attempts" ON quiz_attempts
    FOR INSERT WITH CHECK (
        auth.uid() = student_id AND
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND verified = true
        )
    );

CREATE POLICY "Admins can view all attempts" ON quiz_attempts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can update attempts" ON quiz_attempts
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE id = auth.uid() AND role = 'admin'
        )
    );