const API_URL = `${import.meta.env.VITE_API_URL}/api/bookings`

// Create a new booking
export const createBooking = async(bookingData) => {
    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingData)
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to create booking')
    }

    return result
}

// Get all bookings
export const getBookings = async() => {
    const response = await fetch(API_URL)

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to fetch bookings')
    }

    return result
}

// Delete a booking
export const deleteBooking = async(bookingId) => {
    const response = await fetch(`${API_URL}/${bookingId}`, {
        method: 'DELETE'
    })

    const result = await response.json()

    if (!response.ok) {
        throw new Error(result.message || 'Failed to delete booking')
    }

    return result
}