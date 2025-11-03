import express from "express";
import db from "../db.js";

const router = express.Router();

// Get all bookings
router.get('/bookings', (req, res) => {
  const query = `SELECT * FROM bookings ORDER BY created_at DESC`;

  db.all(query, [], (err, bookings) => {
    if (err) {
      console.error('Error fetching bookings:', err);
      return res.status(500).json({ message: 'Failed to fetch bookings', error: err.message });
    }
    res.json({ bookings });
  });
});

// Get single booking by ID
router.get('/bookings/:id', (req, res) => {
  const { id } = req.params;
  
  const query = `SELECT * FROM bookings WHERE booking_id = ?`;

  db.get(query, [id], (err, booking) => {
    if (err) {
      console.error('Error fetching booking:', err);
      return res.status(500).json({ message: 'Failed to fetch booking', error: err.message });
    }
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json({ booking });
  });
});

// POST - Create new booking
router.post('/bookings', (req, res) => {
  const {
    user_id,
    user_name,
    room_id,
    room_name,
    check_in_date,
    check_in_time,
    check_out_date,
    check_out_time,
    special_request,
    contact_number,
    guests,
    total_price,
    status
  } = req.body;

  // Validation
  if (!user_id || !room_id || !check_in_date || !check_out_date || !contact_number) {
    return res.status(400).json({ 
      message: 'Missing required fields: user_id, room_id, check_in_date, check_out_date, contact_number' 
    });
  }

  // Validate dates
  const checkIn = new Date(check_in_date);
  const checkOut = new Date(check_out_date);
  
  if (checkOut <= checkIn) {
    return res.status(400).json({ 
      message: 'Check-out date must be after check-in date' 
    });
  }

  const query = `
    INSERT INTO bookings (
      user_id,
      user_name,
      room_id,
      room_name,
      check_in_date,
      check_in_time,
      check_out_date,
      check_out_time,
      special_request,
      contact_number,
      guests,
      total_price,
      status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    user_id,
    user_name || null,
    room_id,
    room_name || null,
    check_in_date,
    check_in_time || null,
    check_out_date,
    check_out_time || null,
    special_request || null,
    contact_number,
    guests || 1,
    total_price || 0,
    status || 'pending'
  ];

  db.run(query, params, function(err) {
    if (err) {
      console.error('Error creating booking:', err);
      return res.status(500).json({ 
        message: 'Failed to create booking', 
        error: err.message 
      });
    }

    const selectQuery = `SELECT * FROM bookings WHERE booking_id = ?`;

    db.get(selectQuery, [this.lastID], (err, booking) => {
      if (err) {
        console.error('Error fetching created booking:', err);
        return res.status(201).json({ 
          message: 'Booking created successfully',
          booking_id: this.lastID
        });
      }

      res.status(201).json({ 
        message: 'Booking created successfully',
        booking
      });
    });
  });
});

// Update booking status
router.patch('/bookings/:id/status', (req, res) => {
  const { status } = req.body;
  const { id } = req.params;

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }

  db.run('UPDATE bookings SET status = ? WHERE booking_id = ?', 
    [status, id], 
    function(err) {
      if (err) {
        console.error('Error updating booking status:', err);
        return res.status(500).json({ message: 'Failed to update status', error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      
      res.json({ message: 'Status updated successfully' });
    }
  );
});

// Delete booking
router.delete('/bookings/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM bookings WHERE booking_id = ?', 
    [id], 
    function(err) {
      if (err) {
        console.error('Error deleting booking:', err);
        return res.status(500).json({ message: 'Failed to delete booking', error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      
      res.json({ message: 'Booking deleted successfully' });
    }
  );
});

// GET - Fetch all users (FIXED)
router.get('/users', (req, res) => {
  db.all('PRAGMA table_info(users)', [], (err, columns) => {
    if (err) {
      console.error('Error checking users table:', err);
      return res.status(500).json({ 
        message: 'Failed to fetch users', 
        error: err.message 
      });
    }

    const columnNames = columns.map(col => col.name);
    
    // Build query based on available columns
    let selectFields = ['id'];
    
    // Determine name field
    if (columnNames.includes('name')) {
      selectFields.push('name');
    } else if (columnNames.includes('username')) {
      selectFields.push('username as name');
    } else if (columnNames.includes('full_name')) {
      selectFields.push('full_name as name');
    } else if (columnNames.includes('email')) {
      selectFields.push('email as name');
    }
    
    // Add email
    if (columnNames.includes('email')) {
      selectFields.push('email');
    }
    
    // Add phone
    if (columnNames.includes('phone')) {
      selectFields.push('phone');
    } else if (columnNames.includes('phone_number')) {
      selectFields.push('phone_number as phone');
    } else if (columnNames.includes('contact_number')) {
      selectFields.push('contact_number as phone');
    }
    
    const query = `SELECT ${selectFields.join(', ')} FROM users ORDER BY id ASC`;
    
    db.all(query, [], (err, users) => {
      if (err) {
        console.error('Error fetching users:', err);
        return res.status(500).json({ 
          message: 'Failed to fetch users', 
          error: err.message 
        });
      }
      
      // Ensure each user has required fields
      const formattedUsers = users.map(user => ({
        id: user.id,
        name: user.name || user.email || 'Unknown',
        email: user.email || '',
        phone: user.phone || ''
      }));
      
      res.json({ users: formattedUsers });
    });
  });
});

// GET - Fetch all rooms (FIXED)
router.get('/rooms', (req, res) => {
  db.all('PRAGMA table_info(rooms)', [], (err, columns) => {
    if (err) {
      console.error('Error checking rooms table:', err);
      return res.status(500).json({ 
        message: 'Failed to fetch rooms', 
        error: err.message 
      });
    }

    const columnNames = columns.map(col => col.name);
    
    // Build query based on available columns
    let selectFields = ['id'];
    
    // Determine name field
    if (columnNames.includes('name')) {
      selectFields.push('name');
    } else if (columnNames.includes('room_name')) {
      selectFields.push('room_name as name');
    } else if (columnNames.includes('title')) {
      selectFields.push('title as name');
    } else if (columnNames.includes('type')) {
      selectFields.push('type as name');
    } else {
      selectFields.push("'Room ' || id as name");
    }
    
    // Add price
    if (columnNames.includes('price')) {
      selectFields.push('price');
    } else if (columnNames.includes('price_per_night')) {
      selectFields.push('price_per_night as price');
    } else if (columnNames.includes('rate')) {
      selectFields.push('rate as price');
    } else {
      selectFields.push('0 as price');
    }
    
    // Add optional fields
    if (columnNames.includes('capacity')) {
      selectFields.push('capacity');
    }
    if (columnNames.includes('status')) {
      selectFields.push('status');
    }
    if (columnNames.includes('description')) {
      selectFields.push('description');
    }
    
    const query = `SELECT ${selectFields.join(', ')} FROM rooms ORDER BY id ASC`;
    
    db.all(query, [], (err, rooms) => {
      if (err) {
        console.error('Error fetching rooms:', err);
        return res.status(500).json({ 
          message: 'Failed to fetch rooms', 
          error: err.message 
        });
      }
      
      // Ensure each room has required fields
      const formattedRooms = rooms.map(room => ({
        id: room.id,
        name: room.name || `Room ${room.id}`,
        price: parseFloat(room.price) || 0,
        capacity: room.capacity || null,
        status: room.status || 'available',
        description: room.description || ''
      }));
      
      res.json({ rooms: formattedRooms });
    });
  });
});

export default router;