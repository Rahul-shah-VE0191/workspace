import dotenv from 'dotenv';

dotenv.config();

export const config = {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000', 10),
    clientUrl: process.env.CLIENT_URL || 'http://localhost:4200',

    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant-ordering',
    },

    jwt: {
        secret: 'e3c1a9a8b71ce50f4ac3bd8c4d234f1df9e6c71c6e4eab3d30c9e2df738f8b57',
        refreshSecret: '9ac7f06dbac4ef8c093bf93f8c4b6021bcc90ba62d5a36123dfe9987bc4c1f6f',
        expiresIn: process.env.JWT_EXPIRES_IN || '15m',
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },

    stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || 'pk_test_51SmDkARvTy2apT1KAi3VDDusK2pqDRmKyH6poeNrsfX5vw29uNQacI5oc7GrQYz2RMwDMP3FUGKnK8ZAWNKmLWhC00sLIzifAU',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'sk_test_51SmDkARvTy2apT1K5wcMsSlOIB1tW13Dadz1KYEun7xQ3zDQCYx7Kdv3btRl85qTCBFb6wGq3BIn8NW4UBfj2w3t00Uh4aC51Q',
    },

    upload: {
        dir: process.env.UPLOAD_DIR || 'uploads',
        maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10), // 5MB
    },

    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
    },

    email: {
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        user: process.env.SMTP_USER || '',
        password: process.env.SMTP_PASSWORD || '',
    },

    sms: {
        provider: process.env.SMS_PROVIDER || 'twilio',
        twilio: {
            accountSid: process.env.TWILIO_ACCOUNT_SID || '',
            authToken: process.env.TWILIO_AUTH_TOKEN || '',
            phoneNumber: process.env.TWILIO_PHONE_NUMBER || '',
        },
    },
};
