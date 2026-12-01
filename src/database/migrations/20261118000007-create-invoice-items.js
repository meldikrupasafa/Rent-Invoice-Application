'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('InvoiceItems', {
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
      productId: {
        type: Sequelize.UUID,
        references: {
          model: 'Products',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        allowNull: true
      },
      productNameSnapshot: {
        type: Sequelize.STRING,
        allowNull: true
      },
      productCodeSnapshot: {
        type: Sequelize.STRING,
        allowNull: true
      },
      photoSnapshot: {
        type: Sequelize.STRING,
        allowNull: true
      },
      deliveryDateTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      returnDateTime: {
        type: Sequelize.DATE,
        allowNull: true
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      quantity: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      rate: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      totalAmount: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      itemStatus: {
        type: Sequelize.ENUM('booked', 'ready', 'delivered', 'returned'),
        defaultValue: 'booked'
      },
      readyAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      deliveredAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      returnedAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      startKm: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      remarks: {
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

    await queryInterface.addIndex('InvoiceItems', ['invoiceId']);
    await queryInterface.addIndex('InvoiceItems', ['productId']);
    await queryInterface.addIndex('InvoiceItems', ['deliveryDateTime', 'returnDateTime']);
    await queryInterface.addIndex('InvoiceItems', ['itemStatus']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('InvoiceItems');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_InvoiceItems_itemStatus";');
  }
};
