// Configuration for environment variables
export const ENV = {
  baseUrl: __ENV.BASE_URL || 'https://your-api.com:9003',
  userId: __ENV.USER_ID || 'your-user-id',
  headers: {
    'Content-Type': 'application/json',
  },
};