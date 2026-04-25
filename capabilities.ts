import 'dotenv/config';

export const ltCapabilities = {
  browserName: 'Chrome',
  browserVersion: 'latest',
  'LT:Options': {
    platform: 'Windows 11',
    build: process.env.LT_BUILD ?? 'Colorjob Auto Tests',
    name: 'Colorjob Test',
    user: process.env.LT_USERNAME ?? '',
    accessKey: process.env.LT_ACCESS_KEY ?? '',
    network: true,
    video: true,
    console: true,
    terminal: true,
    timezone: process.env.LT_TIMEZONE ?? 'UTC',
  },
};
