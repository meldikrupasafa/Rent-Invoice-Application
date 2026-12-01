'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'BusinessProfiles',
      [
        {
          id: '22222222-2222-4222-a222-222222222222',
          businessName: 'MELDI KRUPA SAFA',
          address: 'Rangali Street',
          city: 'Botad',
          state: 'Gujarat',
          country: 'India',
          pincode: '364710',
          phonePrimary: '6352821777',
          phoneSecondary: '7211180283',
          email: 'meldikrupaprintstudio@gmail.com',
          upiId: '6352821777@upi',
          invoicePrefix: 'RNT',
          receiptPrefix: 'RC',
          termsConditions:
            'Received the above goods under the terms & conditions mentioned below. E. & O. E',
          logoPath: '/assets/logo.jpg',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete(
      'BusinessProfiles',
      { id: '22222222-2222-4222-a222-222222222222' },
      {}
    );
  }
};
