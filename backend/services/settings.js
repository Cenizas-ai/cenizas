import WebsiteSettings from '../models/WebsiteSettings.js';
import CompanyProfile from '../models/CompanyProfile.js';

export async function getSettings() {
  return (await WebsiteSettings.findOne()) || (await WebsiteSettings.create({}));
}
export async function getProfile() {
  return (await CompanyProfile.findOne()) || (await CompanyProfile.create({}));
}
