'use strict';

const TABLES = [
  'Invoices',
  'InvoiceItems',
  'Products',
  'Customers',
  'Expenses',
  'Receipts',
  'Deposits'
];

module.exports = {
  async up(queryInterface, Sequelize) {
    for (const table of TABLES) {
      try {
        await queryInterface.addColumn(table, 'deletedAt', {
          type: Sequelize.DATE,
          allowNull: true
        });
        await queryInterface.addIndex(table, ['deletedAt'], {
          name: `idx_${table.toLowerCase()}_deleted_at`
        });
      } catch (err) {
        console.warn(`Could not add deletedAt to ${table}:`, err.message);
      }
    }
  },

  async down(queryInterface) {
    for (const table of TABLES) {
      try {
        await queryInterface.removeIndex(table, `idx_${table.toLowerCase()}_deleted_at`);
        await queryInterface.removeColumn(table, 'deletedAt');
      } catch (err) {
        console.warn(`Could not remove deletedAt from ${table}:`, err.message);
      }
    }
  }
};
