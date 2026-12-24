
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getTourById, updateTour } from '../services/tourService'
import styles from '../styles/EditTour.module.css'

function EditTour() {
    const { id } = useParams()
    const navigate = useNavigate()

    const today = new Date()
    const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0')
    ].join('-')

    const [formData, setFormData] = useState({
        title: '',
        city: '',
        country: '',
        address: '',
        distance: '',
        startDate: '',
        endDate: '',
        departure: '',
        arrival: '',
        photo: '',
        photos: '',
        desc: '',
        price: '',
        maxGroupSize: '',
        featured: false
    })

    const [facilities, setFacilities] = useState('')
    const [itinerary, setItinerary] = useState([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Load existing tour details
    useEffect(() => {
        const fetchTour = async () => {
            try {
                const result = await getTourById(id)
                const tour = result.data

                if (!tour) {
                    throw new Error('Tour not found')
                }

                setFormData({
                    title: tour.title || '',
                    city: tour.city || '',
                    country: tour.country || '',
                    address: tour.address || '',
                    distance: tour.distance ?? '',
                    startDate: tour.startDate
                        ? new Date(tour.startDate).toISOString().slice(0, 10)
                        : '',
                    endDate: tour.endDate
                        ? new Date(tour.endDate).toISOString().slice(0, 10)
                        : '',
                    departure: tour.departure || '',
                    arrival: tour.arrival || '',
                    photo: tour.photo || '',
                    photos: Array.isArray(tour.photos)
                        ? tour.photos.join('\n')
                        : '',
                    desc: tour.desc || '',
                    price: tour.price ?? '',
                    maxGroupSize: tour.maxGroupSize ?? '',
                    featured: tour.featured || false
                })

                setFacilities(
                    Array.isArray(tour.facilities)
                        ? tour.facilities.join(', ')
                        : ''
                )

                setItinerary(
                    Array.isArray(tour.itinerary) && tour.itinerary.length
                        ? tour.itinerary
                        : [{ day: 1, title: '', desc: '' }]
                )
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchTour()
    }, [id])

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        if (
            ['distance', 'price', 'maxGroupSize'].includes(name) &&
            Number(value) < 0
        ) {
            return
        }

        setFormData((prev) => {
            const updatedData = {
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            }

            if (
                name === 'startDate' &&
                prev.endDate &&
                prev.endDate < value
            ) {
                updatedData.endDate = ''
            }

            return updatedData
        })
    }

    // Calculate inclusive duration
    const duration = formData.startDate && formData.endDate
        ? Math.round(
            (new Date(`${formData.endDate}T00:00:00`) -
                new Date(`${formData.startDate}T00:00:00`)) /
            (1000 * 60 * 60 * 24)
        ) + 1
        : 0

    const addItineraryDay = () => {
        setItinerary((prev) => [
            ...prev,
            {
                day: prev.length + 1,
                title: '',
                desc: ''
            }
        ])
    }

    const handleItineraryChange = (index, field, value) => {
        setItinerary((prev) =>
            prev.map((item, i) =>
                i === index ? { ...item, [field]: value } : item
            )
        )
    }

    const removeItineraryDay = (index) => {
        setItinerary((prev) =>
            prev
                .filter((_, i) => i !== index)
                .map((item, i) => ({
                    ...item,
                    day: i + 1
                }))
        )
    }

    const isValidImageUrl = (value) => {
        try {
            const url = new URL(value.trim())
            return url.protocol === 'http:' || url.protocol === 'https:'
        } catch {
            return false
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (
            formData.distance === '' ||
            !Number.isFinite(Number(formData.distance)) ||
            Number(formData.distance) < 0
        ) {
            setError('Distance must be a valid non-negative number.')
            return
        }

        if (
            formData.price === '' ||
            !Number.isFinite(Number(formData.price)) ||
            Number(formData.price) < 0
        ) {
            setError('Price must be a valid non-negative number.')
            return
        }

        if (
            formData.maxGroupSize === '' ||
            !Number.isInteger(Number(formData.maxGroupSize)) ||
            Number(formData.maxGroupSize) < 1
        ) {
            setError('Maximum group size must be a whole number greater than 0.')
            return
        }

        if (!formData.photo.trim() || !isValidImageUrl(formData.photo)) {
            setError('Please provide a valid main photo URL.')
            return
        }

        const additionalPhotos = formData.photos
            .split('\n')
            .map((item) => item.trim())
            .filter(Boolean)

        if (additionalPhotos.some((url) => !isValidImageUrl(url))) {
            setError('One or more additional photo URLs are invalid.')
            return
        }

        if (!formData.startDate || formData.startDate < todayString) {
            setError('Tour start date cannot be in the past.')
            return
        }

        if (!formData.endDate || formData.endDate < formData.startDate) {
            setError('End date must be on or after the start date.')
            return
        }

        if (duration < 1) {
            setError('Please select valid tour dates.')
            return
        }

        if (itinerary.length !== duration) {
            setError(`Please add exactly ${duration} itinerary days.`)
            return
        }

        if (
            itinerary.some(
                (item) => !item.title.trim() || !item.desc.trim()
            )
        ) {
            setError('Please complete every itinerary day.')
            return
        }

        const tourData = {
            ...formData,
            photo: formData.photo.trim(),
            distance: Number(formData.distance),
            duration,
            price: Number(formData.price),
            maxGroupSize: Number(formData.maxGroupSize),
            facilities: facilities
                .split(',')
                .map((item) => item.trim())
                .filter(Boolean),
            itinerary,
            photos: additionalPhotos
        }

        setSaving(true)

        try {
            await updateTour(id, tourData)

            setSuccess('Tour updated successfully!')

            setTimeout(() => {
                navigate(`/tours/${id}`)
            }, 1200)
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className={styles.addTour}>
                <div className={styles.formContainer}>
                    <p>Loading tour details...</p>
                </div>
            </div>
        )
    }

    return (
        <div className={styles.addTour}>
            <div className={styles.formContainer}>
                <h1>Edit Tour</h1>

                <p className={styles.subtitle}>
                    Update the details of your existing tour.
                </p>

                {error && (
                    <p className={styles.errorMessage}>{error}</p>
                )}

                {success && (
                    <p className={styles.successMessage}>{success}</p>
                )}

                <form onSubmit={handleSubmit}>
                    <h2>Basic Information</h2>

                    <div className={styles.formGrid}>
                        {[
                            ['title', 'Tour Title'],
                            ['city', 'City'],
                            ['country', 'Country'],
                            ['address', 'Address']
                        ].map(([name, label]) => (
                            <div className={styles.formGroup} key={name}>
                                <label>{label} *</label>
                                <input
                                    type="text"
                                    name={name}
                                    value={formData[name]}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        ))}

                        <div className={styles.formGroup}>
                            <label>Distance (km) *</label>
                            <input
                                type="number"
                                name="distance"
                                min="0"
                                step="1"
                                value={formData.distance}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Price (Rs.) *</label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                step="1"
                                value={formData.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Maximum Group Size *</label>
                            <input
                                type="number"
                                name="maxGroupSize"
                                min="1"
                                step="1"
                                value={formData.maxGroupSize}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <h2>Travel Details</h2>

                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label>Start Date *</label>
                            <input
                                type="date"
                                name="startDate"
                                min={todayString}
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>End Date *</label>
                            <input
                                type="date"
                                name="endDate"
                                min={formData.startDate || todayString}
                                value={formData.endDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Duration</label>
                            <input
                                type="text"
                                value={duration > 0 ? `${duration} days` : ''}
                                placeholder="Calculated automatically"
                                readOnly
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Departure *</label>
                            <input
                                type="text"
                                name="departure"
                                value={formData.departure}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label>Arrival *</label>
                            <input
                                type="text"
                                name="arrival"
                                value={formData.arrival}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <h2>Tour Description</h2>

                    <div className={styles.formGroup}>
                        <label>Description *</label>
                        <textarea
                            name="desc"
                            rows="5"
                            value={formData.desc}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <h2>Tour Images</h2>

                    <div className={styles.formGroup}>
                        <label>Main Photo URL *</label>
                        <input
                            type="url"
                            name="photo"
                            value={formData.photo}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Additional Photo URLs</label>
                        <textarea
                            name="photos"
                            rows="4"
                            value={formData.photos}
                            onChange={handleChange}
                            placeholder="Enter one image URL per line"
                        />
                    </div>

                    <h2>Facilities</h2>

                    <div className={styles.formGroup}>
                        <label>Facilities</label>
                        <textarea
                            rows="3"
                            value={facilities}
                            onChange={(e) => setFacilities(e.target.value)}
                        />
                        <small>Separate facilities with commas.</small>
                    </div>

                    <h2>Tour Itinerary</h2>

                    {itinerary.map((item, index) => (
                        <div className={styles.itineraryCard} key={index}>
                            <div className={styles.itineraryHeader}>
                                <h3>Day {item.day}</h3>

                                {itinerary.length > 1 && (
                                    <button
                                        type="button"
                                        className={styles.removeButton}
                                        onClick={() => removeItineraryDay(index)}
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>

                            <div className={styles.formGroup}>
                                <label>Day Title *</label>
                                <input
                                    type="text"
                                    value={item.title}
                                    onChange={(e) =>
                                        handleItineraryChange(
                                            index,
                                            'title',
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label>Day Description *</label>
                                <textarea
                                    rows="3"
                                    value={item.desc}
                                    onChange={(e) =>
                                        handleItineraryChange(
                                            index,
                                            'desc',
                                            e.target.value
                                        )
                                    }
                                    required
                                />
                            </div>
                        </div>
                    ))}

                    <button
                        type="button"
                        className={styles.addDayButton}
                        onClick={addItineraryDay}
                    >
                        + Add Itinerary Day
                    </button>

                    <div className={styles.featuredOption}>
                        <label>
                            <input
                                type="checkbox"
                                name="featured"
                                checked={formData.featured}
                                onChange={handleChange}
                            />
                            Mark this tour as featured
                        </label>
                    </div>

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={saving}
                    >
                        {saving ? 'Updating Tour...' : 'Update Tour'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default EditTour
