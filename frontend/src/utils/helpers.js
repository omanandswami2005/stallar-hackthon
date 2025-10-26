// Format currency amounts
export const formatCurrency = (amount, currency = 'USDC', decimals = 2) => {
    const num = parseFloat(amount)
    if (isNaN(num)) return '0.00'

    return `${num.toFixed(decimals)} ${currency}`
}

// Format Stellar address for display
export const formatAddress = (address, startChars = 6, endChars = 4) => {
    if (!address) return ''
    if (address.length <= startChars + endChars) return address

    return `${address.slice(0, startChars)}...${address.slice(-endChars)}`
}

// Format date for display
export const formatDate = (dateString) => {
    if (!dateString) return '—'

    const date = new Date(dateString)
    if (isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

// Calculate quiz score percentage
export const calculateScore = (correctAnswers, totalQuestions) => {
    if (totalQuestions === 0) return 0
    return Math.round((correctAnswers / totalQuestions) * 100)
}

// Validate email format
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

// Validate Stellar address
export const isValidStellarAddress = (address) => {
    if (!address) return false

    // Basic validation - Stellar addresses start with G and are 56 characters long
    const stellarRegex = /^G[A-Z2-7]{55}$/
    return stellarRegex.test(address)
}

// Generate random ID
export const generateId = () => {
    return Math.random().toString(36).substr(2, 9)
}

// Debounce function
export const debounce = (func, wait) => {
    let timeout
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout)
            func(...args)
        }
        clearTimeout(timeout)
        timeout = setTimeout(later, wait)
    }
}

// Copy to clipboard
export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch (err) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea')
        textArea.value = text
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        return true
    }
}

// Calculate golden ratio dimensions
export const goldenRatio = {
    // Calculate width based on height using golden ratio
    widthFromHeight: (height) => height * 1.618,

    // Calculate height based on width using golden ratio
    heightFromWidth: (width) => width / 1.618,

    // Get golden ratio grid classes for Tailwind
    getGridClasses: () => ({
        primary: 'w-[61.8%]',
        secondary: 'w-[38.2%]',
        primaryHeight: 'h-[61.8%]',
        secondaryHeight: 'h-[38.2%]'
    })
}

// Local storage helpers
export const storage = {
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value))
        } catch (error) {
            console.error('Error saving to localStorage:', error)
        }
    },

    get: (key, defaultValue = null) => {
        try {
            const item = localStorage.getItem(key)
            return item ? JSON.parse(item) : defaultValue
        } catch (error) {
            console.error('Error reading from localStorage:', error)
            return defaultValue
        }
    },

    remove: (key) => {
        try {
            localStorage.removeItem(key)
        } catch (error) {
            console.error('Error removing from localStorage:', error)
        }
    }
}

// Error message helpers
export const getErrorMessage = (error) => {
    if (typeof error === 'string') return error
    if (error?.message) return error.message
    if (error?.error_description) return error.error_description
    return 'An unexpected error occurred'
}