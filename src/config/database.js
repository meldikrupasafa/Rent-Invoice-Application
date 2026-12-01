require('dotenv').config();

const isSslEnabled = () => {
  const dbHost = process.env.DB_HOST || '';
  return process.env.DB_SSL === 'true' || dbHost.includes('supabase');
};

const getDialectOptions = () => {
  if (!isSslEnabled()) return undefined;
  return {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  };
};

const dialectOptions = getDialectOptions();

module.exports = {
  development: {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'Vishvas@123',
    database: process.env.DB_NAME || 'rent_invoice_db',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false,
    ...(dialectOptions ? { dialectOptions } : {})
  },
  test: {
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'Vishvas@123',
    database: (process.env.DB_NAME || 'rent_invoice_db') + '_test',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false,
    ...(dialectOptions ? { dialectOptions } : {}),
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000
    }
  }
};
