import rateLimit from 'express-rate-limit';

/**
 * Rate limiter middleware to prevent spamming the complaint submission endpoint.
 * Allows at most 15 complaint creations per 15-minute window per IP.
 */
export const complaintSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 15, // limit each IP to 15 submissions per window
  message: {
    error: 'Submission rate limit reached. To prevent spam, please wait a few minutes before submitting another complaint.'
  },
  standardHeaders: true,
  legacyHeaders: false
});
