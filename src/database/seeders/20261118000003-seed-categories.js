'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert(
      'Categories',
      [
        {
          id: 'e5ac4af4-1ab9-4d21-9083-107410d05c18',
          name: 'Wedding Safa / Pagdi',
          slug: 'safa-pagdi',
          description: 'Traditional and designer wedding turbans and safas',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '68295d9a-d894-44c6-962f-5ba447b4c42b',
          name: 'Sherwani & Indo-Western',
          slug: 'sherwani-indo-western',
          description: 'Groom and barati wedding suits and sherwanis',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '17cea27e-ce9b-4f37-a06f-54a71122fc91',
          name: 'Kalgi, Brooch & Jewellery',
          slug: 'wedding-jewellery',
          description: 'Groom kalgi, royal pearl necklaces, and wedding brooches',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'e202f6df-da99-448e-b4b4-04c1a7222894',
          name: 'Dupatta & Stoles',
          slug: 'dupatta-stoles',
          description: 'Embroidered velvet and silk stoles',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'e3f62190-9514-4045-a028-3fe5aac8c6c7',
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
