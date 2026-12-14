import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import nodemailer from 'nodemailer';
import { projects } from '../shared/content.js';

export function createApp({ env = process.env, transport, dev = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  // Vercel supplies one trusted proxy hop. Local/standalone servers default to none.
  if (env.VERCEL) app.set('trust proxy', 1);
  app.use(helmet({ contentSecurityPolicy: dev ? false : {
    directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], imgSrc: ["'self'", 'data:'], connectSrc: ["'self'"], fontSrc: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'none'"], upgradeInsecureRequests: null },
  }, strictTransportSecurity: env.NODE_ENV === 'production' ? undefined : false }));
  app.use(express.json({ limit: '8kb' }));
  const configured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS && env.CONTACT_FROM && env.CONTACT_TO);
  const mailer = transport ?? (configured ? nodemailer.createTransport({
    host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 587), secure: env.SMTP_SECURE === 'true',
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 10000, socketTimeout: 15000,
  }) : null);
  app.get('/api/health', (_req, res) => res.json({ ok: true, contactEnabled: Boolean(mailer) }));
  app.get('/api/projects', (_req, res) => res.json({ projects }));
  app.use('/api/contact', rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error: 'Too many attempts. Please try again in 15 minutes or email me directly.' } }));
  app.post('/api/contact', async (req, res) => {
    const origin = req.get('origin');
    const allowedOrigin = env.PUBLIC_ORIGIN || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:4174');
    if (origin && origin !== allowedOrigin) return res.status(403).json({ error: 'This website is not allowed to send this request.' });
    const { name, email, message, subject, website } = req.body || {};
    if (website) return res.status(400).json({ error: 'Please email me directly.' });
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100
      || typeof email !== 'string' || email.length > 254 || !/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(email)
      || typeof message !== 'string' || message.trim().length < 20 || message.length > 4000
      || !['Full-time role', 'Freelance project', 'Collaboration', 'General inquiry'].includes(subject)
      || /[\r\n]/.test(name + email)) {
      return res.status(400).json({ error: 'Check your name, email, inquiry type and message (20–4,000 characters).' });
    }
    if (!mailer) return res.status(503).json({ error: 'The contact form is being connected. Please use the direct email link.' });
    try {
      const result = await mailer.sendMail({
        from: env.CONTACT_FROM, to: env.CONTACT_TO, replyTo: email.trim(),
        subject: `Portfolio inquiry: ${subject}`,
        text: `Name: ${name.trim()}\nEmail: ${email.trim()}\nInquiry: ${subject}\n\n${message.trim()}`,
      });
      if (!result.accepted?.length) throw new Error('Recipient not accepted');
      return res.json({ message: 'Your message was accepted by the email server. Thank you for getting in touch!' });
    } catch {
      return res.status(502).json({ error: 'Email delivery is unavailable right now. Please email me directly.' });
    }
  });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
  app.use((error, _req, res, _next) => res.status(error.status === 413 ? 413 : 400).json({ error: 'The request could not be processed.' }));
  return app;
}
