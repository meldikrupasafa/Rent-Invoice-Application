import { BaseRepository } from './BaseRepository';

export class BusinessProfileRepository extends BaseRepository<any> {
  async getProfile(): Promise<any> {
    let profile = await this.model.findOne();
    if (!profile) {
      profile = await this.create({
        businessName: 'MELDI KRUPA SAFA',
        phonePrimary: '6352821777',
        phoneSecondary: '7211180283',
        email: 'meldikrupaprintstudio@gmail.com',
        upiId: '6352821777@upi'
      });
    }
    return profile;
  }
}

module.exports = BusinessProfileRepository;
