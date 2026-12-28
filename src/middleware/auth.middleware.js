const jwt = require("jsonwebtoken");
const User = require("../models/user.model.js");

const isAuth = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const userId = decoded.id || decoded._id || decoded.userId;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: "Not authorized, invalid token payload",
        });
      }

      req.user = await User.findById(userId).select("-password").lean();

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Not authorized, user not found",
        });
      }

      return next();
    } catch {
      return res.status(401).json({
        success: false,
        message: "Not authorized, token failed",
      });
    }
  }

  return res.status(401).json({
    success: false,
    message: "Not authorized, no token",
  });
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).json({
    success: false,
    message: "Forbidden: admin access required",
  });
};

module.exports = { isAuth, isAdmin };
