import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getTourById } from '../services/tourService'
import { createBooking } from '../services/bookingService'
import styles from '../styles/Booking.module.css'

function Booking() {
  const { tourId } = useParams()

  const [tour, setTour] = useState(null)
  const [userName, setUserName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [guestSize, setGuestSize] = useState(1)
  const [bookAt, setBookAt] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchTour = async () => {
      try {
        const result = await getTourById(tourId)
        setTour(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTour()
  }, [tourId])

  const totalPrice = tour ? tour.price * Number(guestSize) : 0

  // Get tomorrow's date in YYYY-MM-DD format
  const getMinimumDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)

    const year = tomorrow.getFullYear()
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0')
    const day = String(tomorrow.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // Calculate the earliest date a guest can book
  const getAvailableStartDate = () => {
    if (!tour) return ''

    const tomorrow = getMinimumDate()
    const tourStartDate = tour.startDate.split('T')[0]

    return tourStartDate > tomorrow ? tourStartDate : tomorrow
  }

  const getAvailableEndDate = () => {
    if (!tour) return ''

    return tour.endDate.split('T')[0]
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    // Validate booking date
    if (
      !bookAt ||
      bookAt < getAvailableStartDate() ||
      bookAt > getAvailableEndDate()
    ) {
      setError('Please select a valid date within the tour availability period.')
      return
    }

    try {
      setSubmitting(true)

      const bookingData = {
        userName,
        userEmail,
        tour: tourId,
        guestSize: Number(guestSize),
        bookAt: new Date(`${bookAt}T12:00:00`).toISOString()
      }

      const result = await createBooking(bookingData)

      setSuccess(result.message || 'Booking created successfully!')

      setUserName('')
      setUserEmail('')
      setGuestSize(1)
      setBookAt('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <p className={styles.bookingMessage}>Loading booking details...</p>
  }

  if (!tour) {
    return <p className={styles.bookingMessage}>Tour not found.</p>
  }

  return (
    <main className={styles.bookingPage}>
      <div className={styles.bookingContainer}>

        <section className={styles.bookingFormSection}>
          <h1>Confirm Your Booking</h1>

          <div className={styles.bookingTourInfo}>
            <h2>{tour.title}</h2>
            <p>{tour.city}</p>
            <p>Rs. {tour.price.toLocaleString()} per guest</p>
          </div>

          <form className={styles.bookingForm} onSubmit={handleSubmit}>

            <div className={styles.formGroup}>
              <label htmlFor="userName">Full Name</label>
              <input
                id="userName"
                type="text"
                value={userName}
                onChange={(e) =>
                  setUserName(e.target.value.replace(/[^\p{L}\s]/gu, ''))
                }
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="userEmail">Email Address</label>
              <input
                id="userEmail"
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="guestSize">Number of Guests</label>
              <input
                id="guestSize"
                type="number"
                min="1"
                max={tour.maxGroupSize}
                step="1"
                value={guestSize}
                onChange={(e) => {
                  const value = e.target.value

                  if (
                    value === '' ||
                    (/^\d+$/.test(value) &&
                      Number(value) >= 1 &&
                      Number(value) <= tour.maxGroupSize)
                  ) {
                    setGuestSize(value)
                  }
                }}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="bookAt">Booking Date</label>
              <input
                id="bookAt"
                type="date"
                min={getAvailableStartDate()}
                max={getAvailableEndDate()}
                value={bookAt}
                onChange={(e) => setBookAt(e.target.value)}
                required
              />
            </div>

            <div className={styles.totalPrice}>
              <span>Total Price</span>
              <strong>Rs. {totalPrice.toLocaleString()}</strong>
            </div>

            {error && <p className={styles.errorMessage}>{error}</p>}
            {success && <p className={styles.successMessage}>{success}</p>}

            <button
              type="submit"
              className={styles.bookButton}
              disabled={
                submitting ||
                getAvailableStartDate() > getAvailableEndDate()
              }
            >
              {submitting ? 'Submitting...' : 'Confirm Booking'}
            </button>

          </form>
        </section>

        <div className={styles.bookingImage}>
          <img src={tour.photo} alt={tour.title} />
        </div>

      </div>
    </main>
  )
}

export default Booking