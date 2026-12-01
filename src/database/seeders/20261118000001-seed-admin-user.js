'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('UZ)jDTdrN+CM1-0>A0', salt);

    await queryInterface.bulkInsert(
      'Users',
      [
        {
          id: 'b27fed95-0241-42c4-8e94-3318c3536cc2',
          fullName: 'Meldi Krupa Safa Admin',
          email: 'meldikrupasafa@gmail.com',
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
    await queryInterface.bulkDelete('Users', { email: 'meldikrupasafa@gmail.com' }, {});
  }
};
