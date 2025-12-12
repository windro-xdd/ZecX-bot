import { db } from '../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface IWarning {
    id?: string;
    userId: string;
    guildId: string;
    moderatorId: string;
    reason: string;
    warnedAt: Timestamp;
}

const warningsCollection = () => db.collection('warnings');

export class WarningModel {
    static async create(data: Omit<IWarning, 'id' | 'warnedAt'>): Promise<IWarning> {
        const warningData: Omit<IWarning, 'id'> = {
            ...data,
            warnedAt: Timestamp.now(),
        };

        const docRef = await warningsCollection().add(warningData);

        return {
            id: docRef.id,
            ...warningData,
        };
    }

    static async find(query: { userId: string; guildId: string }): Promise<IWarning[]> {
        const snapshot = await warningsCollection()
            .where('userId', '==', query.userId)
            .where('guildId', '==', query.guildId)
            .orderBy('warnedAt', 'desc')
            .get();

        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        } as IWarning));
    }

    static async countWarnings(userId: string, guildId: string): Promise<number> {
        const snapshot = await warningsCollection()
            .where('userId', '==', userId)
            .where('guildId', '==', guildId)
            .get();

        return snapshot.size;
    }
}

export default WarningModel;
