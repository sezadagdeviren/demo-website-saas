import { prisma } from '@demo-saas/database';
import { env } from '@demo-saas/config';
import { compare, hash } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';
import { auditLoggingService } from './auditLoggingService';

/**
 * Registration data
 */
interface RegisterData {
  email: string;
  password: string;
  name: string;
  userType?: 'INDIVIDUAL' | 'CORPORATE';
  companyName?: string;
  taxOffice?: string;
  taxNumber?: string;
  phone?: string;
  address?: string;
  city?: string;
  district?: string;
  zip?: string;
}

/**
 * Login data
 */
interface LoginData {
  email: string;
  password: string;
}

/**
 * Auth service for user authentication and authorization
 */
export class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData) {
    const {
      email,
      password,
      name,
      userType,
      companyName,
      taxOffice,
      taxNumber,
      phone,
      address,
      city,
      district,
      zip
    } = data;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 400);
    }

    // Hash password
    const hashedPassword = await hash(password, 10);

    // Create user with organization in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          userType: (userType || 'INDIVIDUAL') as any,
          companyName,
          taxOffice,
          taxNumber,
          phone,
          address,
          city,
          district,
          zip,
        } as any,
      });

      // Create default organization for user
      const organization = await tx.organization.create({
        data: {
          name: companyName || `${name}'s Organization`,
          slug: email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '-'),
          schemaName: `org_${email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        },
      });

      // Link user to organization as owner
      await tx.organizationUser.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: 'OWNER',
        },
      });

      return { user, organization };
    });

    // Create session and token
    const { token, expiresAt } = await this.createSession(result.user.id);

    // Audit log
    await auditLoggingService.logAuthentication(
      result.organization.id,
      result.user.id,
      'LOGIN', // First login after register
      { isFirstLogin: true }
    );

    logger.info(`User registered: ${result.user.id} with organization: ${result.organization.id}`);

    return {
      userId: result.user.id,
      email: result.user.email,
      name: result.user.name,
      token,
      expiresAt,
    };
  }

  /**
   * Login user
   */
  async login(data: LoginData) {
    const { email, password } = data;

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.log(`[AuthService] Login failed: User not found - ${email}`);
      throw new AppError('Invalid email or password', 401);
    }

    // Check password
    const isPasswordValid = await compare(password, user.password);
    console.log(`[AuthService] Login attempt for ${email}: Password valid: ${isPasswordValid}`);

    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    // Create session and token
    const { token, expiresAt } = await this.createSession(user.id);

    // Get user's primary organization for audit logging
    const primaryOrg = await prisma.organizationUser.findFirst({
      where: { userId: user.id },
      select: { organizationId: true }
    });

    if (primaryOrg) {
      await auditLoggingService.logAuthentication(
        primaryOrg.organizationId,
        user.id,
        'LOGIN'
      );
    }

    logger.info(`User logged in: ${user.id}`);

    return {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      token,
      expiresAt,
    };
  }

  /**
   * Logout user
   */
  async logout(token: string) {
    // Delete session
    await prisma.session.deleteMany({
      where: { token },
    });

    return { success: true };
  }

  /**
   * Create session and JWT token
   */
  private async createSession(userId: string) {
    // Create JWT token
    const expiresIn = (env.JWT_EXPIRATION || '1d') as any;
    const token = jwt.sign({ userId }, env.JWT_SECRET, { expiresIn });

    // Calculate expiration date
    const expiresAt = new Date();

    // Parse expiration string (e.g., '1d', '7d', '24h')
    if (expiresIn.endsWith('d')) {
      const days = parseInt(expiresIn.slice(0, -1), 10);
      expiresAt.setDate(expiresAt.getDate() + days);
    } else if (expiresIn.endsWith('h')) {
      const hours = parseInt(expiresIn.slice(0, -1), 10);
      expiresAt.setHours(expiresAt.getHours() + hours);
    } else {
      // Default to 1 day if format is not recognized
      expiresAt.setDate(expiresAt.getDate() + 1);
    }

    // Create session in database
    await prisma.session.create({
      data: {
        userId,
        token,
        expiresAt,
      },
    });

    return { token, expiresAt };
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        userType: true,
        companyName: true,
        taxOffice: true,
        taxNumber: true,
        phone: true,
        address: true,
        city: true,
        district: true,
        zip: true,
        isEmailVerified: true,
        createdAt: true,
        organizationUsers: {
          include: {
            organization: true,
          },
        },
      } as any,
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const userData = user as any;
    return {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      role: userData.role,
      userType: userData.userType,
      companyName: userData.companyName,
      taxOffice: userData.taxOffice,
      taxNumber: userData.taxNumber,
      phone: userData.phone,
      address: userData.address,
      city: userData.city,
      district: userData.district,
      zip: userData.zip,
      isEmailVerified: userData.isEmailVerified,
      createdAt: userData.createdAt,
      organizations: (userData.organizationUsers || []).map((ou: any) => ({
        id: ou.organization.id,
        name: ou.organization.name,
        slug: ou.organization.slug,
        role: ou.role,
      })),
    };
  }

  /**
   * Change password
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check current password
    const isPasswordValid = await compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new AppError('Current password is incorrect', 401);
    }

    // Hash new password
    const hashedPassword = await hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Invalidate all existing sessions
    await prisma.session.deleteMany({
      where: { userId },
    });

    // Create new session
    const { token, expiresAt } = await this.createSession(userId);

    return { token, expiresAt };
  }
}
