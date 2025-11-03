import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner, Badge } from 'react-bootstrap';

const Booking = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  
  const [room, setRoom] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [bookedDates, setBookedDates] = useState([]);
  
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
    contactNumber: '',
    specialRequests: ''
  });

  useEffect(() => {
    // Get user from localStorage
    const stored = JSON.parse(localStorage.getItem("user"));
    if (!stored) {
      navigate('/login');
      return;
    }
    setUser(stored);

    // Fetch room details and bookings
    fetchRoomDetails();
    fetchRoomBookings();
  }, [roomId, navigate]);

  const fetchRoomDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:4000/api/admin/rooms/${roomId}`);
      setRoom(response.data.room);
      setBookingData(prev => ({ ...prev, guests: 1 }));
      setLoading(false);
    } catch (err) {
      console.error("Error fetching room:", err);
      setError("Failed to load room details");
      setLoading(false);
    }
  };

  const fetchRoomBookings = async () => {
    try {
      const response = await axios.get(`http://localhost:4000/api/admin/bookings`);
      const allBookings = response.data.bookings || [];
      
      // Filter bookings for this room and get booked date ranges
      const roomBookings = allBookings.filter(booking => 
        booking.room_id === parseInt(roomId) && 
        booking.status !== 'cancelled'
      );
      
      setBookedDates(roomBookings);
    } catch (err) {
      console.error("Error fetching bookings:", err);
    }
  };

  const parsePhotos = (photosString) => {
    if (!photosString) return [];
    try {
      return JSON.parse(photosString);
    } catch {
      return photosString.split(',').map(p => p.trim()).filter(p => p);
    }
  };

  const isDateBooked = (date) => {
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    
    return bookedDates.some(booking => {
      const checkIn = new Date(booking.check_in_date);
      const checkOut = new Date(booking.check_out_date);
      checkIn.setHours(0, 0, 0, 0);
      checkOut.setHours(0, 0, 0, 0);
      
      return checkDate >= checkIn && checkDate < checkOut;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Check if selected date is already booked
    if ((name === 'checkIn' || name === 'checkOut') && value) {
      if (isDateBooked(value)) {
        setError(`This date is already booked. Please select another date.`);
        return;
      }
    }
    
    setError('');
    setBookingData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateTotalPrice = () => {
    if (!bookingData.checkIn || !bookingData.checkOut || !room) return 0;
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    if (nights <= 0) return 0;
    return (nights * room.price).toFixed(2);
  };

  const calculateNights = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return 0;
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    return nights > 0 ? nights : 0;
  };

  const checkDateRangeAvailability = () => {
    if (!bookingData.checkIn || !bookingData.checkOut) return true;
    
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    
    // Check each day in the range
    let currentDate = new Date(checkIn);
    while (currentDate < checkOut) {
      if (isDateBooked(currentDate.toISOString().split('T')[0])) {
        return false;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validate dates
    const checkIn = new Date(bookingData.checkIn);
    const checkOut = new Date(bookingData.checkOut);
    
    if (checkOut <= checkIn) {
      setError('Check-out date must be after check-in date');
      return;
    }

    // Check if any date in the range is booked
    if (!checkDateRangeAvailability()) {
      setError('Some dates in your selected range are already booked. Please choose different dates.');
      return;
    }

    if (parseInt(bookingData.guests) > room.capacity) {
      setError(`Maximum capacity is ${room.capacity} guests`);
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post('http://localhost:4000/api/admin/bookings', {
        user_id: user.id,
        user_name: user.name || user.email,
        room_id: room.id,
        room_name: room.room_name,
        check_in_date: bookingData.checkIn,
        check_out_date: bookingData.checkOut,
        guests: bookingData.guests,
        contact_number: bookingData.contactNumber,
        special_request: bookingData.specialRequests,
        total_price: calculateTotalPrice(),
        status: 'pending'
      });

      setSuccess('Booking confirmed successfully! Redirecting to dashboard...');
      
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err) {
      console.error("Booking error:", err);
      setError(err.response?.data?.message || 'Failed to confirm booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDateRange = (checkIn, checkOut) => {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return `${new Date(checkIn).toLocaleDateString('en-US', options)} - ${new Date(checkOut).toLocaleDateString('en-US', options)}`;
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  if (!room) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">Room not found</Alert>
        <Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
      </Container>
    );
  }

  const photos = parsePhotos(room.photos);
  const mainPhoto = photos.length > 0 ? photos[0] : null;
  const nights = calculateNights();
  const totalPrice = calculateTotalPrice();

  return (
    <Container className="py-5">
      <Row>
        <Col lg={8} className="mx-auto">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="text-primary mb-0">
              <i className="bi bi-calendar-check"></i> Book Your Room
            </h2>
            <Button variant="outline-secondary" onClick={() => navigate('/dashboard')}>
              <i className="bi bi-arrow-left"></i> Back
            </Button>
          </div>

          {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          {/* Room Summary Card */}
          <Card className="mb-4 shadow-sm border-success">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">Room Details</h5>
            </Card.Header>
            <Card.Body>
              <Row className="align-items-center">
                <Col md={4}>
                  {mainPhoto ? (
                    <img 
                      src={`http://localhost:4000/${mainPhoto}`}
                      alt={room.room_name}
                      className="img-fluid rounded shadow-sm"
                      style={{ width: "100%", height: "180px", objectFit: "cover" }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://via.placeholder.com/400x180?text=No+Image";
                      }}
                    />
                  ) : (
                    <div className="bg-secondary rounded d-flex align-items-center justify-content-center" 
                         style={{ height: "180px" }}>
                      <span className="text-white fs-1">🏠</span>
                    </div>
                  )}
                </Col>
                <Col md={8}>
                  <h4 className="text-primary mb-2">{room.room_name}</h4>
                  <p className="mb-1"><strong>Room ID:</strong> <code>{room.room_id}</code></p>
                  <p className="mb-1">
                    <strong>Capacity:</strong> 
                    <span className="badge bg-info ms-2">{room.capacity} people</span>
                  </p>
                  <p className="mb-1">
                    <strong>Price per night:</strong> 
                    <span className="text-success fw-bold fs-5 ms-2">${room.price?.toFixed(2)}</span>
                  </p>
                  {room.description && (
                    <p className="small text-muted mb-0 mt-2">{room.description}</p>
                  )}
                </Col>
              </Row>

              {/* Photo Gallery */}
              {photos.length > 1 && (
                <Row className="mt-3">
                  <Col>
                    <div className="d-flex gap-2 overflow-auto">
                      {photos.slice(1, 5).map((photo, index) => (
                        <img 
                          key={index}
                          src={`http://localhost:4000/${photo}`}
                          alt={`Room view ${index + 2}`}
                          className="rounded"
                          style={{ width: "100px", height: "80px", objectFit: "cover" }}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = "none";
                          }}
                        />
                      ))}
                    </div>
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>

          {/* Current Bookings Display */}
          {bookedDates.length > 0 && (
            <Card className="mb-4 shadow-sm border-warning">
              <Card.Header className="bg-warning text-dark">
                <h6 className="mb-0">
                  <i className="bi bi-calendar-x"></i> Currently Booked Dates
                </h6>
              </Card.Header>
              <Card.Body>
                <div className="d-flex flex-wrap gap-2">
                  {bookedDates.map((booking, index) => (
                    <Badge 
                      key={index} 
                      bg={booking.status === 'confirmed' ? 'danger' : 'secondary'}
                      className="p-2"
                    >
                      <i className="bi bi-calendar-event me-1"></i>
                      {formatDateRange(booking.check_in_date, booking.check_out_date)}
                      <span className="ms-2 small">({booking.status})</span>
                    </Badge>
                  ))}
                </div>
                <Alert variant="info" className="mt-3 mb-0 small">
                  <i className="bi bi-info-circle"></i> These dates are unavailable. Please select different dates for your booking.
                </Alert>
              </Card.Body>
            </Card>
          )}

          {/* Booking Confirmation Section */}
          <Card className="shadow-sm border-primary">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">
                <i className="bi bi-telephone-fill"></i> Booking Confirmation
              </h5>
            </Card.Header>
            <Card.Body className="text-center py-5">
              <div className="mb-4">
                <i className="bi bi-phone-vibrate text-primary" style={{ fontSize: '4rem' }}></i>
              </div>
              
              <h3 className="text-primary mb-3">To Confirm Your Booking</h3>
              <p className="lead text-muted mb-4">
                Please call us directly at:
              </p>
              
              <Card className="bg-light border-0 shadow-sm mx-auto" style={{ maxWidth: '400px' }}>
                <Card.Body className="py-4">
                  <h2 className="text-success mb-0" style={{ fontSize: '2.5rem', letterSpacing: '2px' }}>
                    <i className="bi bi-telephone-forward-fill me-2"></i>
                    078 7675 866
                  </h2>
                </Card.Body>
              </Card>
              
              <Alert variant="info" className="mt-4 mx-auto" style={{ maxWidth: '500px' }}>
                <div className="d-flex align-items-start">
                  <i className="bi bi-info-circle-fill me-2 mt-1"></i>
                  <div className="text-start">
                    <strong>Important:</strong> Please have the following information ready when you call:
                    <ul className="mt-2 mb-0">
                      <li>Room name: <strong>{room.room_name}</strong></li>
                      <li>Your preferred check-in and check-out dates</li>
                      <li>Number of guests</li>
                      <li>Any special requests</li>
                    </ul>
                  </div>
                </div>
              </Alert>

              <div className="mt-4">
                <p className="text-muted mb-3">
                  <i className="bi bi-clock-fill me-2"></i>
                  Our booking team is available 24/7 to assist you
                </p>
              </div>

              <Button 
                variant="outline-secondary" 
                size="lg"
                onClick={() => navigate('/dashboard')}
                className="mt-3"
              >
                <i className="bi bi-arrow-left"></i> Back to Dashboard
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Booking;