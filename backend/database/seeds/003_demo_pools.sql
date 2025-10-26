-- Demo scholarship pools for testing and demonstration

-- Computer Science Scholarship Pool
INSERT INTO scholarship_pools (
    id,
    name,
    description,
    creator_id,
    target_amount,
    current_balance,
    distribution_criteria,
    status
) VALUES (
    '550e8400-e29b-41d4-a716-446655440201',
    'Computer Science Excellence Fund',
    'Supporting outstanding computer science students with financial aid for tuition and learning resources.',
    '550e8400-e29b-41d4-a716-446655440102', -- Bob Smith (contributor)
    5000.00,
    3250.00,
    '{
        "min_gpa": 3.5,
        "required_major": "Computer Science",
        "quiz_completion_required": true,
        "min_quiz_score": 80
    }'::jsonb,
    'active'
) ON CONFLICT (id) DO NOTHING;

-- Blockchain Innovation Scholarship
INSERT INTO scholarship_pools (
    id,
    name,
    description,
    creator_id,
    target_amount,
    current_balance,
    distribution_criteria,
    status
) VALUES (
    '550e8400-e29b-41d4-a716-446655440202',
    'Blockchain Innovation Scholarship',
    'Encouraging students to learn blockchain technology and contribute to the decentralized future.',
    '550e8400-e29b-41d4-a716-446655440104', -- David Wilson (graduate)
    2500.00,
    1800.00,
    '{
        "required_courses": ["Blockchain Fundamentals", "Smart Contracts"],
        "quiz_categories": ["blockchain"],
        "min_quiz_completions": 3,
        "community_contribution": true
    }'::jsonb,
    'active'
) ON CONFLICT (id) DO NOTHING;

-- General STEM Support Fund
INSERT INTO scholarship_pools (
    id,
    name,
    description,
    creator_id,
    target_amount,
    current_balance,
    distribution_criteria,
    status
) VALUES (
    '550e8400-e29b-41d4-a716-446655440203',
    'STEM Diversity & Inclusion Fund',
    'Supporting underrepresented students in STEM fields with educational opportunities and mentorship.',
    '550e8400-e29b-41d4-a716-446655440102', -- Bob Smith (contributor)
    10000.00,
    7500.00,
    '{
        "diversity_focus": true,
        "stem_fields": ["Computer Science", "Engineering", "Mathematics", "Physics"],
        "mentorship_program": true,
        "financial_need": true
    }'::jsonb,
    'active'
) ON CONFLICT (id) DO NOTHING;

-- Demo pool contributions
INSERT INTO pool_contributions (
    id,
    pool_id,
    contributor_id,
    amount,
    stellar_transaction_id
) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440301',
    '550e8400-e29b-41d4-a716-446655440201',
    '550e8400-e29b-41d4-a716-446655440102',
    2000.00,
    'DEMO_TX_001_INITIAL_CONTRIBUTION_CS_FUND'
),
(
    '550e8400-e29b-41d4-a716-446655440302',
    '550e8400-e29b-41d4-a716-446655440201',
    '550e8400-e29b-41d4-a716-446655440104',
    1250.00,
    'DEMO_TX_002_GRADUATE_PAYBACK_CS_FUND'
),
(
    '550e8400-e29b-41d4-a716-446655440303',
    '550e8400-e29b-41d4-a716-446655440202',
    '550e8400-e29b-41d4-a716-446655440104',
    1800.00,
    'DEMO_TX_003_BLOCKCHAIN_FUND_CREATION'
),
(
    '550e8400-e29b-41d4-a716-446655440304',
    '550e8400-e29b-41d4-a716-446655440203',
    '550e8400-e29b-41d4-a716-446655440102',
    7500.00,
    'DEMO_TX_004_STEM_DIVERSITY_FUND'
) ON CONFLICT (id) DO NOTHING;