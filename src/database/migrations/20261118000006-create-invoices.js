'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Invoices', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      series: {
        type: Sequelize.STRING,
        defaultValue: 'RNT'
      },
      billNo: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      invoiceNumber: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      invoiceType: {
        type: Sequelize.ENUM('rent', 'sale'),
        defaultValue: 'rent'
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
      subTotal: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      discountType: {
        type: Sequelize.ENUM('fixed', 'percentage'),
        defaultValue: 'fixed'
      },
      discountValue: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      totalAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      advanceAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      paymentMode: {
        type: Sequelize.ENUM('CASH IN HAND', 'BANK AC', 'RAZORPAY', 'UPI'),
        defaultValue: 'CASH IN HAND'
      },
      depositAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      depositReceived: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      depositPending: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      pendingAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      status: {
        type: Sequelize.ENUM('booked', 'ready', 'delivered', 'returned', 'completed', 'cancelled'),
        defaultValue: 'booked'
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

    await queryInterface.addIndex('Invoices', ['invoiceNumber']);
    await queryInterface.addIndex('Invoices', ['customerId']);
    await queryInterface.addIndex('Invoices', ['status']);
    await queryInterface.addIndex('Invoices', ['entryDate']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Invoices');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Invoices_invoiceType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Invoices_discountType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Invoices_paymentMode";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_Invoices_status";');
  }
};
