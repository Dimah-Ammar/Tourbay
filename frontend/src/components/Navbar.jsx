import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from '../styles/Navbar.module.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => {
    setMenuOpen(false)
  }

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo} onClick={closeMenu}>
        <span>Tour</span>bay
      </Link>

      <button
        className={styles.menuButton}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <div className={`${styles.navLinks} ${menuOpen ? styles.showMenu : ''}`}>
        <Link to="/add-tour" onClick={closeMenu}>Add Tour</Link>
        <Link to="/tours" onClick={closeMenu}>Book Tour</Link>
        <Link to="/my-bookings" onClick={closeMenu}>My Tours</Link>
      </div>

      <Link
        to="/tours"
        className={styles.exploreButton}
        onClick={closeMenu}
      >
        Explore Now
      </Link>
    </nav>
  )
}

export default Navbar