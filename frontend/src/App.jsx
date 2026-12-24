
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Tours from './pages/Tours'
import MyBookings from './pages/MyBookings'
import Login from './pages/Login'
import Navbar from './components/Navbar'
import Register from './pages/Register'
import Footer from './components/Footer'
import TourDetails from './pages/TourDetails'
import Booking from './pages/Booking'
import AddTour from './pages/AddTour'
import EditTour from './pages/EditTour'
import CreatedTours from './pages/CreatedTours'

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tours" element={<Tours />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tours/:id" element={<TourDetails />} />
        <Route path="/booking/:tourId" element={<Booking />} />
        <Route path="/add-tour" element={<AddTour />} />
        <Route path="/edit-tour/:id" element={<EditTour />} />
        <Route path="/created-tours" element={<CreatedTours />} />
      </Routes>

      <Footer />
    </>
  )
}

export default App
