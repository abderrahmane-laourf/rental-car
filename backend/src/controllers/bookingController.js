const pool = require("../config/db");

// Create new booking (User only)
exports.createBooking = async (req, res) => {
  try {
    const { 
      car_id, 
      start_date, 
      end_date, 
      pickup_location, 
      dropoff_location 
    } = req.body;
    
    const user_id = req.user.id;
    
    // Validation
    if (!car_id || !start_date || !end_date) {
      return res.status(400).json({ 
        error: "Car ID, start date, and end date are required" 
      });
    }
    
    // Check if car exists and is available
    const [car] = await pool.query(
      "SELECT * FROM cars WHERE id = ? AND available = true",
      [car_id]
    );
    
    if (car.length === 0) {
      return res.status(400).json({ error: "Car not available" });
    }
    
    // Check date validity
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    const today = new Date();
    
    if (startDate < today) {
      return res.status(400).json({ error: "Start date cannot be in the past" });
    }
    
    if (endDate <= startDate) {
      return res.status(400).json({ error: "End date must be after start date" });
    }
    
    // Check if car is already booked for these dates
    const [existingBookings] = await pool.query(
      `SELECT * FROM bookings 
       WHERE car_id = ? 
       AND status IN ('confirmed', 'pending')
       AND (
         (start_date <= ? AND end_date > ?) OR
         (start_date < ? AND end_date >= ?) OR
         (start_date >= ? AND end_date <= ?)
       )`,
      [car_id, start_date, start_date, end_date, end_date, start_date, end_date]
    );
    
    if (existingBookings.length > 0) {
      return res.status(400).json({ 
        error: "Car is already booked for the selected dates" 
      });
    }
    
    // Calculate total price
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
    const total_price = days * car[0].price_per_day;
    
    // Create booking
    const [result] = await pool.query(
      `INSERT INTO bookings (
        user_id, car_id, start_date, end_date, 
        pickup_location, dropoff_location, total_price, 
        status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())`,
      [
        user_id, car_id, start_date, end_date,
        pickup_location || 'Main Office',
        dropoff_location || 'Main Office',
        total_price
      ]
    );
    
    res.status(201).json({
      message: "Booking created successfully",
      bookingId: result.insertId,
      totalPrice: total_price,
      days: days
    });
    
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    const user_id = req.user.id;
    
    const [bookings] = await pool.query(
      `SELECT 
        b.*,
        c.make,
        c.model,
        c.year,
        c.image,
        c.category
      FROM bookings b
      JOIN cars c ON b.car_id = c.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC`,
      [user_id]
    );
    
    res.status(200).json({
      bookings,
      total: bookings.length
    });
    
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get all bookings (Admin only)
exports.getAllBookings = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    let query = `
      SELECT 
        b.*,
        u.name as user_name,
        u.email as user_email,
        c.make,
        c.model,
        c.year,
        c.image
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN cars c ON b.car_id = c.id
      WHERE 1=1
    `;
    let params = [];
    
    // Filter by status
    if (status) {
      query += " AND b.status = ?";
      params.push(status);
    }
    
    // Filter by date range
    if (startDate) {
      query += " AND b.start_date >= ?";
      params.push(startDate);
    }
    
    if (endDate) {
      query += " AND b.end_date <= ?";
      params.push(endDate);
    }
    
    query += " ORDER BY b.created_at DESC";
    
    const [bookings] = await pool.query(query, params);
    
    res.status(200).json({
      bookings,
      total: bookings.length
    });
    
  } catch (error) {
    console.error("Get all bookings error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Update booking status (Admin only)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: "Invalid status. Must be: pending, confirmed, cancelled, or completed" 
      });
    }
    
    // Check if booking exists
    const [booking] = await pool.query(
      "SELECT * FROM bookings WHERE id = ?",
      [id]
    );
    
    if (booking.length === 0) {
      return res.status(404).json({ error: "Booking not found" });
    }
    
    await pool.query(
      "UPDATE bookings SET status = ?, updated_at = NOW() WHERE id = ?",
      [status, id]
    );
    
    res.status(200).json({
      message: `Booking status updated to ${status}`
    });
    
  } catch (error) {
    console.error("Update booking status error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Cancel booking (User can cancel their own, Admin can cancel any)
exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;
    const user_role = req.user.role;
    
    let query = "SELECT * FROM bookings WHERE id = ?";
    let params = [id];
    
    // If not admin, add user_id condition
    if (user_role !== 'admin') {
      query += " AND user_id = ?";
      params.push(user_id);
    }
    
    const [booking] = await pool.query(query, params);
    
    if (booking.length === 0) {
      return res.status(404).json({ 
        error: user_role === 'admin' ? "Booking not found" : "Booking not found or not yours" 
      });
    }
    
    // Check if booking can be cancelled
    if (booking[0].status === 'cancelled') {
      return res.status(400).json({ error: "Booking is already cancelled" });
    }
    
    if (booking[0].status === 'completed') {
      return res.status(400).json({ error: "Cannot cancel completed booking" });
    }
    
    // Update booking status to cancelled
    await pool.query(
      "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = ?",
      [id]
    );
    
    res.status(200).json({
      message: "Booking cancelled successfully"
    });
    
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// Get booking by ID (User can see their own, Admin can see any)
exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;
    const user_role = req.user.role;
    
    let query = `
      SELECT 
        b.*,
        u.name as user_name,
        u.email as user_email,
        c.make,
        c.model,
        c.year,
        c.image,
        c.category,
        c.price_per_day
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN cars c ON b.car_id = c.id
      WHERE b.id = ?
    `;
    let params = [id];
    
    // If not admin, add user_id condition
    if (user_role !== 'admin') {
      query += " AND b.user_id = ?";
      params.push(user_id);
    }
    
    const [booking] = await pool.query(query, params);
    
    if (booking.length === 0) {
      return res.status(404).json({ 
        error: user_role === 'admin' ? "Booking not found" : "Booking not found or not yours" 
      });
    }
    
    res.status(200).json({
      booking: booking[0]
    });
    
  } catch (error) {
    console.error("Get booking error:", error);
    res.status(500).json({ error: "Server error" });
  }
};