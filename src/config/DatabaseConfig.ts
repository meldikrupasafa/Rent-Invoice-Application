const dbConfigs = require('./database');
const EnvConfig = require('./EnvConfig');

export interface IDatabaseConfigEntry {
  username?: string;
  password?: string;
  database?: string;
  host?: string;
  port?: number;
  dialect?: string;
  logging?: boolean | ((sql: string, timing?: number) => void);
  dialectOptions?: {
    ssl?: {
      require: boolean;
      rejectUnauthorized: boolean;
    };
  };
  pool?: {
    max?: number;
    min?: number;
    acquire?: number;
    idle?: number;
  };
}

export class DatabaseConfig {
  static getConfig(): IDatabaseConfigEntry {
    const env = EnvConfig.get().NODE_ENV || 'development';
    return dbConfigs[env] || dbConfigs.development;
  }
}

module.exports = DatabaseConfig;
