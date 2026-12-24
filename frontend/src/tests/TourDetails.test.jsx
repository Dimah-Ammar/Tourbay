
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import TourDetails from '../pages/TourDetails'
import { getTourById } from '../services/tourService'

vi.mock('../services/tourService', () => ({
    getTourById: vi.fn()
}))

const mockTour = {
    _id: '123456',
    title: 'Hunza Valley Adventure',
    city: 'Hunza',
    price: 45000,
    duration: 5,
    maxGroupSize: 12,
    photo: 'https://example.com/hunza.jpg',
    photos: [],
    desc: 'Explore the beautiful Hunza Valley.',
    facilities: ['Hotel Accommodation', 'Transportation'],
    itinerary: [
        {
            day: 1,
            title: 'Arrival in Hunza',
            desc: 'Arrive and check into your hotel.'
        }
    ]
}

describe('TourDetails Component', () => {

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('displays tour details after successful loading', async () => {
        getTourById.mockResolvedValue({
            data: mockTour
        })

        render(
            <MemoryRouter initialEntries={['/tours/123456']}>
                <Routes>
                    <Route
                        path="/tours/:id"
                        element={<TourDetails />}
                    />
                </Routes>
            </MemoryRouter>
        )

        expect(
            screen.getByText('Loading tour details...')
        ).toBeInTheDocument()

        expect(
            await screen.findByText('Hunza Valley Adventure')
        ).toBeInTheDocument()

        expect(
            screen.getByText('Hunza')
        ).toBeInTheDocument()

        expect(
            screen.getByText('Explore the beautiful Hunza Valley.')
        ).toBeInTheDocument()

        expect(
            screen.getByRole('link', { name: 'Book Now' })
        ).toHaveAttribute('href', '/booking/123456')

        expect(getTourById).toHaveBeenCalledWith('123456')
    })

    it('displays an error message when tour loading fails', async () => {
        getTourById.mockRejectedValue(
            new Error('Failed to fetch tour details')
        )

        render(
            <MemoryRouter initialEntries={['/tours/123456']}>
                <Routes>
                    <Route
                        path="/tours/:id"
                        element={<TourDetails />}
                    />
                </Routes>
            </MemoryRouter>
        )

        expect(
            await screen.findByText('Failed to fetch tour details')
        ).toBeInTheDocument()
    })

    it('displays Tour not found when no tour is returned', async () => {
    getTourById.mockResolvedValue({
        data: null
    })

    render(
        <MemoryRouter initialEntries={['/tours/123456']}>
            <Routes>
                <Route
                    path="/tours/:id"
                    element={<TourDetails />}
                />
            </Routes>
        </MemoryRouter>
    )

    expect(
        await screen.findByText('Tour not found.')
    ).toBeInTheDocument()
})

it('displays tour facilities and itinerary', async () => {
    getTourById.mockResolvedValue({
        data: mockTour
    })

    render(
        <MemoryRouter initialEntries={['/tours/123456']}>
            <Routes>
                <Route
                    path="/tours/:id"
                    element={<TourDetails />}
                />
            </Routes>
        </MemoryRouter>
    )

    expect(
        await screen.findByText('Hotel Accommodation')
    ).toBeInTheDocument()

    expect(
        screen.getByText('Transportation')
    ).toBeInTheDocument()

    expect(
        screen.getByText('Arrival in Hunza')
    ).toBeInTheDocument()
})
})
