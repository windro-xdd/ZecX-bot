import { db } from '../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface IReactionRole {
    id?: string;
    guildId: string;
    messageId: string;
    channelId: string;
    mappings: { [emoji: string]: string }; // emoji -> roleId
    createdAt: Timestamp;
}

const reactionRolesCollection = () => db.collection('reactionRoles');

export class ReactionRoleModel {
    static async create(data: Omit<IReactionRole, 'id' | 'createdAt'>): Promise<IReactionRole> {
        const now = Timestamp.now();
        const rrData = {
            ...data,
            createdAt: now,
        };

        const docRef = await reactionRolesCollection().add(rrData);

        return {
            id: docRef.id,
            ...rrData,
        };
    }

    static async findOne(query: { messageId: string }): Promise<IReactionRole | null> {
        const snapshot = await reactionRolesCollection()
            .where('messageId', '==', query.messageId)
            .limit(1)
            .get();

        if (snapshot.empty) return null;

        const doc = snapshot.docs[0];
        return {
            id: doc.id,
            ...doc.data(),
        } as IReactionRole;
    }
}

export default ReactionRoleModel;
