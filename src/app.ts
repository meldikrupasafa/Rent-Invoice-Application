import express, { Express, Request, Response } from 'express';
import path from 'path';
import session from 'express-session';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

const PgSession = require('connect-pg-simple')(session);
const hpp = require('hpp');
const expressLayouts = require('express-ejs-layouts');

const EnvConfig = require('./config/EnvConfig');
const SecurityConfig = require('./config/SecurityConfig');
const DatabaseConnection = require('./database/DatabaseConnection');
const RateLimitMiddleware = require('./middlewares/RateLimitMiddleware');
const AuthMiddleware = require('./middlewares/AuthMiddleware');
const ErrorHandlerMiddleware = require('./middlewares/ErrorHandlerMiddleware');
const RouterFactory = require('./routes/RouterFactory');

export class ApplicationServer {
  private app: Express;
  private env: any;

  constructor() {
    this.app = express();
    this.env = EnvConfig.get();
    this.configureTrustProxy();
    this.configureViewEngine();
    this.configureMiddlewares();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  configureTrustProxy(): void {
    this.app.set('trust proxy', 1);
  }

  configureViewEngine(): void {
    this.app.use(expressLayouts);
    this.app.set('views', path.resolve('src', 'views'));
    this.app.set('view engine', 'ejs');
    this.app.set('layout', 'layouts/main');
    this.app.set('layout extractScripts', false);
    this.app.set('layout extractStyles', false);
  }

  configureMiddlewares(): void {
    // 1. Static asset serving
    this.app.use(express.static(path.resolve('public')));
    this.app.use('/assets', express.static(path.resolve('assets')));

    // 2. Logging
    if (this.env.NODE_ENV === 'development') {
      this.app.use(
        morgan('dev', {
          skip: (req: Request) =>
            req.url.includes('.well-known/appspecific') || req.url === '/favicon.ico'
        })
      );
    }

    // 3. Security headers & CORS
    this.app.use(SecurityConfig.getHelmetMiddleware());
    this.app.use(SecurityConfig.getCorsMiddleware());
    this.app.use(hpp());

    // 4. Rate Limiting for all requests
    this.app.use(RateLimitMiddleware.api);

    // 5. Body & Cookie Parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
    this.app.use(cookieParser());

    // 6. Session setup with persistent PostgreSQL session store
    const pgPool = DatabaseConnection.getPgPool();
    const sessionStore = new PgSession({
      pool: pgPool,
      tableName: 'session',
      createTableIfMissing: true,
      ttl: 15 * 24 * 60 * 60,
      pruneSessionInterval: 60 * 15
    });

    this.app.use(
      session({
        store: sessionStore,
        secret: this.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        proxy: true,
        cookie: {
          httpOnly: true,
          secure: 'auto',
          sameSite: 'lax',
          maxAge: 15 * 24 * 60 * 60 * 1000
        }
      })
    );

    // 7. Global locals & user session context
    this.app.use(AuthMiddleware.attachUser);
  }

  configureRoutes(): void {
    this.app.get(
      '/.well-known/appspecific/com.chrome.devtools.json',
      (req: Request, res: Response) => {
        res.status(204).end();
      }
    );

    this.app.get('/favicon.ico', (req: Request, res: Response) => {
      res.sendFile(path.resolve('public', 'icons', 'icon-72x72.png'));
    });

    this.app.use('/', RouterFactory.createMasterRouter());

    this.app.use((req: Request, res: Response) => {
      res.status(404).render('pages/error', {
        statusCode: 404,
        message: 'The requested page or resource could not be found.',
        errors: []
      });
    });
  }

  configureErrorHandling(): void {
    this.app.use(ErrorHandlerMiddleware.handle);
  }

  getApp(): Express {
    return this.app;
  }
}

module.exports = ApplicationServer;
