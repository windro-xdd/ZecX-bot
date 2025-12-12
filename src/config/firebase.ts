import admin from 'firebase-admin';
import path from 'path';
import config from './config';
import logger from '../utils/logger';
import fs from 'fs';

class FirebaseService {
    private static instance: FirebaseService;
    public db: admin.firestore.Firestore;

    private constructor() {
        try {
            // Resolve the service account path relative to project root
            const serviceAccountPath = config.firebase.serviceAccountPath
                ? path.resolve(process.cwd(), config.firebase.serviceAccountPath.replace('./', ''))
                : null;

            // Initialize Firebase Admin SDK
            if (serviceAccountPath && fs.existsSync(serviceAccountPath)) {
                // Use service account JSON file
                const serviceAccount = require(serviceAccountPath);

                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    projectId: config.firebase.projectId,
                });
            } else if (config.firebase.privateKey && config.firebase.clientEmail) {
                // Use individual environment variables
                admin.initializeApp({
                    credential: admin.credential.cert({
                        projectId: config.firebase.projectId,
                        privateKey: config.firebase.privateKey.replace(/\\n/g, '\n'),
                        clientEmail: config.firebase.clientEmail,
                    }),
                });
            } else {
                throw new Error('Firebase credentials not provided. Set FIREBASE_SERVICE_ACCOUNT_PATH or individual credentials.');
            }

            this.db = admin.firestore();

            // Set Firestore settings
            this.db.settings({
                ignoreUndefinedProperties: true,
            });

            logger.info('✅ Firebase initialized successfully');
        } catch (error) {
            logger.error('❌ Failed to initialize Firebase:', error);
            throw error;
        }
    }

    public static getInstance(): FirebaseService {
        if (!FirebaseService.instance) {
            FirebaseService.instance = new FirebaseService();
        }
        return FirebaseService.instance;
    }

    public async testConnection(): Promise<boolean> {
        try {
            // Try to read from a test collection
            await this.db.collection('_test').limit(1).get();
            logger.info('✅ Firestore connection test successful');
            return true;
        } catch (error) {
            logger.error('❌ Firestore connection test failed:', error);
            return false;
        }
    }

    public async close(): Promise<void> {
        try {
            await admin.app().delete();
            logger.info('Firebase connection closed');
        } catch (error) {
            logger.error('Error closing Firebase connection:', error);
        }
    }
}

export const firebase = FirebaseService.getInstance();
export const db = firebase.db;
export default firebase;
