
import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getTourById } from '../services/tourService'
import { FiMapPin, FiDollarSign, FiClock, FiUsers } from 'react-icons/fi'
import styles from '../styles/TourDetails.module.css'

function TourDetails() {
  const { id } = useParams()

  const [tour, setTour] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchTour = async () => {
      try {
        const result = await getTourById(id)
        setTour(result.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchTour()
  }, [id])

  if (loading) {
    return (
      <p className={styles.detailsMessage}>
        Loading tour details...
      </p>
    )
  }

  if (error) {
    return (
      <p className={styles.detailsMessage}>
        {error}
      </p>
    )
  }

  if (!tour) {
    return (
      <p className={styles.detailsMessage}>
        Tour not found.
      </p>
    )
  }

  const galleryPhotos = [
    ...(tour.photo ? [tour.photo] : []),
    ...(Array.isArray(tour.photos) ? tour.photos : [])
  ].filter((photo, index, photos) => photos.indexOf(photo) === index)

  return (
    <main className={styles.tourDetails}>
      <div className={styles.detailsContainer}>

        <div className={styles.detailsHeader}>
          <h1>{tour.title}</h1>

          <div className={styles.detailsInfo}>
            <p>
              <FiMapPin />
              {tour.city}
            </p>

            <p>
              <FiDollarSign />
              Rs. {tour.price.toLocaleString()}
            </p>

            <p>
              <FiClock />
              {tour.duration} Days
            </p>

            <p>
              <FiUsers />
              {tour.maxGroupSize} People
            </p>
          </div>
        </div>

        {galleryPhotos.length > 0 && (
          <div className={styles.photoGallery}>
            {galleryPhotos.map((photo, index) => (
              <img
                key={`${photo}-${index}`}
                className={`${styles.galleryImage} ${
                  index === 0 ? styles.mainGalleryImage : ''
                }`}
                src={photo}
                alt={`${tour.title} - Photo ${index + 1}`}
              />
            ))}
          </div>
        )}

        <section className={styles.descriptionSection}>
          <p className={styles.detailsDescription}>
            {tour.desc}
          </p>
        </section>

        {tour.facilities && tour.facilities.length > 0 && (
          <section className={styles.includedSection}>
            <h2>What's Included</h2>

            <div className={styles.facilitiesList}>
              {tour.facilities.map((facility, index) => (
                <div
                  className={styles.facilityItem}
                  key={`${facility}-${index}`}
                >
                  <span className={styles.facilityCheck}>✓</span>
                  <span>{facility}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {tour.itinerary && tour.itinerary.length > 0 && (
          <section className={styles.itinerarySection}>
            <h2>Itinerary Schedule</h2>

            <div className={styles.itineraryList}>
              {tour.itinerary.map((item, index) => (
                <div
                  className={styles.itineraryItem}
                  key={`${item.day}-${index}`}
                >
                  <div className={styles.itineraryDay}>
                    Day {item.day}
                  </div>

                  <div className={styles.itineraryContent}>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className={styles.bookTourSection}>
          <Link
            to={`/booking/${tour._id}`}
            className={styles.bookTourButton}
          >
            Book Now
          </Link>
        </div>

      </div>
    </main>
  )
}

export default TourDetails
