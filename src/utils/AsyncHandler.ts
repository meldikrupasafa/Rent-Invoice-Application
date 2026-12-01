import { Request, Response, NextFunction, RequestHandler } from 'express';

export class AsyncHandler {
  /**
   * Wraps an async route handler to forward errors to next()
   */
  static wrap(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
  ): RequestHandler {
    return (req: Request, res: Response, next: NextFunction) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }
}

module.exports = AsyncHandler;
