import { db } from '../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface ICustomCommand {
    id?: string;
    guildId: string;
    trigger: string;
    responses: string[];
    embedData?: {
        title?: string;
        description?: string;
        color?: string;
        footer?: string;
        image?: string;
        thumbnail?: string;
        fields?: Array<{ name: string; value: string; inline?: boolean }>;
    };
    actions?: Array<{
        type: 'ADD_ROLE' | 'REMOVE_ROLE' | 'SEND_DM';
        value: string;
    }>;
    permissions?: {
        allowedRoles: string[];
        allowedUsers: string[];
        requiredPermissions: string[];
    };
    cooldown: number;
    enabled: boolean;
    usageCount: number;
    createdBy: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

const customCommandsCollection = () => db.collection('customCommands');

export class CustomCommandModel {
    static async findOne(query: { guildId: string; trigger: string }): Promise<ICustomCommand | null> {
        const snapshot = await customCommandsCollection()
            .where('guildId', '==', query.guildId)
            .where('trigger', '==', query.trigger)
            .limit(1)
            .get();

        if (snapshot.empty) {
            return null;
        }

        const doc = snapshot.docs[0];
        return {
            id: doc.id,
            ...doc.data(),
        } as ICustomCommand;
    }

    static async find(query: { guildId: string }): Promise<ICustomCommand[]> {
        const snapshot = await customCommandsCollection()
            .where('guildId', '==', query.guildId)
            .get();

        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        } as ICustomCommand));
    }

    static async create(data: Omit<ICustomCommand, 'id' | 'createdAt' | 'updatedAt'>): Promise<ICustomCommand> {
        const now = Timestamp.now();

        const commandData = {
            ...data,
            createdAt: now,
            updatedAt: now,
        };

        const docRef = await customCommandsCollection().add(commandData);

        return {
            id: docRef.id,
            ...commandData,
        };
    }

    static async update(id: string, data: Partial<ICustomCommand>): Promise<void> {
        await customCommandsCollection().doc(id).update({
            ...data,
            updatedAt: Timestamp.now(),
        });
    }

    static async delete(id: string): Promise<void> {
        await customCommandsCollection().doc(id).delete();
    }
}

export default CustomCommandModel;
