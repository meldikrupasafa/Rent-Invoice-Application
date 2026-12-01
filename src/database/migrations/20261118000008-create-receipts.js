'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Receipts', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      receiptSeries: {
        type: Sequelize.STRING,
        defaultValue: 'RC'
      },
      receiptNo: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      entryDate: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      customerId: {
        type: Sequelize.UUID,
        references: {
          model: 'Customers',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
        allowNull: false
      },
      invoiceId: {
        type: Sequelize.UUID,
        references: {
          model: 'Invoices',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        allowNull: true
      },
      receivedAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      discountAllowed: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      paymentMode: {
        type: Sequelize.ENUM('CASH IN HAND', 'BANK AC', 'UPI'),
        defaultValue: 'CASH IN HAND'
      },
      transactionRef: {
        type: Sequelize.STRING,
        allowNull: true
      },
      notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      }
    });

    await queryInterface.addIndex('Receipts', ['customerId']);
    await queryInterface.addIndex('Receipts', ['invoiceId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Receipts');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Receipts_paymentMode";');
  }
};
