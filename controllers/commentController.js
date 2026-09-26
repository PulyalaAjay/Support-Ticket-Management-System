const db = require('../config/db');

const canAccessTicket = async (ticketId, user) => {
	const [tickets] = await db.execute('SELECT user_id FROM tickets WHERE id=?', [ticketId]);
	if (!tickets.length) return false;
	return user.role === 'agent' || Number(tickets[0].user_id) === Number(user.id);
};

exports.getComments = async (req, res, next) => {
	try {
		if (!(await canAccessTicket(req.params.ticketId, req.user))) {
			return res.status(404).json({ message: 'Ticket not found' });
		}
		const [rows] = await db.execute(
			`SELECT c.id,c.ticket_id,c.user_id,c.comment,c.created_at,u.name AS user_name,u.role
			 FROM ticket_comments c JOIN users u ON u.id=c.user_id
			 WHERE c.ticket_id=? ORDER BY c.created_at ASC`,
			[req.params.ticketId]
		);
		return res.json(rows);
	} catch (error) {
		return next(error);
	}
};

exports.createComment = async (req, res, next) => {
	try {
		const { comment } = req.body;
		if (typeof comment !== 'string' || !comment.trim()) {
			return res.status(400).json({ message: 'Comment is required' });
		}
		if (!(await canAccessTicket(req.params.ticketId, req.user))) {
			return res.status(404).json({ message: 'Ticket not found' });
		}

		const [result] = await db.execute(
			'INSERT INTO ticket_comments (ticket_id,user_id,comment) VALUES (?,?,?)',
			[req.params.ticketId, req.user.id, comment.trim()]
		);
		const [rows] = await db.execute(
			`SELECT c.id,c.ticket_id,c.user_id,c.comment,c.created_at,u.name AS user_name,u.role
			 FROM ticket_comments c JOIN users u ON u.id=c.user_id WHERE c.id=?`,
			[result.insertId]
		);
		return res.status(201).json(rows[0]);
	} catch (error) {
		return next(error);
	}
};
