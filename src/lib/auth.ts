// ==============================================================================
// RRB SALON — AUTHENTICATION & TOKEN UTILITIES
// ==============================================================================
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || process.env.AUTH_SECRET || 'rohitroyal_jwt_super_secure_vault_2026';

export async function hashPassword(plainText: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainText, salt);
}

export async function verifyPassword(plainText: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(plainText, hashed);
}

export const comparePassword = verifyPassword;

export function generateToken(payload: { userId?: string; id?: string; email: string; role: string }, expiresIn: string | number = '7d'): string {
  const tokenPayload = {
    userId: payload.userId || payload.id || 'usr-anonymous',
    email: payload.email,
    role: payload.role
  };
  return jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: expiresIn as any });
}

export function verifyToken(token: string): { userId: string; email: string; role: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string; email: string; role: string };
  } catch (err) {
    return null;
  }
}
