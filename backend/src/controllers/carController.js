const pool = require("../config/db");
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  }
});

// ------------------------
// GET ALL CARS
// ------------------------
exports.getAllCars = async (req, res) => {
  try {
    const { available, category_id, minPrice, maxPrice } = req.query;
    let query = "SELECT * FROM cars WHERE 1=1";
    let params = [];

    if (available === 'true') query += " AND status = true";
    if (category_id) {
      query += " AND category_id = ?";
      params.push(category_id);
    }
    if (minPrice) {
      query += " AND price_per_day >= ?";
      params.push(parseFloat(minPrice));
    }
    if (maxPrice) {
      query += " AND price_per_day <= ?";
      params.push(parseFloat(maxPrice));
    }

    query += " ORDER BY created_at DESC";
    const [cars] = await pool.query(query, params);
    res.status(200).json({ cars, total: cars.length });
  } catch (error) {
    console.error("Get cars error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ------------------------
// GET SINGLE CAR BY ID
// ------------------------
exports.getCarById = async (req, res) => {
  try {
    const { id } = req.params;
    const [car] = await pool.query("SELECT * FROM cars WHERE id = ?", [id]);
    if (car.length === 0) return res.status(404).json({ error: "Car not found" });
    res.status(200).json({ car: car[0] });
  } catch (error) {
    console.error("Get car error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ------------------------
// ADD NEW CAR (ADMIN ONLY)
// ------------------------
exports.addCar = async (req, res) => {
  try {
    const { brand, model, year, category_id, price_per_day, status, image_url } = req.body;

    if (!brand || !model || !year || !category_id || !price_per_day) {
      return res.status(400).json({ error: "Brand, model, year, category_id, and price_per_day are required" });
    }

    let uploadedImage = image_url || null;
    if (req.file) uploadedImage = req.file.filename;

    const [result] = await pool.query(
      `INSERT INTO cars (
        brand, model, year, category_id, price_per_day, status, image_url, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [brand, model, year, category_id, price_per_day, status !== undefined ? status : true, uploadedImage]
    );

    res.status(201).json({ message: "Car added successfully", carId: result.insertId });
  } catch (error) {
    console.error("Add car error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ------------------------
// UPDATE CAR (ADMIN ONLY)
// ------------------------
exports.updateCar = async (req, res) => {
  try {
    const { id } = req.params;
    const updateFields = { ...req.body };

    const [existingCar] = await pool.query("SELECT * FROM cars WHERE id = ?", [id]);
    if (existingCar.length === 0) return res.status(404).json({ error: "Car not found" });

    if (req.file) updateFields.image_url = req.file.filename;

    const fields = Object.keys(updateFields);
    const values = Object.values(updateFields);

    if (fields.length === 0) return res.status(400).json({ error: "No fields to update" });

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    values.push(id);

    await pool.query(`UPDATE cars SET ${setClause}, updated_at = NOW() WHERE id = ?`, values);

    res.status(200).json({ message: "Car updated successfully" });
  } catch (error) {
    console.error("Update car error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ------------------------
// DELETE CAR (ADMIN ONLY)
// ------------------------
exports.deleteCar = async (req, res) => {
  try {
    const { id } = req.params;
    const [existingCar] = await pool.query("SELECT * FROM cars WHERE id = ?", [id]);
    if (existingCar.length === 0) return res.status(404).json({ error: "Car not found" });

    const [activeBookings] = await pool.query(
      "SELECT * FROM bookings WHERE car_id = ? AND status IN ('confirmed', 'pending')",
      [id]
    );
    if (activeBookings.length > 0) return res.status(400).json({ error: "Cannot delete car with active bookings" });

    await pool.query("DELETE FROM cars WHERE id = ?", [id]);
    res.status(200).json({ message: "Car deleted successfully" });
  } catch (error) {
    console.error("Delete car error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ------------------------
// TOGGLE CAR AVAILABILITY
// ------------------------
exports.toggleAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const [car] = await pool.query("SELECT status FROM cars WHERE id = ?", [id]);
    if (car.length === 0) return res.status(404).json({ error: "Car not found" });

    const newStatus = !car[0].status;
    await pool.query("UPDATE cars SET status = ?, updated_at = NOW() WHERE id = ?", [newStatus, id]);

    res.status(200).json({ message: `Car ${newStatus ? 'activated' : 'deactivated'} successfully`, status: newStatus });
  } catch (error) {
    console.error("Toggle availability error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// ------------------------
// EXPORT MULTER MIDDLEWARE
// ------------------------
exports.uploadImage = upload.single('image');
