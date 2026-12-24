
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getTours, deleteTour } from '../services/tourService'
import styles from '../styles/CreatedTours.module.css'

function CreatedTours() {
    const [tours, setTours] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [deletingId, setDeletingId] = useState(null)

    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [selectedTourId, setSelectedTourId] = useState(null)

    const fetchTours = async () => {
        try {
            setError('')
            const result = await getTours()
            setTours(result.data || [])
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTours()
    }, [])

    const confirmDelete = (tourId) => {
        setSelectedTourId(tourId)
        setShowDeleteModal(true)
    }

    const handleDelete = async () => {
        if (!selectedTourId) return

        setDeletingId(selectedTourId)
        setError('')

        try {
            await deleteTour(selectedTourId)

            setTours((prev) =>
                prev.filter((tour) => tour._id !== selectedTourId)
            )

            setShowDeleteModal(false)
            setSelectedTourId(null)
        } catch (err) {
            setError(err.message)
        } finally {
            setDeletingId(null)
        }
    }

    const cancelDelete = () => {
        setShowDeleteModal(false)
        setSelectedTourId(null)
    }

    if (loading) {
        return (
            <div className={styles.createdTours}>
                <p>Loading created tours...</p>
            </div>
        )
    }

    return (
        <div className={styles.createdTours}>
            <div className={styles.container}>
                <div className={styles.pageHeader}>
                    <div>
                        <h1>Created Tours</h1>
                        <p>Manage the tours you have created.</p>
                    </div>

                    <Link to="/add-tour" className={styles.addButton}>
                        + Add New Tour
                    </Link>
                </div>

                {error && (
                    <p className={styles.errorMessage}>{error}</p>
                )}

                <p className={styles.totalTours}>
                    Total created tours: {tours.length}
                </p>

                {tours.length === 0 ? (
                    <div className={styles.emptyMessage}>
                        <h2>No Tours Created Yet</h2>
                        <p>Start by adding your first tour.</p>
                        <Link to="/add-tour" className={styles.addButton}>
                            Add New Tour
                        </Link>
                    </div>
                ) : (
                    <div className={styles.tourGrid}>
                        {tours.map((tour) => (
                            <div className={styles.tourCard} key={tour._id}>
                                <img
                                    src={tour.photo}
                                    alt={tour.title}
                                    className={styles.tourImage}
                                />

                                <div className={styles.tourInfo}>
                                    <h2>{tour.title}</h2>

                                    <p className={styles.location}>
                                        {tour.city}
                                        {tour.country && `, ${tour.country}`}
                                    </p>

                                    <p className={styles.price}>
                                        Rs. {Number(tour.price).toLocaleString()}
                                    </p>

                                    <p className={styles.duration}>
                                        {tour.duration} days
                                    </p>

                                    <div className={styles.actions}>
                                        <Link
                                            to={`/tours/${tour._id}`}
                                            className={styles.viewButton}
                                        >
                                            View
                                        </Link>

                                        <Link
                                            to={`/edit-tour/${tour._id}`}
                                            className={styles.editButton}
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            className={styles.deleteButton}
                                            onClick={() => confirmDelete(tour._id)}
                                            disabled={deletingId === tour._id}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showDeleteModal && (
                <div className={styles.modalOverlay}>
                    <div className={styles.deleteModal}>
                        <div className={styles.deleteIcon}>
                            !
                        </div>

                        <h2>Delete Tour?</h2>

                        <p>
                            Are you sure you want to delete this tour?
                            This action cannot be undone.
                        </p>

                        <div className={styles.modalActions}>
                            <button
                                className={styles.cancelButton}
                                onClick={cancelDelete}
                                disabled={deletingId !== null}
                            >
                                Cancel
                            </button>

                            <button
                                className={styles.confirmDeleteButton}
                                onClick={handleDelete}
                                disabled={deletingId !== null}
                            >
                                {deletingId !== null
                                    ? 'Deleting...'
                                    : 'Yes, Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CreatedTours
