export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),

  MONGODB_URI:
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017/crowdstream',

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET as string,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET as string,
  JWT_JOIN_SECRET: process.env.JWT_JOIN_SECRET as string,

  ACCESS_TOKEN_EXPIRY:
    (process.env.ACCESS_TOKEN_EXPIRY || '15m') as `${number}${'s'|'m'|'h'|'d'}`,

  REFRESH_TOKEN_EXPIRY:
    (process.env.REFRESH_TOKEN_EXPIRY || '7d') as `${number}${'s'|'m'|'h'|'d'}`,

  JOIN_TOKEN_EXPIRY:
    (process.env.JOIN_TOKEN_EXPIRY || '24h') as `${number}${'s'|'m'|'h'|'d'}`,

  CORS_ORIGIN:
    process.env.CORS_ORIGIN || 'http://localhost:5173',
};