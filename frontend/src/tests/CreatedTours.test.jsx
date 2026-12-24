
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CreatedTours from '../pages/CreatedTours'
import { getTours, deleteTour } from '../services/tourService'

vi.mock('../services/tourService', () => ({
    getTours: vi.fn(),
    deleteTour: vi.fn()
}))

const mockTours = [
    {
        _id: '123',
        title: 'Hunza Valley Adventure',
        city: 'Hunza',
        country: 'Pakistan',
        price: 45000,
        duration: 5,
        photo: 'https://example.com/hunza.jpg'
    },
    {
        _id: '456',
        title: 'Skardu Adventure',
        city: 'Skardu',
        country: 'Pakistan',
        price: 35000,
        duration: 4,
        photo: 'https://example.com/skardu.jpg'
    }
]

const renderCreatedTours = () => {
    return render(
        <MemoryRouter>
            <CreatedTours />
        </MemoryRouter>
    )
}

describe('CreatedTours', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('displays created tours after loading', async () => {
        getTours.mockResolvedValue({ data: mockTours })

        renderCreatedTours()

        expect(await screen.findByText('Hunza Valley Adventure')).toBeInTheDocument()
        expect(screen.getByText('Skardu Adventure')).toBeInTheDocument()
        expect(screen.getByText('Total created tours: 2')).toBeInTheDocument()
    })

    it('displays an empty message when no tours exist', async () => {
        getTours.mockResolvedValue({ data: [] })

        renderCreatedTours()

        expect(await screen.findByText('No Tours Created Yet')).toBeInTheDocument()
        expect(screen.getByText('Total created tours: 0')).toBeInTheDocument()
    })

    it('displays an error when loading tours fails', async () => {
        getTours.mockRejectedValue(new Error('Failed to fetch tours'))

        renderCreatedTours()

        expect(await screen.findByText('Failed to fetch tours')).toBeInTheDocument()
    })

    it('opens the delete confirmation modal', async () => {
        getTours.mockResolvedValue({ data: mockTours })

        renderCreatedTours()

        fireEvent.click(await screen.findAllByRole('button', { name: 'Delete' }).then(buttons => buttons[0]))

        expect(screen.getByText('Delete Tour?')).toBeInTheDocument()
        expect(screen.getByText('Are you sure you want to delete this tour? This action cannot be undone.')).toBeInTheDocument()
    })

    it('closes the modal when Cancel is clicked', async () => {
        getTours.mockResolvedValue({ data: mockTours })

        renderCreatedTours()

        fireEvent.click((await screen.findAllByRole('button', { name: 'Delete' }))[0])
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))

        expect(screen.queryByText('Delete Tour?')).not.toBeInTheDocument()
        expect(deleteTour).not.toHaveBeenCalled()
    })

    it('deletes a tour after confirmation', async () => {
        getTours.mockResolvedValue({ data: mockTours })
        deleteTour.mockResolvedValue({ success: true })

        renderCreatedTours()

        fireEvent.click((await screen.findAllByRole('button', { name: 'Delete' }))[0])
        fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete' }))

        await waitFor(() => {
            expect(deleteTour).toHaveBeenCalledWith('123')
        })

        expect(await screen.findByText('Total created tours: 1')).toBeInTheDocument()
        expect(screen.queryByText('Hunza Valley Adventure')).not.toBeInTheDocument()
        expect(screen.getByText('Skardu Adventure')).toBeInTheDocument()
    })

    it('displays an error when deleting a tour fails', async () => {
        getTours.mockResolvedValue({ data: mockTours })
        deleteTour.mockRejectedValue(new Error('Unable to delete tour'))

        renderCreatedTours()

        fireEvent.click((await screen.findAllByRole('button', { name: 'Delete' }))[0])
        fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete' }))

        expect(await screen.findByText('Unable to delete tour')).toBeInTheDocument()
        expect(screen.getByText('Total created tours: 2')).toBeInTheDocument()
    })
})
