const jwt = require("jsonwebtoken");

// Enhanced Auth Middleware with better error handling
exports.authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({ 
        error: "Access denied. No token provided",
        code: "NO_TOKEN" 
      });
    }
    
    // Check if it's Bearer token format
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ 
        error: "Invalid token format. Use 'Bearer <token>'",
        code: "INVALID_FORMAT" 
      });
    }
    
    // Extract token
    const token = authHeader.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ 
        error: "Token is empty",
        code: "EMPTY_TOKEN" 
      });
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Add user info to request object
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
      name: decoded.name || null // Some users might not have name (like admins)
    };
    
    console.log(`User authenticated: ${decoded.email} (${decoded.role})`);
    next();
    
  } catch (error) {
    console.error("Auth middleware error:", error.message);
    
    // Handle different JWT errors
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: "Token has expired. Please login again",
        code: "TOKEN_EXPIRED" 
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        error: "Invalid token",
        code: "INVALID_TOKEN" 
      });
    }
    
    return res.status(401).json({ 
      error: "Token verification failed",
      code: "VERIFICATION_FAILED" 
    });
  }
};

// Enhanced Admin Middleware with better checks
exports.isAdmin = (req, res, next) => {
  try {
    // Check if user exists (should be set by authMiddleware)
    if (!req.user) {
      return res.status(401).json({ 
        error: "User not authenticated",
        code: "NOT_AUTHENTICATED" 
      });
    }
    
    // Check if user has admin role
    if (req.user.role !== "admin") {
      return res.status(403).json({ 
        error: "Access denied. Admin privileges required",
        code: "INSUFFICIENT_PRIVILEGES",
        userRole: req.user.role
      });
    }
    
    console.log(`Admin access granted to: ${req.user.email}`);
    next();
    
  } catch (error) {
    console.error("Admin middleware error:", error);
    return res.status(500).json({ 
      error: "Server error in admin check",
      code: "SERVER_ERROR" 
    });
  }
};

// New: User-only middleware (for user-specific routes)
exports.isUser = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: "User not authenticated",
        code: "NOT_AUTHENTICATED" 
      });
    }
    
    if (req.user.role !== "user") {
      return res.status(403).json({ 
        error: "Access denied. User privileges required",
        code: "INSUFFICIENT_PRIVILEGES",
        userRole: req.user.role
      });
    }
    
    console.log(`User access granted to: ${req.user.email}`);
    next();
    
  } catch (error) {
    console.error("User middleware error:", error);
    return res.status(500).json({ 
      error: "Server error in user check",
      code: "SERVER_ERROR" 
    });
  }
};

// New: Flexible role middleware (accepts both admin and user)
exports.isAuthenticated = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ 
        error: "User not authenticated",
        code: "NOT_AUTHENTICATED" 
      });
    }
    
    // Allow both admin and user roles
    if (!['admin', 'user'].includes(req.user.role)) {
      return res.status(403).json({ 
        error: "Invalid user role",
        code: "INVALID_ROLE",
        userRole: req.user.role
      });
    }
    
    console.log(`Access granted to: ${req.user.email} (${req.user.role})`);
    next();
    
  } catch (error) {
    console.error("Authentication middleware error:", error);
    return res.status(500).json({ 
      error: "Server error in authentication check",
      code: "SERVER_ERROR" 
    });
  }
};

// New: Check if user owns resource (for bookings, profile updates, etc.)
exports.isOwnerOrAdmin = (resourceUserIdField = 'user_id') => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          error: "User not authenticated",
          code: "NOT_AUTHENTICATED" 
        });
      }
      
      // Admin can access anything
      if (req.user.role === 'admin') {
        return next();
      }
      
      // For users, check if they own the resource
      const resourceUserId = req.params.userId || req.body[resourceUserIdField] || req.params.id;
      
      if (parseInt(resourceUserId) !== req.user.id) {
        return res.status(403).json({ 
          error: "Access denied. You can only access your own resources",
          code: "NOT_OWNER" 
        });
      }
      
      next();
      
    } catch (error) {
      console.error("Owner check middleware error:", error);
      return res.status(500).json({ 
        error: "Server error in ownership check",
        code: "SERVER_ERROR" 
      });
    }
  };
};