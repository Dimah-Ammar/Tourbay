
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Booking from '../pages/Booking'
import { getTourById } from '../services/tourService'
import { createBooking } from '../services/bookingService'

vi.mock('../services/tourService', () => ({
    getTourById: vi.fn()
}))

vi.mock('../services/bookingService', () => ({
    createBooking: vi.fn()
}))

const mockTour = {
    _id: '123456',
    title: 'Hunza Valley Adventure',
    city: 'Hunza',
    price: 45000,
    maxGroupSize: 12,
    startDate: '2027-05-10T00:00:00.000Z',
    endDate: '2027-05-14T00:00:00.000Z',
    photo: 'https://example.com/hunza.jpg'
}

const renderBooking = () => {
    return render(
        <MemoryRouter initialEntries={['/booking/123456']}>
            <Routes>
                <Route
                    path="/booking/:tourId"
                    element={<Booking />}
                />
            </Routes>
        </MemoryRouter>
    )
}

describe('Booking Component', () => {

    beforeEach(() => {
        vi.clearAllMocks()

        getTourById.mockResolvedValue({
            data: mockTour
        })
    })

    it('displays booking form and tour information', async () => {
        renderBooking()

        expect(
            await screen.findByText('Confirm Your Booking')
        ).toBeInTheDocument()

        expect(
            screen.getByText('Hunza Valley Adventure')
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Full Name')
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Email Address')
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Number of Guests')
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Booking Date')
        ).toBeInTheDocument()
    })

    it('calculates total price when guest count changes', async () => {
        renderBooking()

        await screen.findByText('Confirm Your Booking')

        const guestInput = screen.getByLabelText('Number of Guests')

        fireEvent.change(guestInput, {
            target: { value: '2' }
        })

        expect(
            screen.getByText('Rs. 90,000')
        ).toBeInTheDocument()
    })

    it('rejects a booking date outside tour availability', async () => {
        renderBooking()

        await screen.findByText('Confirm Your Booking')

        fireEvent.change(screen.getByLabelText('Full Name'), {
            target: { value: 'Test User' }
        })

        fireEvent.change(screen.getByLabelText('Email Address'), {
            target: { value: 'test@example.com' }
        })

        fireEvent.change(screen.getByLabelText('Booking Date'), {
            target: { value: '2027-05-20' }
        })

        fireEvent.submit(screen.getByRole('button', {
            name: 'Confirm Booking'
        }).closest('form'))

        expect(
            await screen.findByText(
                'Please select a valid date within the tour availability period.'
            )
        ).toBeInTheDocument()

        expect(createBooking).not.toHaveBeenCalled()
    })

    it('creates a booking successfully', async () => {
        createBooking.mockResolvedValue({
            success: true,
            message: 'Booking created successfully!'
        })

        renderBooking()

        await screen.findByText('Confirm Your Booking')

        fireEvent.change(screen.getByLabelText('Full Name'), {
            target: { value: 'Test User' }
        })

        fireEvent.change(screen.getByLabelText('Email Address'), {
            target: { value: 'test@example.com' }
        })

        fireEvent.change(screen.getByLabelText('Number of Guests'), {
            target: { value: '2' }
        })

        fireEvent.change(screen.getByLabelText('Booking Date'), {
            target: { value: '2027-05-12' }
        })

        fireEvent.submit(screen.getByRole('button', {
            name: 'Confirm Booking'
        }).closest('form'))

        await waitFor(() => {
            expect(createBooking).toHaveBeenCalledWith({
                userName: 'Test User',
                userEmail: 'test@example.com',
                tour: '123456',
                guestSize: 2,
                bookAt: new Date('2027-05-12T12:00:00').toISOString()
            })
        })

        expect(
            await screen.findByText('Booking created successfully!')
        ).toBeInTheDocument()
    })

    it('displays an error when booking creation fails', async () => {
        createBooking.mockRejectedValue(
            new Error('Booking failed')
        )

        renderBooking()

        await screen.findByText('Confirm Your Booking')

        fireEvent.change(screen.getByLabelText('Full Name'), {
            target: { value: 'Test User' }
        })

        fireEvent.change(screen.getByLabelText('Email Address'), {
            target: { value: 'test@example.com' }
        })

        fireEvent.change(screen.getByLabelText('Booking Date'), {
            target: { value: '2027-05-12' }
        })

        fireEvent.submit(screen.getByRole('button', {
            name: 'Confirm Booking'
        }).closest('form'))

        expect(
            await screen.findByText('Booking failed')
        ).toBeInTheDocument()
    })

})
