'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const safaCategoryId = '33333333-3333-4333-a333-333333333331';
    const indoCategoryId = '33333333-3333-4333-a333-333333333332';

    await queryInterface.bulkInsert(
      'Products',
      [
        {
          id: '44444444-4444-4444-a444-444444444401',
          shortCode: 'S-1',
          title: 'Royal Ivory Wedding Safa',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 800.0,
          salePrice: 2200.0,
          description: 'Ivory royal turban with zari border and designer pleats',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444402',
          shortCode: 'S-2',
          title: 'Pink Heritage Safa',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 800.0,
          salePrice: 2200.0,
          description: 'Traditional Gujarati pink wedding safa with golden feather kalgi loop',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444403',
          shortCode: 'S-3',
          title: 'Groom Royal Cream Wedding Safa',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 800.0,
          salePrice: 2500.0,
          description:
            'Featured in RentInvoice.pdf: Premium cream textured turban with designer brooch mount',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444404',
          shortCode: 'S-11',
          title: 'Silk Multi-color Barati Safa',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Pure silk vibrant floral printed safa cloth',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444405',
          shortCode: 'S-12',
          title: 'Multi-Color Designer Pagdi',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Multi-layer Rajasthani style groom turban with golden brooch',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444406',
          shortCode: 'S-13',
          title: 'Maroon Velvet Embroidered Safa',
          categoryId: safaCategoryId,
          totalStock: 1,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Deep maroon velvet safa with hand-worked zardozi embellishments',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444407',
          shortCode: 'S-14 multy',
          title: 'Multi-Pattern Wedding Turban Roll',
          categoryId: safaCategoryId,
          totalStock: 5,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Multi-tone groom party turban rolls with festive golden foil',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444408',
          shortCode: 'S-15',
          title: 'Rani Pink Silk Safa',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Bright rani pink pure silk safa',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444409',
          shortCode: 'S-16',
          title: 'Red Wedding Embroidered Safa',
          categoryId: safaCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Bridal matching red groom safa with golden thread work',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444410',
          shortCode: 'ow -1',
          title: 'Indo-Western Silver Stole Attire',
          categoryId: indoCategoryId,
          totalStock: 2,
          unit: 'PCS',
          rentPrice: 1000.0,
          salePrice: 0.0,
          description: 'Silver-grey brocade Indo-Western accessories with matching safa',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '44444444-4444-4444-a444-444444444411',
          shortCode: 'golden lans',
          title: 'Royal Golden Lens Kalgi & Safa Combo',
          categoryId: safaCategoryId,
          totalStock: 1,
          unit: 'PCS',
          rentPrice: 2500.0,
          salePrice: 0.0,
          description: 'High-end gold-plated kalgi with royal golden tissue fabric safa',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Products', null, {});
  }
};
