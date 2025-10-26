-- Demo users for testing and demonstration
-- These users will be created with known IDs for consistent demo data

-- Note: In production, users are created through the registration process
-- This is only for demo/testing purposes

-- Demo student user
INSERT INTO users (
    id, 
    email, 
    first_name, 
    last_name, 
    stellar_address, 
    role, 
    institution, 
    verified
) VALUES (
    '550e8400-e29b-41d4-a716-446655440101',
    'student.demo@university.edu',
    'Alice',
    'Johnson',
    'GCDEMO1STUDENTALICEJOHNSONSTELLARADDRESS123456789',
    'student',
    'Demo University',
    true
) ON CONFLICT (id) DO NOTHING;

-- Demo contributor user
INSERT INTO users (
    id, 
    email, 
    first_name, 
    last_name, 
    stellar_address, 
    role, 
    institution, 
    verified
) VALUES (
    '550e8400-e29b-41d4-a716-446655440102',
    'contributor.demo@alumni.edu',
    'Bob',
    'Smith',
    'GCDEMO2CONTRIBUTORBOBSMITHSTELLARADDRESS123456789',
    'contributor',
    'Demo University Alumni',
    true
) ON CONFLICT (id) DO NOTHING;

-- Demo admin user
INSERT INTO users (
    id, 
    email, 
    first_name, 
    last_name, 
    stellar_address, 
    role, 
    institution, 
    verified
) VALUES (
    '550e8400-e29b-41d4-a716-446655440103',
    'admin.demo@university.edu',
    'Carol',
    'Davis',
    'GCDEMO3ADMINCAROLDAVISSTELLARADDRESS123456789ABC',
    'admin',
    'Demo University',
    true
) ON CONFLICT (id) DO NOTHING;

-- Demo graduate (former student, now contributor)
INSERT INTO users (
    id, 
    email, 
    first_name, 
    last_name, 
    stellar_address, 
    role, 
    institution, 
    verified
) VALUES (
    '550e8400-e29b-41d4-a716-446655440104',
    'graduate.demo@company.com',
    'David',
    'Wilson',
    'GCDEMO4GRADUATEDAVIDWILSONSTELLARADDRESS123456789',
    'contributor',
    'Demo University (Graduate)',
    true
) ON CONFLICT (id) DO NOTHING;