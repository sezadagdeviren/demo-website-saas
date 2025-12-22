import { Request, Response } from 'express';
import { prisma } from '@demo-saas/database';
import { z } from 'zod';
import { compare } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '@demo-saas/config';

const adminLoginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export const login = async (req: Request, res: Response) => {
    try {
        const validationResult = adminLoginSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors: validationResult.error.errors,
            });
        }

        const { email, password } = validationResult.data;
        console.log(`Login attempt for email: ${email}`);

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            console.log(`User not found: ${email}`);
            return res.status(401).json({
                status: 'error',
                message: 'Invalid credentials',
            });
        }

        console.log(`User found: ${user.email}, role: ${user.role}`);

        if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
            console.log(`Access denied for role: ${user.role}`);
            return res.status(403).json({
                status: 'error',
                message: 'Access denied. Admin access required.',
            });
        }

        const isPasswordValid = await compare(password, user.password);
        console.log(`Password valid: ${isPasswordValid}`);

        if (!isPasswordValid) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid credentials',
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                isAdmin: true,
            },
            env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        await prisma.session.create({
            data: {
                userId: user.id,
                token,
                expiresAt,
            },
        });

        res.json({
            status: 'success',
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                    status: user.status,
                },
                token,
                expiresAt,
            },
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Login failed',
        });
    }
};

export const getHealth = async (req: Request, res: Response) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({
            status: 'success',
            data: {
                api: 'operational',
                database: 'operational',
                storage: 'operational',
                timestamp: new Date().toISOString(),
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            data: {
                api: 'operational',
                database: 'down',
                storage: 'unknown',
            }
        });
    }
};
