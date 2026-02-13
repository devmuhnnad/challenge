import { Request, Response, NextFunction } from 'express';

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  // Log after response is sent
  res.on('finish', () => {
    const duration = Date.now() - start;
    const { method, originalUrl } = req;
    const { statusCode } = res;
    
    const statusEmoji = statusCode >= 500 ? '❌' : statusCode >= 400 ? '⚠️' : '✓';
    
    console.log(
      `${statusEmoji} ${method.padEnd(6)} ${originalUrl.padEnd(40)} ${statusCode} ${duration}ms`
    );
  });

  next();
}
