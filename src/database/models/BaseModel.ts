import { Model } from 'sequelize';

export class BaseModel<
  TModelAttributes extends {} = any,
  TCreationAttributes extends {} = TModelAttributes
> extends Model<TModelAttributes, TCreationAttributes> {
  // Common hooks or class methods for all models
}

(BaseModel as any).BaseModel = BaseModel;
(BaseModel as any).default = BaseModel;
module.exports = BaseModel;
