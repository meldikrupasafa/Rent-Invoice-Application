'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Products', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false
      },
      shortCode: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      title: {
        type: Sequelize.STRING,
        allowNull: true
      },
      categoryId: {
        type: Sequelize.UUID,
        references: {
          model: 'Categories',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        allowNull: true
      },
      totalStock: {
        type: Sequelize.INTEGER,
        defaultValue: 1
      },
      unit: {
        type: Sequelize.STRING,
        defaultValue: 'PCS'
      },
      rentPrice: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      salePrice: {
        type: Sequelize.DECIMAL(10, 2),
        defaultValue: 0.0
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      photoUrls: {
        type: Sequelize.JSONB,
        defaultValue: []
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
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

    await queryInterface.addIndex('Products', ['shortCode']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Products');
  }
};
