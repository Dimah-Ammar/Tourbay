
import { useState, useEffect } from 'react'
import { getBookings, deleteBooking } from '../services/bookingService'
import styles from '../styles/MyBookings.module.css'

function MyBookings() {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedBooking, setSelectedBooking] = useState(null)
    const [cancelLoading, setCancelLoading] = useState(false)
    const [actionMessage, setActionMessage] = useState('')
    const [actionError, setActionError] = useState('')

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const result = await getBookings()
                setBookings(result.data)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchBookings()
    }, [])

    // Determine tour status
    const getTourStatus = (startDate, endDate) => {
        if (!startDate || !endDate) {
            return {
                label: 'Unknown',
                className: 'statusUnknown'
            }
        }

        const today = new Date()
        const todayString = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, '0'),
            String(today.getDate()).padStart(2, '0')
        ].join('-')

        const startString = new Date(startDate).toISOString().slice(0, 10)
        const endString = new Date(endDate).toISOString().slice(0, 10)

        if (todayString < startString) {
            return {
                label: 'Upcoming',
                className: 'statusUpcoming'
            }
        }

        if (todayString > endString) {
            return {
                label: 'Past',
                className: 'statusPast'
            }
        }

        return {
            label: 'Ongoing',
            className: 'statusOngoing'
        }
    }

    // Open confirmation modal
    const openCancelModal = (booking) => {
        setSelectedBooking(booking)
        setActionError('')
        setActionMessage('')
    }

    // Close confirmation modal
    const closeCancelModal = () => {
        if (cancelLoading) return

        setSelectedBooking(null)
        setActionError('')
    }

    // Cancel booking
    const handleCancelBooking = async () => {
        if (!selectedBooking) return

        setCancelLoading(true)
        setActionError('')

        try {
            await deleteBooking(selectedBooking._id)

            setBookings((prevBookings) =>
                prevBookings.filter(
                    (booking) => booking._id !== selectedBooking._id
                )
            )

            setSelectedBooking(null)
            setActionMessage('Your booking has been cancelled successfully.')
        } catch (err) {
            setActionError(err.message)
        } finally {
            setCancelLoading(false)
        }
    }

    if (loading) {
        return (
            <div className={styles.myBookings}>
                <h1>My Bookings</h1>
                <p>Loading bookings...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className={styles.myBookings}>
                <h1>My Bookings</h1>
                <p>{error}</p>
            </div>
        )
    }

    return (
        <div className={styles.myBookings}>
            <h1>My Bookings</h1>

            {actionMessage && (
                <p className={styles.successMessage}>
                    {actionMessage}
                </p>
            )}

            {bookings.length === 0 ? (
                <p>No bookings found.</p>
            ) : (
                <div className={styles.bookingList}>
                    {bookings.map((booking) => {
                        const status = getTourStatus(
                            booking.tour?.startDate,
                            booking.tour?.endDate
                        )

                        return (
                            <div key={booking._id} className={styles.bookingCard}>

                                <div className={styles.bookingStatus}>
                                    <span className={styles[status.className]}></span>
                                    {status.label}
                                </div>

                                {booking.tour?.photo && (
                                    <img
                                        src={booking.tour.photo}
                                        alt={booking.tour.title}
                                        className={styles.bookingImage}
                                    />
                                )}

                                <div className={styles.bookingContent}>
                                    <h2>
                                        {booking.tour?.title || 'Tour unavailable'}
                                    </h2>

                                    <p className={styles.bookingLocation}>
                                        {booking.tour?.city || 'Location unavailable'}
                                    </p>

                                    <p className={styles.bookingPrice}>
                                        Rs. {booking.totalPrice.toLocaleString()}
                                    </p>

                                    <div className={styles.bookingDetails}>
                                        <p>
                                            <strong>Customer:</strong> {booking.userName}
                                        </p>

                                        <p>
                                            <strong>Email:</strong> {booking.userEmail}
                                        </p>

                                        <p>
                                            <strong>Booking Date:</strong>{' '}
                                            {new Date(booking.bookAt).toLocaleDateString()}
                                        </p>

                                        <p>
                                            <strong>Guests:</strong> {booking.guestSize}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => openCancelModal(booking)}
                                    >
                                        Cancel Booking
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Cancellation Confirmation Modal */}

            {selectedBooking && (
                <div
                    className={styles.modalOverlay}
                    onClick={closeCancelModal}
                >
                    <div
                        className={styles.confirmModal}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancelModalTitle"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 id="cancelModalTitle">
                            Cancel Booking?
                        </h2>

                        <p>
                            Are you sure you want to cancel your booking for{' '}
                            <strong>
                                {selectedBooking.tour?.title || 'this tour'}
                            </strong>?
                        </p>

                        <p className={styles.modalWarning}>
                            This action cannot be undone.
                        </p>

                        {actionError && (
                            <p className={styles.errorMessage}>
                                {actionError}
                            </p>
                        )}

                        <div className={styles.modalActions}>
                            <button
                                type="button"
                                className={styles.keepButton}
                                onClick={closeCancelModal}
                                disabled={cancelLoading}
                            >
                                Keep Booking
                            </button>

                            <button
                                type="button"
                                className={styles.confirmButton}
                                onClick={handleCancelBooking}
                                disabled={cancelLoading}
                            >
                                {cancelLoading ? 'Cancelling...' : 'Yes, Cancel'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default MyBookings
