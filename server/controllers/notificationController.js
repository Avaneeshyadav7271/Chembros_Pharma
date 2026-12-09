import Notification from '../models/Notification.js';
import AppError from '../utils/AppError.js';

export const getNotifications = async (req, res, next) => {
  try {
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const [notifications, unreadCount] = await Promise.all([
      Notification.find().sort({ createdAt: -1 }).limit(limit).lean(),
      Notification.countDocuments({ isRead: false })
    ]);

    return res.json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (err) {
    return next(err);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    if (!notification) {
      return next(new AppError('Notification not found.', 404));
    }
    return res.json({ success: true, notification });
  } catch (err) {
    return next(err);
  }
};

export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ isRead: false }, { isRead: true, readAt: new Date() });
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    return next(err);
  }
};
