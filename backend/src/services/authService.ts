import { User } from '../models';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { hashPassword, comparePassword } from '../utils/security';
import type { Request } from 'express';

dotenv.config({ path: '.env' });

// No fallback secret: a default would let anyone forge tokens.
const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
};
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

const SELF_REGISTER_ROLES = ['STUDENT', 'PARENT'];

export const registerUser = async (userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  phone?: string;
}) => {
  try {
    // Privileged roles (TEACHER, ADMIN, SUPER_ADMIN) are never self-assigned
    if (!SELF_REGISTER_ROLES.includes(userData.role)) {
      throw new Error('This role cannot be self-assigned');
    }

    // Check if user exists
    const existingUser = await User.findOne({ where: { email: userData.email } });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password with validation
    const hashedPassword = await hashPassword(userData.password);

    // Create user
    const user = await User.create({
      ...userData,
      password: hashedPassword,
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };
  } catch (error) {
    throw error;
  }
};

export const loginUser = async (email: string, password: string, req?: Request) => {
  try {
    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check password using secure comparison
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate token with security context
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId,
      },
      getJwtSecret(),
      {
        expiresIn: JWT_EXPIRES_IN,
        issuer: 'school_system',
        audience: 'school-management-api',
      }
    );

    // Update last login
    await user.update({
      lastLogin: new Date(),
      // Store last login IP if request available
      ...(req && { lastLoginIp: req.ip }),
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getUserById = async (userId: string) => {
  try {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] },
    });
    return user;
  } catch (error) {
    throw error;
  }
};
