import styles from '../styles/Tours.module.css'
import exploreImage from '../assets/explore.webp'
import { useState, useRef, useEffect } from 'react'
import { getTours } from '../services/tourService'
import { Link } from 'react-router-dom'

function Tours() {
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const [priceOpen, setPriceOpen] = useState(false)
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [priceError, setPriceError] = useState('')

  const [location, setLocation] = useState('')
  const [locationOpen, setLocationOpen] = useState(false)

  // Search states
  const [tours, setTours] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [hasSearched, setHasSearched] = useState(false)

  // Dropdown references
  const locationRef = useRef(null)
  const calendarRef = useRef(null)
  const priceRef = useRef(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        locationRef.current &&
        !locationRef.current.contains(event.target)
      ) {
        setLocationOpen(false)
      }

      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target)
      ) {
        setCalendarOpen(false)
      }

      if (
        priceRef.current &&
        !priceRef.current.contains(event.target)
      ) {
        setPriceOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const destinations = [
    'Hunza',
    'Skardu',
    'Murree',
    'Naran',
    'Swat'
  ]

  const filteredDestinations = destinations.filter(destination =>
    destination.toLowerCase().includes(location.toLowerCase())
  )

  const getMonthDays = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDay = new Date(year, month, 1).getDay()
    const totalDays = new Date(year, month + 1, 0).getDate()

    return {
      firstDay,
      totalDays
    }
  }

  const changeMonth = (amount) => {
    setCurrentMonth(new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + amount,
      1
    ))
  }

  // Search tours using selected filters
  const handleSearch = async () => {
    if (
      minPrice !== '' &&
      maxPrice !== '' &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setPriceError('Minimum price cannot exceed maximum price')
      return
    }

    setPriceError('')
    setSearchError('')
    setLoading(true)
    setHasSearched(true)

    const filters = {
      location: location.trim(),
      minPrice,
      maxPrice
    }

    if (selectedDate) {
      const year = selectedDate.getFullYear()
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0')
      const day = String(selectedDate.getDate()).padStart(2, '0')

      const formattedDate = `${year}-${month}-${day}`

      filters.startDate = formattedDate
      filters.endDate = formattedDate
    }

    try {
      const result = await getTours(filters)

      setTours(result.data || [])
    } catch (error) {
      setTours([])
      setSearchError(error.message || 'Unable to fetch tours')
    } finally {
      setLoading(false)
    }
  }

  const renderMonth = (date) => {
    const { firstDay, totalDays } = getMonthDays(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return (
      <div className={styles.calendarMonth}>
        <h4>
          {date.toLocaleString('default', {
            month: 'long',
            year: 'numeric'
          })}
        </h4>

        <div className={styles.calendarDays}>
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <span key={day}>{day}</span>
          ))}

          {Array.from({ length: firstDay }).map((_, index) => (
            <span key={`empty-${index}`}></span>
          ))}

          {Array.from({ length: totalDays }, (_, index) => (
            <button
              key={index + 1}
              type="button"
              disabled={
                new Date(
                  date.getFullYear(),
                  date.getMonth(),
                  index + 1
                ) < today
              }
              className={
                selectedDate &&
                selectedDate.toDateString() ===
                new Date(
                  date.getFullYear(),
                  date.getMonth(),
                  index + 1
                ).toDateString()
                  ? styles.selectedDay
                  : ''
              }
              onClick={() => {
                setSelectedDate(
                  new Date(
                    date.getFullYear(),
                    date.getMonth(),
                    index + 1
                  )
                )
                setCalendarOpen(false)
              }}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <main className={styles.tours}>
      <section
        className={styles.exploreHero}
        style={{ backgroundImage: `url(${exploreImage})` }}
      >
        <div className={styles.searchPanel}>
          {/* Location */}
          <div className={styles.searchField} ref={locationRef}>
            <label>Location</label>

            <input
              type="text"
              placeholder="Where are you going?"
              value={location}
              onChange={(event) => {
                setLocation(event.target.value)
                setLocationOpen(true)
              }}
              onFocus={() => setLocationOpen(true)}
            />

            {locationOpen && location.trim() !== '' && (
              <div className={styles.locationDropdown}>
                {filteredDestinations.length > 0 ? (
                  filteredDestinations.map(destination => (
                    <button
                      type="button"
                      key={destination}
                      onClick={() => {
                        setLocation(destination)
                        setLocationOpen(false)
                      }}
                    >
                      {destination}
                    </button>
                  ))
                ) : (
                  <p>No destinations found</p>
                )}
              </div>
            )}
          </div>

          {/* Calendar */}
          <div className={styles.searchField} ref={calendarRef}>
            <label>Choose Date</label>

            <input
              type="text"
              placeholder="Select your dates"
              value={
                selectedDate
                  ? selectedDate.toLocaleDateString()
                  : ''
              }
              readOnly
              onClick={() => setCalendarOpen(!calendarOpen)}
            />

            {calendarOpen && (
              <div className={styles.calendar}>
                <div className={styles.calendarHeader}>
                  <button
                    type="button"
                    onClick={() => changeMonth(-1)}
                  >
                    ❮
                  </button>

                  <button
                    type="button"
                    onClick={() => changeMonth(1)}
                  >
                    ❯
                  </button>
                </div>

                <div className={styles.calendarMonths}>
                  {renderMonth(currentMonth)}
                </div>
              </div>
            )}
          </div>

          {/* Price Range */}
          <div className={styles.searchField} ref={priceRef}>
            <label>Price Range</label>

            <input
              type="text"
              placeholder="Select price range"
              value={
                minPrice || maxPrice
                  ? `${minPrice || '0'} - ${maxPrice || 'Any'}`
                  : ''
              }
              readOnly
              onClick={() => {
                setPriceOpen(!priceOpen)
                setPriceError('')
              }}
            />

            {priceOpen && (
              <div className={styles.priceDropdown}>
                <h3>Select Price Range</h3>

                <div className={styles.priceInputs}>
                  <input
                    type="number"
                    min="0"
                    placeholder="Min Price"
                    value={minPrice}
                    onChange={(event) => {
                      if (
                        event.target.value === '' ||
                        Number(event.target.value) >= 0
                      ) {
                        setMinPrice(event.target.value)
                        setPriceError('')
                      }
                    }}
                  />

                  <input
                    type="number"
                    min="0"
                    placeholder="Max Price"
                    value={maxPrice}
                    onChange={(event) => {
                      if (
                        event.target.value === '' ||
                        Number(event.target.value) >= 0
                      ) {
                        setMaxPrice(event.target.value)
                        setPriceError('')
                      }
                    }}
                  />
                </div>

                {priceError && (
                  <p className={styles.priceError}>
                    {priceError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (
                      minPrice !== '' &&
                      maxPrice !== '' &&
                      Number(minPrice) > Number(maxPrice)
                    ) {
                      setPriceError(
                        'Minimum price cannot exceed maximum price'
                      )
                      return
                    }

                    setPriceError('')
                    setPriceOpen(false)
                  }}
                >
                  Apply
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMinPrice('')
                    setMaxPrice('')
                    setPriceError('')
                  }}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          {/* Search Button */}
          <button
            className={styles.searchButton}
            type="button"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </section>

      {/* Search Results */}
      {hasSearched && (
        <section className={styles.searchResults}>
          <h2>Search Results</h2>

          {loading && (
            <p className={styles.resultsMessage}>
              Loading tours...
            </p>
          )}

          {searchError && (
            <p className={styles.resultsMessage}>
              {searchError}
            </p>
          )}

          {!loading && !searchError && tours.length === 0 && (
            <p className={styles.resultsMessage}>
              No tours found matching your search.
            </p>
          )}

          {!loading && !searchError && tours.length > 0 && (
            <div className={styles.resultsGrid}>
              {tours.map(tour => (
                <div className={styles.resultCard} key={tour._id}>
                  {tour.photo && (
                    <img
                      className={styles.resultImage}
                      src={tour.photo}
                      alt={tour.title}
                    />
                  )}

                  <div className={styles.resultContent}>
                    <h3>{tour.title}</h3>

                    <p>Location: {tour.city}</p>

                    <p className={styles.resultPrice}>
                      Rs. {tour.price}
                    </p>

                    <p>{tour.desc}</p>

                    <Link
                      to={`/tours/${tour._id}`}
                      className={styles.viewDetailsButton}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Popular Destinations */}
      <section className={styles.popularDestinations}>
        <h2>Popular Destinations</h2>

        <div className={styles.destinationList}>
          <button>Hunza</button>
          <button>Skardu</button>
          <button>Murree</button>
          <button>Naran</button>
          <button>Swat</button>
        </div>
      </section>
    </main>
  )
}

export default Tours

