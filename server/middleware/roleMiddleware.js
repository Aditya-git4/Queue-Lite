/**
 * Role Middleware
 * Restricts route access to authenticated staff members only.
 * Must always be used AFTER the protect middleware.
 */
export function requireStaff(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required.',
    });
  }

  if (req.user.role !== 'staff') {
    return res.status(403).json({
      message: 'Access denied. Staff privileges are required for this action.',
    });
  }

  next();
}

/**
 * Restricts route access to authenticated students only.
 */
export function requireStudent(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      message: 'Authentication required.',
    });
  }

  if (req.user.role !== 'student') {
    return res.status(403).json({
      message: 'Access denied. Only students can perform this action.',
    });
  }

  next();
}
