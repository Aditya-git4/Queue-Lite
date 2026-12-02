import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../config/jwt.js';

/**
 * Generates a signed JSON Web Token (JWT) containing the user ID and role.
 * The token is sent to the client after login or registration and verified
 * on every protected API request.
 */
export function generateToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    {
      expiresIn: '7d',
    }
  );
}
