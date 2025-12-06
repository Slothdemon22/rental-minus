/**
 * AuthService - Handles authentication operations
 * 
 * Design Rationale:
 * - Single Responsibility: Only authentication logic
 * - Separates concerns from UserService (CRUD vs Auth)
 * - Password comparison and session data formatting
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { SignInDTO, AuthenticatedUser, ServiceResult } from '../types';

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Authenticates a user with email and password
   * Returns full user data with role-specific relations
   */
  async signIn(data: SignInDTO): Promise<ServiceResult<AuthenticatedUser>> {
    try {
      // Find user with all role-specific relations
      const user = await this.prisma.user.findUnique({
        where: { email: data.email },
        include: {
          tenant: true,
          agency: true,
          propertyManager: {
            include: { agency: true },
          },
          inspector: {
            include: { agency: true },
          },
        },
      });

      if (!user) {
        return { success: false, error: 'Invalid email or password' };
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(data.password, user.password);
      if (!isPasswordValid) {
        return { success: false, error: 'Invalid email or password' };
      }

      // Check if account is active
      if (user.status !== 'ACTIVE') {
        return { success: false, error: 'Account is not active' };
      }

      // Format response (exclude password)
      const authenticatedUser = this.formatUserResponse(user);

      return { success: true, data: authenticatedUser };
    } catch (error) {
      console.error('AuthService.signIn error:', error);
      return { success: false, error: 'Authentication failed' };
    }
  }

  /**
   * Validates password meets requirements
   */
  validatePassword(password: string): { valid: boolean; error?: string } {
    if (!password || password.length < 8) {
      return { valid: false, error: 'Password must be at least 8 characters' };
    }
    return { valid: true };
  }

  /**
   * Hashes a password for storage
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  /**
   * Compares a plain password with a hashed password
   */
  async comparePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  }

  /**
   * Generates a random password for new accounts
   */
  generateRandomPassword(length: number = 12): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  /**
   * Formats user data for client response (removes sensitive data)
   */
  private formatUserResponse(user: any): AuthenticatedUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      tenant: user.tenant,
      agency: user.agency
        ? {
            id: user.agency.id,
            name: user.agency.name,
            email: user.agency.email,
            status: user.agency.status,
          }
        : null,
      propertyManager: user.propertyManager
        ? {
            id: user.propertyManager.id,
            agencyId: user.propertyManager.agencyId,
            agency: user.propertyManager.agency
              ? {
                  id: user.propertyManager.agency.id,
                  name: user.propertyManager.agency.name,
                  email: user.propertyManager.agency.email,
                }
              : null,
          }
        : null,
      inspector: user.inspector
        ? {
            id: user.inspector.id,
            agencyId: user.inspector.agencyId,
            specialization: user.inspector.specialization,
            certifications: user.inspector.certifications,
            agency: user.inspector.agency
              ? {
                  id: user.inspector.agency.id,
                  name: user.inspector.agency.name,
                  email: user.inspector.agency.email,
                }
              : null,
          }
        : null,
    };
  }
}

