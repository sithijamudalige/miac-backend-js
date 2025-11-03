import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card, Alert, Spinner } from 'react-bootstrap';

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    age: '',
    address: '',
    contact_number: '',
    artist_type: '',
    password: ''
  });

  const [files, setFiles] = useState({
    profile_photo: null,
    id_card_front: null,
    id_card_back: null
  });

  const [existingPhotos, setExistingPhotos] = useState({
    profile_photo: '',
    id_card_front: '',
    id_card_back: ''
  });

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:4000/api/admin/users/${id}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch user data');
      }
      
      const data = await response.json();
      const user = data.user;
      
      setFormData({
        username: user.username || '',
        email: user.email || '',
        age: user.age || '',
        address: user.address || '',
        contact_number: user.contact_number || '',
        artist_type: user.artist_type || '',
        password: ''
      });

      setExistingPhotos({
        profile_photo: user.profile_photo || '',
        id_card_front: user.id_card_front || '',
        id_card_back: user.id_card_back || ''
      });
      
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to load user data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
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
    const { name, files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles[0]) {
      setFiles(prev => ({
        ...prev,
        [name]: selectedFiles[0]
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const formDataToSend = new FormData();
      
      // Append text fields
      Object.keys(formData).forEach(key => {
        if (formData[key]) {
          formDataToSend.append(key, formData[key]);
        }
      });

      // Append files if selected
      Object.keys(files).forEach(key => {
        if (files[key]) {
          formDataToSend.append(key, files[key]);
        }
      });

      const response = await fetch(`http://localhost:4000/api/admin/users/${id}`, {
        method: 'PUT',
        body: formDataToSend
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update user');
      }

      setSuccess('User updated successfully!');
      setTimeout(() => {
        navigate('/admin/users');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to update user');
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
              <h4 className="mb-0">Edit User</h4>
            </Card.Header>
            <Card.Body>
              {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
              {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Username</Form.Label>
                      <Form.Control
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="Enter username"
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter email"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Contact Number</Form.Label>
                      <Form.Control
                        type="tel"
                        name="contact_number"
                        value={formData.contact_number}
                        onChange={handleChange}
                        placeholder="Enter contact number"
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Age</Form.Label>
                      <Form.Control
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        placeholder="Enter age"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter address"
                  />
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Artist Type</Form.Label>
                      <Form.Control
                        type="text"
                        name="artist_type"
                        value={formData.artist_type}
                        onChange={handleChange}
                        placeholder="Enter artist type"
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>New Password (leave blank to keep current)</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter new password"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <hr className="my-4" />
                <h5 className="mb-3">Photo Uploads</h5>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>Profile Photo</Form.Label>
                      <Form.Control
                        type="file"
                        name="profile_photo"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      {existingPhotos.profile_photo && (
                        <div className="mt-2">
                          <small className="text-muted">Current: </small>
                          <img 
                            src={`http://localhost:400/${existingPhotos.profile_photo}`} 
                            alt="Profile" 
                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                            className="rounded mt-1"
                          />
                        </div>
                      )}
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>ID Card Front</Form.Label>
                      <Form.Control
                        type="file"
                        name="id_card_front"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      {existingPhotos.id_card_front && (
                        <div className="mt-2">
                          <small className="text-muted">Current: </small>
                          <img 
                            src={`http://localhost:5000/${existingPhotos.id_card_front}`} 
                            alt="ID Front" 
                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                            className="rounded mt-1"
                          />
                        </div>
                      )}
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Label>ID Card Back</Form.Label>
                      <Form.Control
                        type="file"
                        name="id_card_back"
                        onChange={handleFileChange}
                        accept="image/*"
                      />
                      {existingPhotos.id_card_back && (
                        <div className="mt-2">
                          <small className="text-muted">Current: </small>
                          <img 
                            src={`http://localhost:5000/${existingPhotos.id_card_back}`} 
                            alt="ID Back" 
                            style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                            className="rounded mt-1"
                          />
                        </div>
                      )}
                    </Form.Group>
                  </Col>
                </Row>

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
                      'Update User'
                    )}
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => navigate('/admin/users')}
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

export default EditUser;