import { Sequelize } from 'sequelize';
import { Pool } from 'pg';
const DatabaseConfig = require('../config/DatabaseConfig');

export class DatabaseConnection {
  static instance: Sequelize | null = null;
  static pgPool: Pool | null = null;

  static getInstance(): Sequelize {
    if (!this.instance) {
      const config = DatabaseConfig.getConfig();
      this.instance = new Sequelize(config.database!, config.username!, config.password, {
        host: config.host,
        port: config.port,
        dialect: config.dialect as any,
        logging: config.logging || false,
        ...(config.dialectOptions ? { dialectOptions: config.dialectOptions } : {}),
        pool: config.pool || {
          max: 10,
          min: 0,
          acquire: 30000,
          idle: 10000
        }
      });
    }
    return this.instance;
  }

  static getPgPool(): Pool {
    if (!this.pgPool) {
      const config = DatabaseConfig.getConfig();
      this.pgPool = new Pool({
        user: config.username,
        password: config.password,
        host: config.host,
        port: config.port,
        database: config.database,
        ...(config.dialectOptions?.ssl ? { ssl: { rejectUnauthorized: false } } : {}),
        max: 5,
        idleTimeoutMillis: 30000
      });
    }
    return this.pgPool;
  }

  static async testConnection(): Promise<boolean> {
    const sequelize = this.getInstance();
    try {
      await sequelize.authenticate();
      console.log('✅ PostgreSQL database connected successfully.');
      return true;
    } catch (error: any) {
      console.error('❌ Unable to connect to the PostgreSQL database:', error.message);
      return false;
    }
  }
}

module.exports = DatabaseConnection;
