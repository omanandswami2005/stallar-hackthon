-- Demo quiz attempts showing student progress and rewards

-- Alice's quiz attempts (successful student)
INSERT INTO quiz_attempts (
    id,
    quiz_id,
    student_id,
    answers,
    score,
    passed,
    reward_paid,
    stellar_transaction_id
) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440401',
    '550e8400-e29b-41d4-a716-446655440001', -- Blockchain Fundamentals
    '550e8400-e29b-41d4-a716-446655440101', -- Alice Johnson
    '[1, 1, 1, 1, 1]'::jsonb, -- All correct answers
    100,
    true,
    true,
    'DEMO_REWARD_TX_001_ALICE_BLOCKCHAIN_QUIZ'
),
(
    '550e8400-e29b-41d4-a716-446655440402',
    '550e8400-e29b-41d4-a716-446655440002', -- JavaScript Basics
    '550e8400-e29b-41d4-a716-446655440101', -- Alice Johnson
    '[1, 2, 1, 1]'::jsonb, -- 3 out of 4 correct
    75,
    true,
    true,
    'DEMO_REWARD_TX_002_ALICE_JAVASCRIPT_QUIZ'
),
(
    '550e8400-e29b-41d4-a716-446655440403',
    '550e8400-e29b-41d4-a716-446655440003', -- Stellar Network Basics
    '550e8400-e29b-41d4-a716-446655440101', -- Alice Johnson
    '[2, 1, 2]'::jsonb, -- All correct answers
    100,
    true,
    true,
    'DEMO_REWARD_TX_003_ALICE_STELLAR_QUIZ'
) ON CONFLICT (quiz_id, student_id) DO NOTHING;

-- Demo scholarship distribution (Alice received a scholarship)
INSERT INTO scholarship_distributions (
    id,
    pool_id,
    recipient_id,
    amount,
    stellar_transaction_id,
    criteria_met
) VALUES (
    '550e8400-e29b-41d4-a716-446655440501',
    '550e8400-e29b-41d4-a716-446655440201', -- CS Excellence Fund
    '550e8400-e29b-41d4-a716-446655440101', -- Alice Johnson
    500.00,
    'DEMO_SCHOLARSHIP_TX_001_ALICE_CS_FUND',
    '{
        "gpa": 3.8,
        "major": "Computer Science",
        "quiz_completions": 3,
        "average_quiz_score": 91.7,
        "financial_need_verified": true
    }'::jsonb
) ON CONFLICT (id) DO NOTHING;