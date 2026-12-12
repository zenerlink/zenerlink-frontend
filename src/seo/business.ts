// Zenerlink Business: the /business page on zenerlink.ng (also prerendered
// for search engines) and the agent site at business.zenerlink.ng.
import type { PageSeo } from './site';

export const BUSINESS: PageSeo = {
  path: '/business',
  title: 'Zenerlink Business | Sell Electricity and Earn on Every Sale',
  description:
    'Sell prepaid electricity tokens for every Nigerian DisCo from your shop or POS. Earn on every sale, send tokens to customers by SMS, and track your earnings.',
};

// Where agents sign up and sign in.
export const BUSINESS_URL = ((import.meta.env?.VITE_BUSINESS_URL as string | undefined) || 'https://business.zenerlink.ng').replace(/\/$/, '');

export const BUSINESS_HERO = {
  heading: 'Sell electricity. Earn on every sale.',
  body: 'Zenerlink Business is for POS operators, shops and vendors. Sell tokens for every DisCo in Nigeria, send them to your customers by SMS, and earn on each sale.',
};

export const BUSINESS_STEPS: [string, string][] = [
  ['Apply', 'Tell us about your business. We check your details and approve you, usually within a day or two.'],
  ['Fund your business wallet', 'Top up by bank transfer from any bank app. Your balance is ready to sell from straight away.'],
  ['Sell and earn', 'Enter the meter number and amount. We confirm the name on the meter, the token goes to your customer, and you earn on the sale.'],
];

export const BUSINESS_FEATURES: [string, string][] = [
  ['Every DisCo', 'Ikeja, Eko, Abuja, Port Harcourt and every other DisCo in one place.'],
  ['Name check', 'See the name on the meter before you sell, so tokens never go to the wrong meter.'],
  ['Token to the customer', 'The token goes to your customer by SMS, so there’s nothing to copy or reprint.'],
  ['Earnings you can see', 'Every sale and what you earned on it, today, this week and this month.'],
  ['Receipts', 'Share or print a receipt with your business name on it.'],
  ['Help when a token fails', 'We check with the DisCo and sort out tokens that don’t load, so you keep your customers.'],
];

export const BUSINESS_FOR = ['POS operators', 'Shops and supermarkets', 'Electricity vendors', 'Estate and property offices'];

export const BUSINESS_FAQS: [string, string][] = [
  ['How much do I earn?', 'You earn a share of the commission on every successful sale. It depends on the DisCo, and you’ll see your exact rates once you’re approved.'],
  ['What does it cost to join?', 'Nothing. There’s no sign-up fee and no monthly fee.'],
  ['What do I need to apply?', 'A Zenerlink account, your business name, a Nigerian phone number and where you sell. We may ask for your BVN or an ID before you start selling.'],
  ['Do my customers need the Zenerlink app?', 'No. They just need a phone that can receive an SMS, or you can print the token for them.'],
  ['Who is behind Zenerlink?', 'Zenerlink is a product of Zieon Energies Ltd, RC 9519634, a Nigerian energy company.'],
];

export const BUSINESS_TYPES: [string, string][] = [
  ['pos', 'POS operator'],
  ['shop', 'Shop or supermarket'],
  ['vendor', 'Electricity vendor'],
  ['estate', 'Estate or property manager'],
  ['other', 'Other'],
];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu',
  'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun',
  'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];
