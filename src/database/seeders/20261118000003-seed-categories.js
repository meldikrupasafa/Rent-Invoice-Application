'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'Categories',
      [
        {
          id: '33333333-3333-4333-a333-333333333331',
          name: 'Wedding Safa / Pagdi',
          slug: 'safa-pagdi',
          description: 'Traditional and designer wedding turbans and safas',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '33333333-3333-4333-a333-333333333332',
          name: 'Sherwani & Indo-Western',
          slug: 'sherwani-indo-western',
          description: 'Groom and barati wedding suits and sherwanis',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '33333333-3333-4333-a333-333333333333',
          name: 'Kalgi, Brooch & Jewellery',
          slug: 'wedding-jewellery',
          description: 'Groom kalgi, royal pearl necklaces, and wedding brooches',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '33333333-3333-4333-a333-333333333334',
          name: 'Dupatta & Stoles',
          slug: 'dupatta-stoles',
          description: 'Embroidered velvet and silk stoles',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '33333333-3333-4333-a333-333333333335',
          name: 'Mojdi & Footwear',
          slug: 'mojdi-footwear',
          description: 'Traditional wedding juttis and mojdis',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Categories', null, {});
  }
};
