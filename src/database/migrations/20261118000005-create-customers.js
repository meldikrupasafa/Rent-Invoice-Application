'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Customers', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      fullName: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mobilePrimary: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mobileSecondary: {
        type: Sequelize.STRING,
        allowNull: true
      },
      whatsappNo: {
        type: Sequelize.STRING,
        allowNull: true
      },
      billingAddress: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      shippingAddress: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      gstNumber: {
        type: Sequelize.STRING,
        allowNull: true
      },
      upiId: {
        type: Sequelize.STRING,
        allowNull: true
      },
      photoUrls: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      saveToContacts: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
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

    await queryInterface.addIndex('Customers', ['mobilePrimary']);
    await queryInterface.addIndex('Customers', ['fullName']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Customers');
  }
};
