import 'express-session';

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: string;
      fullName: string;
      email: string;
      role: string;
      mobile?: string;
    } | null;
    toast?: {
      type: 'success' | 'error' | 'warning' | 'info';
      message: string;
    } | null;
    formDraft?: Record<string, any> | null;
  }
}
