'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Deposits', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      invoiceId: {
        type: Sequelize.UUID,
        references: {
          model: 'Invoices',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
        allowNull: false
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
      transactionType: {
        type: Sequelize.ENUM('received', 'refunded'),
        defaultValue: 'received'
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      paymentMode: {
        type: Sequelize.ENUM('CASH IN HAND', 'BANK AC', 'UPI'),
        defaultValue: 'CASH IN HAND'
      },
      transactionDate: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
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

    await queryInterface.addIndex('Deposits', ['invoiceId']);
    await queryInterface.addIndex('Deposits', ['customerId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Deposits');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Deposits_transactionType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Deposits_paymentMode";');
  }
};
