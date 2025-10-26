import { supabase } from '../config/supabase'

export const databaseService = {
    // User operations
    users: {
        async create(userData) {
            const { data, error } = await supabase
                .from('users')
                .insert([userData])
                .select()
            return { data, error }
        },

        async getById(id) {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', id)
                .single()
            return { data, error }
        },

        async getByEmail(email) {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('email', email)
                .single()
            return { data, error }
        },

        async updateWalletAddress(userId, stellarAddress) {
            const { data, error } = await supabase
                .from('users')
                .update({ stellar_address: stellarAddress })
                .eq('id', userId)
                .select()
            return { data, error }
        },

        async updateVerificationStatus(userId, verified) {
            const { data, error } = await supabase
                .from('users')
                .update({ verified })
                .eq('id', userId)
                .select()
            return { data, error }
        }
    },

    // Scholarship pools operations
    pools: {
        async create(poolData) {
            const { data, error } = await supabase
                .from('scholarship_pools')
                .insert([poolData])
                .select()
            return { data, error }
        },

        async getAll() {
            const { data, error } = await supabase
                .from('scholarship_pools')
                .select(`
          *,
          creator:users!creator_id(id, email, role),
          contributions:pool_contributions(*)
        `)
                .eq('status', 'active')
                .order('created_at', { ascending: false })
            return { data, error }
        },

        async getById(id) {
            const { data, error } = await supabase
                .from('scholarship_pools')
                .select(`
          *,
          creator:users!creator_id(id, email, role),
          contributions:pool_contributions(*),
          distributions:scholarship_distributions(*)
        `)
                .eq('id', id)
                .single()
            return { data, error }
        },

        async updateBalance(poolId, newBalance) {
            const { data, error } = await supabase
                .from('scholarship_pools')
                .update({ current_balance: newBalance })
                .eq('id', poolId)
                .select()
            return { data, error }
        }
    },

    // Pool contributions operations
    contributions: {
        async create(contributionData) {
            const { data, error } = await supabase
                .from('pool_contributions')
                .insert([contributionData])
                .select()
            return { data, error }
        },

        async getByPool(poolId) {
            const { data, error } = await supabase
                .from('pool_contributions')
                .select(`
          *,
          contributor:users!contributor_id(id, email, role)
        `)
                .eq('pool_id', poolId)
                .order('created_at', { ascending: false })
            return { data, error }
        },

        async getByUser(userId) {
            const { data, error } = await supabase
                .from('pool_contributions')
                .select(`
          *,
          pool:scholarship_pools(*)
        `)
                .eq('contributor_id', userId)
                .order('created_at', { ascending: false })
            return { data, error }
        }
    },

    // Quiz operations
    quizzes: {
        async create(quizData) {
            const { data, error } = await supabase
                .from('quizzes')
                .insert([quizData])
                .select()
            return { data, error }
        },

        async getAll() {
            const { data, error } = await supabase
                .from('quizzes')
                .select('*')
                .order('created_at', { ascending: false })
            return { data, error }
        },

        async getById(id) {
            const { data, error } = await supabase
                .from('quizzes')
                .select('*')
                .eq('id', id)
                .single()
            return { data, error }
        },

        async getByCategory(category) {
            const { data, error } = await supabase
                .from('quizzes')
                .select('*')
                .eq('category', category)
                .order('created_at', { ascending: false })
            return { data, error }
        }
    },

    // Quiz attempts operations
    attempts: {
        async create(attemptData) {
            const { data, error } = await supabase
                .from('quiz_attempts')
                .insert([attemptData])
                .select()
            return { data, error }
        },

        async getByUser(userId) {
            const { data, error } = await supabase
                .from('quiz_attempts')
                .select(`
          *,
          quiz:quizzes(*)
        `)
                .eq('student_id', userId)
                .order('created_at', { ascending: false })
            return { data, error }
        },

        async getByQuiz(quizId) {
            const { data, error } = await supabase
                .from('quiz_attempts')
                .select(`
          *,
          student:users!student_id(id, email, role)
        `)
                .eq('quiz_id', quizId)
                .order('created_at', { ascending: false })
            return { data, error }
        },

        async updateRewardStatus(attemptId, transactionId) {
            const { data, error } = await supabase
                .from('quiz_attempts')
                .update({
                    reward_paid: true,
                    stellar_transaction_id: transactionId
                })
                .eq('id', attemptId)
                .select()
            return { data, error }
        }
    },

    // Scholarship distributions operations
    distributions: {
        async create(distributionData) {
            const { data, error } = await supabase
                .from('scholarship_distributions')
                .insert([distributionData])
                .select()
            return { data, error }
        },

        async getByPool(poolId) {
            const { data, error } = await supabase
                .from('scholarship_distributions')
                .select(`
          *,
          recipient:users!recipient_id(id, email, role)
        `)
                .eq('pool_id', poolId)
                .order('created_at', { ascending: false })
            return { data, error }
        },

        async getByUser(userId) {
            const { data, error } = await supabase
                .from('scholarship_distributions')
                .select(`
          *,
          pool:scholarship_pools(*)
        `)
                .eq('recipient_id', userId)
                .order('created_at', { ascending: false })
            return { data, error }
        }
    }
}