const db = require('../config/db');

const baseSelect = `SELECT t.id,t.user_id,t.subject,t.description,t.priority,t.status,t.assigned_to,t.created_at,t.updated_at,
  u.name AS customer_name,u.email AS customer_email,a.name AS agent_name
  FROM tickets t JOIN users u ON u.id=t.user_id LEFT JOIN users a ON a.id=t.assigned_to`;

exports.getTickets = async (req, res, next) => {
  try {
    const { status, priority, assigned_to, user_id, search } = req.query;
    const conditions = [];
    const values = [];

    if (req.user.role === 'customer') {
      conditions.push('t.user_id=?');
      values.push(req.user.id);
    } else if (user_id) {
      conditions.push('t.user_id=?');
      values.push(Number(user_id));
    }
    if (status) {
      conditions.push('t.status=?');
      values.push(status);
    }
    if (priority) {
      conditions.push('t.priority=?');
      values.push(priority);
    }
    if (assigned_to) {
      conditions.push('t.assigned_to=?');
      values.push(Number(assigned_to));
    }
    if (search) {
      conditions.push('(t.subject LIKE ? OR t.description LIKE ?)');
      values.push(`%${search}%`, `%${search}%`);
    }

    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await db.execute(`${baseSelect}${where} ORDER BY t.updated_at DESC`, values);
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
};

exports.getTicket = async (req, res, next) => {
  try {
    const [tickets] = await db.execute(`${baseSelect} WHERE t.id=?`, [req.params.id]);
    const ticket = tickets[0];
    if (!ticket || (req.user.role === 'customer' && Number(ticket.user_id) !== Number(req.user.id))) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    const [comments] = await db.execute(
      `SELECT c.id,c.ticket_id,c.user_id,c.comment,c.created_at,u.name AS user_name,u.role
       FROM ticket_comments c JOIN users u ON u.id=c.user_id
       WHERE c.ticket_id=? ORDER BY c.created_at ASC`,
      [req.params.id]
    );
    return res.json({ ...ticket, comments });
  } catch (error) {
    return next(error);
  }
};

exports.createTicket = async (req, res, next) => {
  try {
    const { subject, description, priority = 'medium' } = req.body;
    if (typeof subject !== 'string' || !subject.trim() || typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ message: 'Subject and description are required' });
    }
    if (!['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority' });
    }

    const [result] = await db.execute(
      'INSERT INTO tickets (user_id,subject,description,priority) VALUES (?,?,?,?)',
      [req.user.id, subject.trim(), description.trim(), priority]
    );
    const [rows] = await db.execute(`${baseSelect} WHERE t.id=?`, [result.insertId]);
    return res.status(201).json(rows[0]);
  } catch (error) {
    return next(error);
  }
};

exports.updateTicket = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const fields = [];
    const values = [];
    const allowed = ['subject', 'description', 'priority', 'status', 'assigned_to'];

    for (const key of allowed) {
      if (!Object.prototype.hasOwnProperty.call(req.body, key)) continue;
      let value = req.body[key];
      if (key === 'priority' && !['low', 'medium', 'high'].includes(value)) {
        return res.status(400).json({ message: 'Invalid priority' });
      }
      if (key === 'status' && !['open', 'in_progress', 'resolved', 'closed'].includes(value)) {
        return res.status(400).json({ message: 'Invalid status' });
      }
      if (key === 'subject' || key === 'description') {
        if (typeof value !== 'string' || !value.trim()) {
          return res.status(400).json({ message: `${key} cannot be empty` });
        }
        value = value.trim();
      }
      if (key === 'assigned_to' && value !== null && value !== '') {
        const assignedId = Number(value);
        if (!Number.isInteger(assignedId) || assignedId < 1) {
          return res.status(400).json({ message: 'assigned_to must be a valid agent' });
        }
        const [agents] = await db.execute('SELECT id FROM users WHERE id=? AND role="agent"', [assignedId]);
        if (!agents.length) return res.status(400).json({ message: 'assigned_to must be an agent' });
        value = assignedId;
      } else if (key === 'assigned_to') {
        value = null;
      }
      fields.push(`${key}=?`);
      values.push(value);
    }

    if (!fields.length) return res.status(400).json({ message: 'No fields to update' });
    values.push(id);
    const [result] = await db.execute(`UPDATE tickets SET ${fields.join(',')} WHERE id=?`, values);
    if (!result.affectedRows) return res.status(404).json({ message: 'Ticket not found' });

    const [rows] = await db.execute(`${baseSelect} WHERE t.id=?`, [id]);
    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
};

exports.deleteTicket = async (req, res, next) => {
  try {
    const [result] = await db.execute('DELETE FROM tickets WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Ticket not found' });
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
};
