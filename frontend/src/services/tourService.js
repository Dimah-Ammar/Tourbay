const API_URL = `${import.meta.env.VITE_API_URL}/api/tours`

// Get all tours with filters
export const getTours = async(filters = {}) => {
    const queryParams = new URLSearchParams()

    if (filters.location) {
        queryParams.append('location', filters.location)
    }

    if (filters.minPrice) {
        queryParams.append('minPrice', filters.minPrice)
    }

    if (filters.maxPrice) {
        queryParams.append('maxPrice', filters.maxPrice)
    }

    if (filters.startDate) {
        queryParams.append('startDate', filters.startDate)
    }

    if (filters.endDate) {
        queryParams.append('endDate', filters.endDate)
    }

    const response = await fetch(`${API_URL}?${queryParams.toString()}`)

    if (!response.ok) {
        throw new Error('Failed to fetch tours')
    }

    return response.json()
}

// Get a single tour by ID
export const getTourById = async(id) => {
    const response = await fetch(`${API_URL}/${id}`)

    if (!response.ok) {
        throw new Error('Failed to fetch tour details')
    }

    return response.json()
}

// Create a new tour
export const createTour = async(tourData) => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(tourData)
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to create tour')
    }

    return result
}

// Update an existing tour
export const updateTour = async(tourId, tourData) => {
    const response = await fetch(`${API_URL}/${tourId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(tourData)
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to update tour')
    }

    return result
}

// Delete tour
export const deleteTour = async(tourId) => {
    const response = await fetch(`${API_URL}/${tourId}`, {
        method: 'DELETE'
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to delete tour')
    }

    return result
}