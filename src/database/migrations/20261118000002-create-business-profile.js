'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('BusinessProfiles', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      businessName: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'MELDI KRUPA SAFA'
      },
      address: {
        type: Sequelize.STRING,
        defaultValue: 'Rangali Street'
      },
      city: {
        type: Sequelize.STRING,
        defaultValue: 'Botad'
      },
      state: {
        type: Sequelize.STRING,
        defaultValue: 'Gujarat'
      },
      country: {
        type: Sequelize.STRING,
        defaultValue: 'India'
      },
      pincode: {
        type: Sequelize.STRING,
        defaultValue: '364710'
      },
      phonePrimary: {
        type: Sequelize.STRING,
        defaultValue: '6352821777'
      },
      phoneSecondary: {
        type: Sequelize.STRING,
        defaultValue: '7211180283'
      },
      email: {
        type: Sequelize.STRING,
        defaultValue: 'meldikrupaprintstudio@gmail.com'
      },
      upiId: {
        type: Sequelize.STRING,
        defaultValue: '6352821777@upi'
      },
      invoicePrefix: {
        type: Sequelize.STRING,
        defaultValue: 'RNT'
      },
      receiptPrefix: {
        type: Sequelize.STRING,
        defaultValue: 'RC'
      },
      termsConditions: {
        type: Sequelize.TEXT,
        defaultValue:
          'Received the above goods under the terms & conditions mentioned below. E. & O. E'
      },
      logoPath: {
        type: Sequelize.STRING,
        defaultValue: '/assets/logo.jpg'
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('BusinessProfiles');
  }
};
