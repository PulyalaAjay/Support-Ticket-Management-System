const express = require('express');
const cors = require('cors');
require('dotenv').config();

const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const ticketRoutes = require('./routes/ticketRoutes');
const commentRoutes = require('./routes/commentRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

if (
	!process.env.JWT_SECRET ||
	process.env.JWT_SECRET.length < 32 ||
	process.env.JWT_SECRET === 'replace_with_a_long_random_secret'
) {
	throw new Error('Set JWT_SECRET to a random value of at least 32 characters in the backend .env file');
}

const app = express();
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.json({ message: 'Support Ticket API', version: '2.0.0' }));
app.get('/test-db', async (req, res, next) => {
	try {
		const [rows] = await db.execute('SELECT 1 AS result');
		res.json(rows);
	} catch (error) {
		next(error);
	}
});
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/comments', commentRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Support Ticket API running on http://localhost:${port}`));
