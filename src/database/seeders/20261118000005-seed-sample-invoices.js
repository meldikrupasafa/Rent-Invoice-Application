'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Seed Customers from video & PDF
    const customerAkashId = '55555555-5555-5555-a555-555555555501';
    const customerSandipId = '55555555-5555-5555-a555-555555555502';
    const customerDabhiId = '55555555-5555-5555-a555-555555555503';
    const customerIzazId = '55555555-5555-5555-a555-555555555504';
    const customerSanjayId = '55555555-5555-5555-a555-555555555505';

    await queryInterface.bulkInsert(
      'Customers',
      [
        {
          id: customerAkashId,
          fullName: 'AKASH DILIPBHAI PATADIYA',
          mobilePrimary: '6352821777',
          mobileSecondary: '7211180283',
          whatsappNo: '6352821777',
          billingAddress: 'botad',
          shippingAddress: 'botad',
          gstNumber: null,
          upiId: '6352821777@upi',
          photoUrls: JSON.stringify(['/assets/logo.jpg']),
          saveToContacts: true,
          createdAt: new Date('2026-11-15T10:00:00Z'),
          updatedAt: new Date('2026-11-15T10:00:00Z')
        },
        {
          id: customerSandipId,
          fullName: 'SANDIPBHAI PARMAR',
          mobilePrimary: '9824051762',
          mobileSecondary: '9737246233',
          whatsappNo: '9824051762',
          billingAddress: 'botad',
          shippingAddress: 'botad',
          gstNumber: null,
          upiId: null,
          photoUrls: JSON.stringify([]),
          saveToContacts: true,
          createdAt: new Date('2026-11-15T11:00:00Z'),
          updatedAt: new Date('2026-11-15T11:00:00Z')
        },
        {
          id: customerDabhiId,
          fullName: 'DABHI PRAKASHBHAI AMBARAMBHAI',
          mobilePrimary: '7490806673',
          mobileSecondary: '7874556381',
          whatsappNo: '7490806673',
          billingAddress: 'botad',
          shippingAddress: 'botad',
          gstNumber: null,
          upiId: null,
          photoUrls: JSON.stringify([]),
          saveToContacts: true,
          createdAt: new Date('2026-11-15T12:00:00Z'),
          updatedAt: new Date('2026-11-15T12:00:00Z')
        },
        {
          id: customerIzazId,
          fullName: 'IZAZ SIDHHATAR',
          mobilePrimary: '8200747800',
          mobileSecondary: '8849045788',
          whatsappNo: '8200747800',
          billingAddress: 'botad',
          shippingAddress: 'botad',
          gstNumber: null,
          upiId: null,
          photoUrls: JSON.stringify([]),
          saveToContacts: true,
          createdAt: new Date('2026-11-15T13:00:00Z'),
          updatedAt: new Date('2026-11-15T13:00:00Z')
        },
        {
          id: customerSanjayId,
          fullName: 'SANJAYBHAI RABARI',
          mobilePrimary: '9428717101',
          mobileSecondary: '9313590959',
          whatsappNo: '9428717101',
          billingAddress: 'khijadiya',
          shippingAddress: 'khijadiya',
          gstNumber: null,
          upiId: null,
          photoUrls: JSON.stringify([]),
          saveToContacts: true,
          createdAt: new Date('2026-11-14T10:00:00Z'),
          updatedAt: new Date('2026-11-14T10:00:00Z')
        }
      ],
      {}
    );

    // 2. Seed Invoice RNT# 30 (From RentInvoice.pdf)
    const invoiceId30 = '66666666-6666-6666-a666-666666666630';
    await queryInterface.bulkInsert(
      'Invoices',
      [
        {
          id: invoiceId30,
          series: 'RNT',
          billNo: 30,
          invoiceNumber: 'RNT# 30',
          invoiceType: 'rent',
          entryDate: new Date('2026-11-15T22:33:00Z'),
          customerId: customerAkashId,
          subTotal: 800.0,
          discountType: 'fixed',
          discountValue: 300.0,
          totalAmount: 500.0, // 800 - 300 discount = 500 total
          advanceAmount: 500.0, // 500 paid as advance
          paymentMode: 'CASH IN HAND',
          depositAmount: 0.0,
          depositReceived: 0.0,
          depositPending: 0.0,
          pendingAmount: 0.0,
          status: 'booked',
          notes: 'Wedding safa booking for Akash Dilipbhai Patadiya',
          createdAt: new Date('2026-11-15T22:33:00Z'),
          updatedAt: new Date('2026-11-15T22:33:00Z')
        }
      ],
      {}
    );

    // 3. Seed Invoice Items for RNT# 30
    await queryInterface.bulkInsert(
      'InvoiceItems',
      [
        {
          id: '77777777-7777-7777-a777-777777777701',
          invoiceId: invoiceId30,
          productId: '44444444-4444-4444-a444-444444444403', // S-3
          productNameSnapshot: 'Groom Royal Cream Wedding Safa',
          productCodeSnapshot: 'S-3',
          photoSnapshot: '/assets/logo.jpg',
          deliveryDateTime: new Date('2027-01-07T17:00:00Z'),
          returnDateTime: new Date('2027-01-10T22:00:00Z'),
          description: 'box paking 23 size',
          quantity: 1,
          rate: 800.0,
          totalAmount: 800.0,
          itemStatus: 'booked',
          startKm: 0,
          remarks: 'Handle with care. Box packaging size 23.',
          createdAt: new Date('2026-11-15T22:33:00Z'),
          updatedAt: new Date('2026-11-15T22:33:00Z')
        }
      ],
      {}
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('InvoiceItems', null, {});
    await queryInterface.bulkDelete('Invoices', null, {});
    await queryInterface.bulkDelete('Customers', null, {});
  }
};
