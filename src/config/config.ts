import dotenv from 'dotenv';

dotenv.config();

interface Config {
    discord: {
        token: string;
        clientId: string;
        clientSecret: string;
        prefix: string;
    };
    firebase: {
        projectId: string;
        privateKey?: string;
        clientEmail?: string;
        serviceAccountPath?: string;
    };
    redis?: {
        url: string;
    };
    dashboard: {
        url: string;
        port: number;
        sessionSecret: string;
    };
    apis: {
        youtube?: string;
        spotify?: {
            clientId: string;
            clientSecret: string;
        };
        twitch?: {
            clientId: string;
            clientSecret: string;
        };
        twitter?: {
            apiKey: string;
            apiSecret: string;
            bearerToken: string;
        };
        reddit?: {
            clientId: string;
            clientSecret: string;
        };
        instagram?: {
            accessToken: string;
        };
    };
    bot: {
        environment: string;
        logLevel: string;
        maxWarnings: number;
        xpCooldown: number;
        xpMin: number;
        xpMax: number;
    };
}

const config: Config = {
    discord: {
        token: process.env.DISCORD_TOKEN || '',
        clientId: process.env.DISCORD_CLIENT_ID || '',
        clientSecret: process.env.DISCORD_CLIENT_SECRET || '',
        prefix: process.env.BOT_PREFIX || '!',
    },
    firebase: {
        projectId: process.env.FIREBASE_PROJECT_ID || '',
        privateKey: process.env.FIREBASE_PRIVATE_KEY,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
    },
    redis: process.env.REDIS_URL ? { url: process.env.REDIS_URL } : undefined,
    dashboard: {
        url: process.env.DASHBOARD_URL || 'http://localhost:3000',
        port: parseInt(process.env.DASHBOARD_PORT || '3000'),
        sessionSecret: process.env.SESSION_SECRET || 'change-this-secret',
    },
    apis: {
        youtube: process.env.YOUTUBE_API_KEY,
        spotify: process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET
            ? {
                clientId: process.env.SPOTIFY_CLIENT_ID,
                clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
            }
            : undefined,
        twitch: process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET
            ? {
                clientId: process.env.TWITCH_CLIENT_ID,
                clientSecret: process.env.TWITCH_CLIENT_SECRET,
            }
            : undefined,
        twitter: process.env.TWITTER_API_KEY && process.env.TWITTER_API_SECRET
            ? {
                apiKey: process.env.TWITTER_API_KEY,
                apiSecret: process.env.TWITTER_API_SECRET,
                bearerToken: process.env.TWITTER_BEARER_TOKEN || '',
            }
            : undefined,
        reddit: process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET
            ? {
                clientId: process.env.REDDIT_CLIENT_ID,
                clientSecret: process.env.REDDIT_CLIENT_SECRET,
            }
            : undefined,
        instagram: process.env.INSTAGRAM_ACCESS_TOKEN
            ? { accessToken: process.env.INSTAGRAM_ACCESS_TOKEN }
            : undefined,
    },
    bot: {
        environment: process.env.NODE_ENV || 'development',
        logLevel: process.env.LOG_LEVEL || 'info',
        maxWarnings: parseInt(process.env.MAX_WARNINGS_BEFORE_BAN || '3'),
        xpCooldown: parseInt(process.env.XP_COOLDOWN_SECONDS || '60'),
        xpMin: parseInt(process.env.DEFAULT_XP_MIN || '15'),
        xpMax: parseInt(process.env.DEFAULT_XP_MAX || '25'),
    },
};

// Validate required configuration
if (!config.discord.token) {
    throw new Error('DISCORD_TOKEN is required in .env file');
}

if (!config.firebase.projectId) {
    throw new Error('FIREBASE_PROJECT_ID is required in .env file');
}

if (!config.firebase.serviceAccountPath && (!config.firebase.privateKey || !config.firebase.clientEmail)) {
    throw new Error('Either FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_PRIVATE_KEY + FIREBASE_CLIENT_EMAIL are required');
}

export default config;
