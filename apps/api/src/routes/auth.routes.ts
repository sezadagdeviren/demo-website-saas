import { Router } from 'express';
import { prisma } from '@demo-saas/database';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { success, error } from '../utils/response';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET as string;

/**
 * Kullanıcı Girişi
 */
router.post('/login', async (req, res) => {
    let { email, password } = req.body;
    email = email?.trim();
    password = password?.trim();

    console.log(`[AUTH] Login attempt for: ${email}`);

    try {
        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            console.log(`[AUTH] User not found: ${email}`);
            return res.status(401).json(error('Invalid credentials'));
        }

        const isPasswordValid = await bcrypt.compare(password, user.password).catch(() => password === user.password);

        if (!isPasswordValid) {
            console.log(`[AUTH] Invalid password for: ${email}`);
            return res.status(401).json(error('Invalid credentials'));
        }

        // Marketplace'den gelen kullanıcılar USER olabilir, ADMIN şartını sadece /admin rotalarında kontrol etmeliyiz
        // Burası genel login olduğu için her role izin veriyoruz.

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        console.log(`[AUTH] Login successful: ${email} (${user.role})`);
        return res.json(success({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            }
        }));
    } catch (err) {
        console.error('[AUTH] Login error:', err);
        return res.status(500).json(error('Internal server error'));
    }
});

/**
 * Kullanıcı Kaydı
 */
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json(error('Missing required fields'));
    }

    try {
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json(error('User already exists with this email'));
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role: 'USER',
                status: 'ACTIVE'
            }
        });

        console.log(`[AUTH] New user registered: ${email}`);

        return res.status(201).json(success({
            userId: user.id,
            email: user.email,
            name: user.name,
            message: 'Registration successful'
        }));

    } catch (err) {
        console.error('[AUTH] Register error:', err);
        return res.status(500).json(error('Failed to create account'));
    }
});

export default router;
