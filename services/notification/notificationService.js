import nodemailer from 'nodemailer';
import Notification from '../../models/Notification.js';
import { emitToUser } from '../../sockets/socketServer.js';

let mailTransporter = null;

function getTransporter() {
  if (mailTransporter) return mailTransporter;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    mailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return mailTransporter;
}

export async function createNotification({ userId, type = 'system', title, message, link = '', metadata = {}, emailTo = null }) {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    link,
    metadata
  });

  emitToUser(userId, 'notification', notification);

  let emailSent = false;
  if (emailTo) {
    const transporter = getTransporter();
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'noreply@workshophub.com',
          to: emailTo,
          subject: `[WorkshopHub] ${title}`,
          text: message
        });
        emailSent = true;
      } catch (err) {
        console.warn(`Email delivery skipped/failed for ${emailTo}:`, err.message);
      }
    }
  }

  return { notification, emailSent };
}
