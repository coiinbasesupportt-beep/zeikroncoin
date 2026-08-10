import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticateJWT, AuthRequest } from '../auth.js';

export const notificationRouter = Router();

// GET /api/notifications
notificationRouter.get('/', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  const notifs = db.notifications.filter((n) => n.userId === user.id);
  notifs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const unreadCount = notifs.filter((n) => !n.isRead).length;

  return res.json({ notifications: notifs, unreadCount });
});

// POST /api/notifications/read-all
notificationRouter.post('/read-all', authenticateJWT, (req: AuthRequest, res: Response) => {
  const user = req.user!;
  db.notifications.forEach((n) => {
    if (n.userId === user.id) {
      n.isRead = true;
    }
  });

  return res.json({ message: 'All notifications marked as read.' });
});
