const ApplicationServer = require('./app');
const DatabaseConnection = require('./database/DatabaseConnection');
const EnvConfig = require('./config/EnvConfig');

export class Bootstrapper {
  static async start(): Promise<void> {
    const env = EnvConfig.get();
    console.log(`🚀 Initializing Meldi Krupa Safa Rent Invoice Application...`);

    // 1. Verify Database
    const dbConnected = await DatabaseConnection.testConnection();
    if (!dbConnected) {
      console.error('❌ Database connection failed. Please ensure PostgreSQL is running.');
      process.exit(1);
    }

    // 2. Start HTTP Server
    const serverInstance = new ApplicationServer();
    const app = serverInstance.getApp();

    const server = app.listen(env.PORT, () => {
      console.log(`====================================================`);
      console.log(`🏰 MELDI KRUPA SAFA - RENT INVOICE SYSTEM IS LIVE`);
      console.log(`📡 URL: http://localhost:${env.PORT}`);
      console.log(`📱 Mode: ${env.NODE_ENV}`);
      console.log(`====================================================`);
    });

    // Graceful Shutdown
    const shutdown = async (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        try {
          const sequelize = DatabaseConnection.getInstance();
          await sequelize.close();
          if (DatabaseConnection.pgPool) {
            await DatabaseConnection.pgPool.end();
          }
          console.log('✅ PostgreSQL connection closed.');
          process.exit(0);
        } catch (err) {
          console.error('Error during database disconnect:', err);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    process.on('unhandledRejection', (reason: any, promise: any) => {
      console.error('⚠️ [Process] Unhandled Promise Rejection at:', promise, 'reason:', reason);
    });

    process.on('uncaughtException', (err: any) => {
      console.error('💥 [Process] Uncaught Exception:', err);
    });
  }
}

if (require.main === module) {
  Bootstrapper.start().catch((err) => {
    console.error('Fatal initialization error:', err);
    process.exit(1);
  });
}

module.exports = Bootstrapper;
