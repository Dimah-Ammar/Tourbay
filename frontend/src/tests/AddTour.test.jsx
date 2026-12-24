
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AddTour from '../pages/AddTour'
import { createTour } from '../services/tourService'

vi.mock('../services/tourService', () => ({
    createTour: vi.fn()
}))

const getFutureDate = (daysAhead = 1) => {
    const date = new Date()
    date.setDate(date.getDate() + daysAhead)

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0')
    ].join('-')
}

const renderAddTour = () => render(
    <MemoryRouter>
        <AddTour />
    </MemoryRouter>
)

const fillRequiredFields = (container, startDate = getFutureDate()) => {
    const fields = {
        title: 'Hunza Valley Adventure',
        city: 'Hunza',
        country: 'Pakistan',
        address: 'Karimabad, Hunza',
        distance: '250',
        price: '45000',
        maxGroupSize: '12',
        startDate,
        endDate: startDate,
        departure: 'Islamabad',
        arrival: 'Hunza',
        desc: 'Explore the beautiful Hunza Valley.',
        photo: 'https://example.com/hunza.jpg'
    }

    Object.entries(fields).forEach(([name, value]) => {
        fireEvent.change(
            container.querySelector(`[name="${name}"]`),
            { target: { value } }
        )
    })

    fireEvent.change(
        screen.getByPlaceholderText('Hotel accommodation, Breakfast, Transportation, Tour guide'),
        { target: { value: 'Hotel accommodation, Breakfast, Transportation' } }
    )

    fireEvent.change(
        screen.getByText('Day Title *').parentElement.querySelector('input'),
        { target: { value: 'Arrival in Hunza' } }
    )

    fireEvent.change(
        screen.getByText('Day Description *').parentElement.querySelector('textarea'),
        { target: { value: 'Explore Karimabad and enjoy the mountain views.' } }
    )
}

describe('AddTour Component', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('displays the Add Tour form and its main sections', () => {
        renderAddTour()

        expect(screen.getByRole('heading', { name: 'Add New Tour' })).toBeInTheDocument()
        expect(screen.getByText('Basic Information')).toBeInTheDocument()
        expect(screen.getByText('Travel Details')).toBeInTheDocument()
        expect(screen.getByText('Tour Description')).toBeInTheDocument()
        expect(screen.getByText('Tour Images')).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Facilities' })).toBeInTheDocument()      
        expect(screen.getByText('Tour Itinerary')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Add Tour' })).toBeInTheDocument()
    })

    it('calculates tour duration automatically', () => {
        const { container } = renderAddTour()

        const startDate = getFutureDate(5)
        const endDate = getFutureDate(7)

        fireEvent.change(container.querySelector('[name="startDate"]'), {
            target: { value: startDate }
        })

        fireEvent.change(container.querySelector('[name="endDate"]'), {
            target: { value: endDate }
        })

        expect(screen.getByDisplayValue('3 days')).toBeInTheDocument()
    })

    it('adds and removes itinerary days', () => {
        renderAddTour()

        fireEvent.click(screen.getByRole('button', { name: '+ Add Itinerary Day' }))

        expect(screen.getByText('Day 2')).toBeInTheDocument()

        fireEvent.click(screen.getAllByRole('button', { name: 'Remove' })[1])

        expect(screen.queryByText('Day 2')).not.toBeInTheDocument()
        expect(screen.getByText('Day 1')).toBeInTheDocument()
    })

    it('rejects an invalid main photo URL', async () => {
        const { container } = renderAddTour()

        fillRequiredFields(container)

        fireEvent.change(container.querySelector('[name="photo"]'), {
            target: { value: 'invalid-image-url' }
        })

        fireEvent.submit(container.querySelector('form'))

        expect(await screen.findByText(
            'Please provide a valid main photo URL starting with http:// or https://.'
        )).toBeInTheDocument()

        expect(createTour).not.toHaveBeenCalled()
    })

    it('rejects incomplete itinerary details', async () => {
        const { container } = renderAddTour()

        fillRequiredFields(container)

        fireEvent.change(
            screen.getByText('Day Title *').parentElement.querySelector('input'),
            { target: { value: '' } }
        )

        fireEvent.submit(container.querySelector('form'))

        expect(await screen.findByText(
            'Please complete every itinerary day.'
        )).toBeInTheDocument()

        expect(createTour).not.toHaveBeenCalled()
    })

    it('creates a tour successfully with valid form data', async () => {
        const { container } = renderAddTour()

        createTour.mockResolvedValue({
            success: true,
            data: { _id: '123' }
        })

        fillRequiredFields(container)

        fireEvent.submit(container.querySelector('form'))

        await waitFor(() => {
            expect(createTour).toHaveBeenCalled()
        })

        const submittedData = createTour.mock.calls[0][0]

        expect(submittedData.title).toBe('Hunza Valley Adventure')
        expect(submittedData.city).toBe('Hunza')
        expect(submittedData.price).toBe(45000)
        expect(submittedData.distance).toBe(250)
        expect(submittedData.duration).toBe(1)
        expect(submittedData.maxGroupSize).toBe(12)
        expect(submittedData.facilities).toContain('Breakfast')
        expect(submittedData.itinerary[0].title).toBe('Arrival in Hunza')

        expect(await screen.findByText('Tour added successfully!')).toBeInTheDocument()
    })

    it('displays an error when tour creation fails', async () => {
        const { container } = renderAddTour()

        createTour.mockRejectedValue(new Error('Failed to create tour'))

        fillRequiredFields(container)

        fireEvent.submit(container.querySelector('form'))

        expect(await screen.findByText('Failed to create tour')).toBeInTheDocument()
    })
})
