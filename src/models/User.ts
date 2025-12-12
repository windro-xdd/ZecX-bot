import { db } from '../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface IUser {
    userId: string;
    username: string;
    discriminator: string;
    avatar?: string;
    birthday?: {
        day: number;
        month: number;
    };
    globalStats: {
        totalXp: number;
        totalMessages: number;
        totalVoiceTime: number;
        serversJoined: string[];
    };
    preferences: {
        dmNotifications: boolean;
        language: string;
    };
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

const usersCollection = () => db.collection('users');

export class UserModel {
    static async findOne(query: { userId: string }): Promise<IUser | null> {
        const doc = await usersCollection().doc(query.userId).get();

        if (!doc.exists) {
            return null;
        }

        return doc.data() as IUser;
    }

    static async create(data: Partial<IUser>): Promise<IUser> {
        const now = Timestamp.now();

        const userData: IUser = {
            userId: data.userId!,
            username: data.username!,
            discriminator: data.discriminator!,
            avatar: data.avatar,
            birthday: data.birthday,
            globalStats: data.globalStats || {
                totalXp: 0,
                totalMessages: 0,
                totalVoiceTime: 0,
                serversJoined: [],
            },
            preferences: data.preferences || {
                dmNotifications: true,
                language: 'en',
            },
            createdAt: now,
            updatedAt: now,
        };

        await usersCollection().doc(data.userId!).set(userData);
        return userData;
    }

    static async save(user: IUser): Promise<void> {
        await usersCollection().doc(user.userId).update({
            ...user,
            updatedAt: Timestamp.now(),
        });
    }
}

export default UserModel;
