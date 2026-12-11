import { NextFunction, Request, Response } from "express";
import status from "http-status";

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
}

export const createRateLimiter = ({
  windowMs,
  max,
  message = "Too many requests, please try again later.",
}: RateLimitOptions) => {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const windowStart = now - windowMs;

    const timestamps = (hits.get(key) || []).filter((ts) => ts > windowStart);

    if (timestamps.length >= max) {
      const oldest = timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(status.TOO_MANY_REQUESTS).json({
        success: false,
        message,
      });
    }

    timestamps.push(now);
    hits.set(key, timestamps);

    // Prevent unbounded growth on long-lived instances
    if (hits.size > 1000) {
      for (const [k, list] of hits.entries()) {
        const active = list.filter((ts) => ts > windowStart);
        if (active.length === 0) {
          hits.delete(k);
        } else {
          hits.set(k, active);
        }
      }
    }

    next();
  };
};
