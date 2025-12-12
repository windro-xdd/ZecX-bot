import { db } from '../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface IGuildMember {
    userId: string;
    guildId: string;
    xp: number;
    level: number;
    lastXpGain: Timestamp;
    messageCount: number;
    voiceTime: number;
    warnings: number;
    economy: {
        balance: number;
        inventory: Array<{
            itemId: string;
            quantity: number;
            purchasedAt: Timestamp;
        }>;
        lastDaily?: Timestamp;
    };
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

const guildMembersCollection = () => db.collection('guildMembers');

export class GuildMemberModel {
    private static makeId(userId: string, guildId: string): string {
        return `${guildId}_${userId}`;
    }

    static async findOne(query: { userId: string; guildId: string }): Promise<IGuildMember | null> {
        const docId = this.makeId(query.userId, query.guildId);
        const doc = await guildMembersCollection().doc(docId).get();

        if (!doc.exists) {
            return null;
        }

        return doc.data() as IGuildMember;
    }

    static async find(query: { guildId: string }): Promise<IGuildMember[]> {
        const snapshot = await guildMembersCollection()
            .where('guildId', '==', query.guildId)
            .get();

        return snapshot.docs.map(doc => doc.data() as IGuildMember);
    }

    static async create(data: Partial<IGuildMember>): Promise<IGuildMember> {
        const now = Timestamp.now();
        const docId = this.makeId(data.userId!, data.guildId!);

        const memberData: IGuildMember = {
            userId: data.userId!,
            guildId: data.guildId!,
            xp: data.xp || 0,
            level: data.level || 0,
            lastXpGain: data.lastXpGain || now,
            messageCount: data.messageCount || 0,
            voiceTime: data.voiceTime || 0,
            warnings: data.warnings || 0,
            economy: data.economy || {
                balance: 0,
                inventory: [],
            },
            createdAt: now,
            updatedAt: now,
        };

        await guildMembersCollection().doc(docId).set(memberData);
        return memberData;
    }

    static async save(member: IGuildMember): Promise<void> {
        const docId = this.makeId(member.userId, member.guildId);
        await guildMembersCollection().doc(docId).update({
            ...member,
            updatedAt: Timestamp.now(),
        });
    }

    static async findByGuildSortedByXp(guildId: string, limit?: number): Promise<IGuildMember[]> {
        let query = guildMembersCollection()
            .where('guildId', '==', guildId)
            .orderBy('xp', 'desc');

        if (limit) {
            query = query.limit(limit);
        }

        const snapshot = await query.get();
        return snapshot.docs.map(doc => doc.data() as IGuildMember);
    }
}

export default GuildMemberModel;
