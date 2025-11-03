import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';

const EditRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    room_id: '',
    room_name: '',
    description: '',
    price: '',
    capacity: ''
  });

  const [photos, setPhotos] = useState([]);
  const [existingPhotos, setExistingPhotos] = useState([]);

  const fetchRoomData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/admin/rooms/${id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch room data');
      }
      
      const data = await response.json();
      const room = data.room;
      
      setFormData({
        room_id: room.room_id || '',
        room_name: room.room_name || '',
        description: room.description || '',
        price: room.price || '',
        capacity: room.capacity || ''
      });

      // Parse photos JSON
      if (room.photos) {
        try {
          const photosArray = JSON.parse(room.photos);
          setExistingPhotos(photosArray);
        } catch (e) {
          console.error('Error parsing photos:', e);
          setExistingPhotos([]);
        }
      }
      
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to load room data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setPhotos(selectedFiles);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // Append text fields
      formDataToSend.append('room_id', formData.room_id);
      formDataToSend.append('room_name', formData.room_name);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('capacity', formData.capacity);

      // Append multiple photos
      photos.forEach((photo) => {
        formDataToSend.append('photos', photo);
      });

      const response = await fetch(`http://localhost:4000/api/admin/rooms/${id}`, {
        method: 'PUT',
        body: formDataToSend
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update room');
      }

      setSuccess('Room updated successfully!');
      setTimeout(() => {
        navigate('/admin/rooms');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to update room');
    } finally {
      setSubmitting(false);
    }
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

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={10} lg={8}>
          <Card>
            <Card.Header className="bg-primary text-white">
              <h4 className="mb-0">Edit Room</h4>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
              {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Room ID <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="room_id"
                        value={formData.room_id}
                        onChange={handleChange}
                        placeholder="Enter room ID"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Room Name <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="room_name"
                        value={formData.room_name}
                        onChange={handleChange}
                        placeholder="Enter room name"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Capacity <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="number"
                        name="capacity"
                        value={formData.capacity}
                        onChange={handleChange}
                        placeholder="Enter capacity"
                        min="1"
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Price <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="Enter price"
                        min="0"
                        step="0.01"
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter room description"
                  />
                </Form.Group>

                <hr className="my-4" />
                <h5 className="mb-3">Room Photos</h5>

                {existingPhotos.length > 0 && (
                  <div className="mb-3">
                    <small className="text-muted d-block mb-2">Current Photos:</small>
                    <Row>
                      {existingPhotos.map((photo, index) => (
                        <Col md={4} key={index} className="mb-3">
                          <img 
                            src={`http://localhost:4000/${photo}`} 
                            alt={`Room ${index + 1}`}
                            style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                            className="rounded"
                          />
                        </Col>
                      ))}
                    </Row>
                  </div>
                )}

                <Form.Group className="mb-3">
                  <Form.Label>Upload New Photos (optional)</Form.Label>
                  <Form.Control
                    type="file"
                    name="photos"
                    onChange={handleFileChange}
                    accept="image/*"
                    multiple
                  />
                  <Form.Text className="text-muted">
                    You can select multiple photos (up to 10). New photos will replace existing ones.
                  </Form.Text>
                </Form.Group>

                <div className="d-flex gap-2 mt-4">
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={submitting}
                    className="flex-grow-1"
                  >
                    {submitting ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Updating...
                      </>
                    ) : (
                      'Update Room'
                    )}
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => navigate('/admin/rooms')}
                    disabled={submitting}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default EditRoom;