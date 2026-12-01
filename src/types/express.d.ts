declare global {
  namespace Express {
    interface User {
      id: string;
      fullName: string;
      email: string;
      role: string;
    }

    interface Request {
      user?: User | null;
    }
  }
}

export {};
