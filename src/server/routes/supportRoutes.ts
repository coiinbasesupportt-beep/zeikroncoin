import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const supportRouter = Router();

// GET /api/support/tickets (User tickets)
supportRouter.get('/tickets', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  let tickets = [];
  if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
    tickets = db.supportTickets;
  } else {
    tickets = db.supportTickets.filter((t) => t.userId === user.id);
  }
  tickets.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return res.json({ tickets });
});

// POST /api/support/tickets (Create ticket)
supportRouter.post('/tickets', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { subject, category, priority = 'MEDIUM', message } = req.body;

  if (!subject || !category || !message) {
    return res.status(400).json({ error: 'Subject, category, and message are required.' });
  }

  const ticketNumber = `TICK-${Math.floor(1000 + Math.random() * 9000)}`;

  const newTicket = {
    id: `st_${Date.now()}`,
    userId: user.id,
    ticketNumber,
    subject,
    category,
    priority,
    status: 'OPEN' as const,
    messages: [
      {
        id: `msg_${Date.now()}`,
        sender: 'USER' as const,
        senderName: user.fullName,
        message,
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.supportTickets.unshift(newTicket);

  return res.json({ message: 'Support ticket opened.', ticket: newTicket });
});

// POST /api/support/tickets/:id/reply
supportRouter.post('/tickets/:id/reply', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const { id } = req.params;
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Reply message cannot be empty.' });
  }

  const ticket = db.supportTickets.find((t) => t.id === id);
  if (!ticket) {
    return res.status(404).json({ error: 'Support ticket not found.' });
  }

  const isStaff = user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';

  ticket.messages.push({
    id: `msg_${Date.now()}`,
    sender: isStaff ? 'SUPPORT' : 'USER',
    senderName: isStaff ? 'Zeikron Support' : user.fullName,
    message,
    createdAt: new Date().toISOString(),
  });

  ticket.status = isStaff ? 'IN_PROGRESS' : 'OPEN';
  ticket.updatedAt = new Date().toISOString();

  return res.json({ message: 'Reply posted.', ticket });
});
