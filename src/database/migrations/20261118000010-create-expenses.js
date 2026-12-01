'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Expenses', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false
      },
      category: {
        type: Sequelize.STRING,
        defaultValue: 'General'
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      paymentMode: {
        type: Sequelize.ENUM('CASH IN HAND', 'BANK AC'),
        defaultValue: 'CASH IN HAND'
      },
      expenseDate: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.fn('NOW')
      },
      receiptUrl: {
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

    await queryInterface.addIndex('Expenses', ['expenseDate']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Expenses');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Expenses_paymentMode";');
  }
};
