import { Request, Response } from 'express';

export abstract class BaseController {
  constructor() {
    const proto = Object.getPrototypeOf(this);
    Object.getOwnPropertyNames(proto).forEach((prop) => {
      if (prop !== 'constructor' && typeof (this as any)[prop] === 'function') {
        (this as any)[prop] = (this as any)[prop].bind(this);
      }
    });
  }

  renderView(res: Response, view: string, data: Record<string, any> = {}): void {
    res.render(view, {
      formDraft: res.locals.formDraft || null,
      ...data,
      user: res.locals.user || null,
      currentPath: res.locals.currentPath || '',
      toast: res.locals.toast || null
    });
  }

  protected wantsJson(req: Request): boolean {
    return Boolean(
      req.xhr ||
      req.headers['x-requested-with'] === 'XMLHttpRequest' ||
      req.headers.accept?.includes('json')
    );
  }

  jsonOk(res: Response, data: Record<string, any> = {}, message: string = 'Success'): Response {
    return res.status(200).json({ success: true, message, data });
  }

  jsonCreated(
    res: Response,
    data: Record<string, any> = {},
    message: string = 'Created successfully'
  ): Response {
    return res.status(201).json({ success: true, message, data });
  }

  redirectWithToast(
    res: Response,
    url: string,
    type: 'success' | 'error' | 'warning' | 'info',
    message: string
  ): void {
    if (res.req.session) {
      res.req.session.toast = { type, message };
      res.req.session.save((err) => {
        if (err) {
          console.error('Session save error in redirectWithToast:', err);
        }
        res.redirect(url);
      });
      return;
    }
    res.redirect(url);
  }
}

(BaseController as any).BaseController = BaseController;
(BaseController as any).default = BaseController;
module.exports = BaseController;
