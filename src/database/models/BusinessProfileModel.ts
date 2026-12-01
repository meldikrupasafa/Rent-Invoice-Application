import { DataTypes, Sequelize } from 'sequelize';
const BaseModel = require('./BaseModel');

export class BusinessProfileModel extends BaseModel {
  declare id: string;
  declare businessName: string;
  declare address: string;
  declare city: string;
  declare state: string;
  declare country: string;
  declare pincode: string;
  declare phonePrimary: string;
  declare phoneSecondary: string;
  declare email: string;
  declare upiId: string;
  declare invoicePrefix: string;
  declare receiptPrefix: string;
  declare termsConditions: string;
  declare logoPath: string;

  static initModel(sequelize: Sequelize): typeof BusinessProfileModel {
    return super.init(
      {
        id: {
          type: DataTypes.UUID,
          defaultValue: DataTypes.UUIDV4,
          primaryKey: true
        },
        businessName: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: 'MELDI KRUPA SAFA'
        },
        address: {
          type: DataTypes.STRING,
          defaultValue: 'Rangali Street'
        },
        city: {
          type: DataTypes.STRING,
          defaultValue: 'Botad'
        },
        state: {
          type: DataTypes.STRING,
          defaultValue: 'Gujarat'
        },
        country: {
          type: DataTypes.STRING,
          defaultValue: 'India'
        },
        pincode: {
          type: DataTypes.STRING,
          defaultValue: '364710'
        },
        phonePrimary: {
          type: DataTypes.STRING,
          defaultValue: '6352821777'
        },
        phoneSecondary: {
          type: DataTypes.STRING,
          defaultValue: '7211180283'
        },
        email: {
          type: DataTypes.STRING,
          defaultValue: 'meldikrupaprintstudio@gmail.com'
        },
        upiId: {
          type: DataTypes.STRING,
          defaultValue: '6352821777@upi'
        },
        invoicePrefix: {
          type: DataTypes.STRING,
          defaultValue: 'RNT'
        },
        receiptPrefix: {
          type: DataTypes.STRING,
          defaultValue: 'RC'
        },
        termsConditions: {
          type: DataTypes.TEXT,
          defaultValue:
            'Received the above goods under the terms & conditions mentioned below. E. & O. E'
        },
        logoPath: {
          type: DataTypes.STRING,
          defaultValue: '/assets/logo.jpg'
        }
      },
      {
        sequelize,
        modelName: 'BusinessProfile',
        tableName: 'BusinessProfiles',
        timestamps: true
      }
    ) as typeof BusinessProfileModel;
  }

  static associate(models: any): void {}
}

module.exports = BusinessProfileModel;
