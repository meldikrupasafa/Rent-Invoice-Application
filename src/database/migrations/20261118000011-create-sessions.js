'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      const tables = await queryInterface.showAllTables();
      const tableExists = tables
        .map((t) => (typeof t === 'string' ? t : t.tableName))
        .includes('session');
      if (!tableExists) {
        await queryInterface.createTable('session', {
          sid: {
            type: Sequelize.STRING,
            primaryKey: true,
            allowNull: false
          },
          sess: {
            type: Sequelize.JSON,
            allowNull: false
          },
          expire: {
            type: Sequelize.DATE(6),
            allowNull: false
          }
        });
      }
      await queryInterface.addIndex('session', ['expire'], {
        name: 'IDX_session_expire'
      });
    } catch (err) {
      // If table or index already exists, proceed cleanly
      if (!err.message.includes('already exists')) {
        throw err;
      }
    }
  },

  async down(queryInterface) {
    try {
      await queryInterface.dropTable('session');
    } catch (_) {}
  }
};
