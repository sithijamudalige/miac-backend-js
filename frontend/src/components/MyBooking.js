import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Container, Row, Col, Card, Badge, Alert, Spinner, Button } from 'react-bootstrap';

const MyBookings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get user from localStorage
    const stored = JSON.parse(localStorage.getItem("user"));
    if (!stored) {
      navigate('/login');
      return;
    }
    setUser(stored);
    fetchMyBookings(stored.id);
  }, [navigate]);

  const fetchMyBookings = async (userId) => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:4000/api/admin/bookings');
      const allBookings = response.data.bookings || [];
      
      // Filter bookings for current user
      const userBookings = allBookings.filter(booking => 
        booking.user_id === userId
      );
      
      // Sort by created_at descending (newest first)
      userBookings.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      setBookings(userBookings);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      setError("Failed to load your bookings");
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'pending': { bg: 'warning', icon: 'clock-history', text: 'Pending' },
      'confirmed': { bg: 'success', icon: 'check-circle-fill', text: 'Confirmed' },
      'cancelled': { bg: 'danger', icon: 'x-circle-fill', text: 'Cancelled' },
      'completed': { bg: 'info', icon: 'check-all', text: 'Completed' }
    };
    
    const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
    
    return (
      <Badge bg={config.bg} className="p-2">
        <i className={`bi bi-${config.icon} me-1`}></i>
        {config.text}
      </Badge>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const calculateNights = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await axios.patch(`http://localhost:4000/api/admin/bookings/${bookingId}/status`, {
        status: 'cancelled'
      });
      
      alert('Booking cancelled successfully');
      fetchMyBookings(user.id); // Refresh bookings
    } catch (err) {
      console.error("Error cancelling booking:", err);
      alert('Failed to cancel booking. Please try again.');
    }
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <Spinner animation="border" role="status" variant="primary">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
          <p className="mt-3">Loading your bookings...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row>
        <Col lg={10} className="mx-auto">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="text-primary mb-0">
              <i className="bi bi-calendar-check-fill"></i> My Bookings
            </h2>
            <Button variant="outline-secondary" onClick={() => navigate('/dashboard')}>
              <i className="bi bi-arrow-left"></i> Back to Dashboard
            </Button>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* User Info Card */}
          <Card className="mb-4 shadow-sm border-primary">
            <Card.Body className="bg-light">
              <Row className="align-items-center">
                <Col md={8}>
                  <h5 className="mb-1 text-primary">
                    <i className="bi bi-person-circle"></i> {user?.username || user?.name || 'Guest'}
                  </h5>
                  <p className="mb-0 text-muted">
                    <i className="bi bi-envelope"></i> {user?.email}
                  </p>
                </Col>
                <Col md={4} className="text-end">
                  <h6 className="mb-0 text-muted">Total Bookings</h6>
                  <h2 className="mb-0 text-primary">{bookings.length}</h2>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Bookings List */}
          {bookings.length === 0 ? (
            <Card className="shadow-sm">
              <Card.Body className="text-center py-5">
                <i className="bi bi-calendar-x" style={{ fontSize: '4rem', color: '#ccc' }}></i>
                <h4 className="mt-3 text-muted">No Bookings Yet</h4>
                <p className="text-muted">You haven't made any bookings yet.</p>
                <Button variant="primary" onClick={() => navigate('/dashboard')}>
                  <i className="bi bi-search"></i> Browse Available Rooms
                </Button>
              </Card.Body>
            </Card>
          ) : (
            <div className="row g-4">
              {bookings.map((booking) => {
                const nights = calculateNights(booking.check_in_date, booking.check_out_date);
                const isPast = new Date(booking.check_out_date) < new Date();
                const isUpcoming = new Date(booking.check_in_date) > new Date();
                
                return (
                  <div key={booking.booking_id} className="col-12">
                    <Card className="shadow-sm h-100 hover-card">
                      <Card.Header className="bg-primary text-white d-flex justify-content-between align-items-center">
                        <div>
                          <h5 className="mb-0">
                            <i className="bi bi-door-closed-fill me-2"></i>
                            {booking.room_name || `Room ${booking.room_id}`}
                          </h5>
                          <small>Booking ID: #{booking.booking_id}</small>
                        </div>
                        {getStatusBadge(booking.status)}
                      </Card.Header>
                      
                      <Card.Body>
                        <Row>
                          {/* Booking Details */}
                          <Col md={6}>
                            <h6 className="text-primary mb-3">
                              <i className="bi bi-info-circle"></i> Booking Details
                            </h6>
                            
                            <div className="mb-2">
                              <strong>Check-in:</strong>
                              <div className="ms-3">
                                <i className="bi bi-calendar-event text-success"></i> {formatDate(booking.check_in_date)}
                                {booking.check_in_time && (
                                  <span className="ms-2">
                                    <i className="bi bi-clock"></i> {booking.check_in_time}
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="mb-2">
                              <strong>Check-out:</strong>
                              <div className="ms-3">
                                <i className="bi bi-calendar-event text-danger"></i> {formatDate(booking.check_out_date)}
                                {booking.check_out_time && (
                                  <span className="ms-2">
                                    <i className="bi bi-clock"></i> {booking.check_out_time}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="mb-2">
                              <strong>Duration:</strong>
                              <Badge bg="info" className="ms-2">
                                {nights} night{nights !== 1 ? 's' : ''}
                              </Badge>
                            </div>

                            <div className="mb-2">
                              <strong>Guests:</strong>
                              <Badge bg="secondary" className="ms-2">
                                <i className="bi bi-people-fill"></i> {booking.guests || 1}
                              </Badge>
                            </div>
                          </Col>

                          {/* Contact & Payment Info */}
                          <Col md={6}>
                            <h6 className="text-primary mb-3">
                              <i className="bi bi-credit-card"></i> Payment & Contact
                            </h6>
                            
                            <div className="mb-2">
                              <strong>Total Price:</strong>
                              <div className="ms-3">
                                <span className="text-success fw-bold fs-5">
                                  ${parseFloat(booking.total_price || 0).toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <div className="mb-2">
                              <strong>Contact Number:</strong>
                              <div className="ms-3">
                                <i className="bi bi-telephone-fill text-primary"></i> {booking.contact_number || 'N/A'}
                              </div>
                            </div>

                            <div className="mb-2">
                              <strong>Booked on:</strong>
                              <div className="ms-3 small text-muted">
                                {formatDateTime(booking.created_at)}
                              </div>
                            </div>

                            {booking.special_request && (
                              <div className="mt-3">
                                <strong>Special Request:</strong>
                                <div className="ms-3 p-2 bg-light rounded small">
                                  {booking.special_request}
                                </div>
                              </div>
                            )}
                          </Col>
                        </Row>

                        {/* Status Tags */}
                        <div className="mt-3 d-flex gap-2 flex-wrap">
                          {isUpcoming && booking.status !== 'cancelled' && (
                            <Badge bg="primary" className="p-2">
                              <i className="bi bi-hourglass-split"></i> Upcoming
                            </Badge>
                          )}
                          {isPast && booking.status !== 'cancelled' && (
                            <Badge bg="secondary" className="p-2">
                              <i className="bi bi-clock-history"></i> Past Booking
                            </Badge>
                          )}
                          {!isPast && !isUpcoming && booking.status !== 'cancelled' && (
                            <Badge bg="success" className="p-2">
                              <i className="bi bi-house-check"></i> Currently Staying
                            </Badge>
                          )}
                        </div>
                      </Card.Body>

                      <Card.Footer className="bg-light">
                        <div className="d-flex justify-content-between align-items-center">
                          <small className="text-muted">
                            Last updated: {formatDateTime(booking.updated_at || booking.created_at)}
                          </small>
                          
                          {booking.status === 'pending' && isUpcoming && (
                            <Button 
                              variant="outline-danger" 
                              size="sm"
                              onClick={() => handleCancelBooking(booking.booking_id)}
                            >
                              <i className="bi bi-x-circle"></i> Cancel Booking
                            </Button>
                          )}
                        </div>
                      </Card.Footer>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}
        </Col>
      </Row>

      <style>{`
        .hover-card {
          transition: all 0.3s ease;
        }
        .hover-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 16px rgba(0,0,0,0.15) !important;
        }
      `}</style>
    </Container>
  );
};

export default MyBookings;