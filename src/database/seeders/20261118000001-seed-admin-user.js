'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Admin@123', salt);

    await queryInterface.bulkInsert(
      'Users',
      [
        {
          id: '11111111-1111-4111-a111-111111111111',
          fullName: 'Meldi Krupa Safa Admin',
          email: 'admin@meldikrupasafa.com',
          passwordHash,
          role: 'admin',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', { email: 'admin@meldikrupasafa.com' }, {});
  }
};
