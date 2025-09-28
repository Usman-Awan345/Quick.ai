import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { clerkMiddleware } from '@clerk/express';
import aiRouter from './routes/aiRoutes.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoutes.js';
import serverless from 'serverless-http';

const app = express();

// Connect Cloudinary
await connectCloudinary();

app.use(cors());
app.use(express.json());

// Clerk middleware
app.use(clerkMiddleware());

// Test route
app.get('/', (req, res) => res.send('Server is Live!'));

// API Routes
app.use('/api/ai', aiRouter);
app.use('/api/user', userRouter);

// ❌ app.listen hata do
// ✅ Vercel serverless handler export karo
export const handler = serverless(app);
