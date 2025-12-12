import { db } from '../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface IGuild {
    guildId: string;
    name: string;
    prefix: string;
    modules: {
        moderation: boolean;
        leveling: boolean;
        customCommands: boolean;
        welcome: boolean;
        reactionRoles: boolean;
        music: boolean;
        economy: boolean;
        socialAlerts: boolean;
        giveaways: boolean;
        birthdays: boolean;
        automation: boolean;
        tempChannels: boolean;
        scheduledMessages: boolean;
    };
    settings: {
        moderation: {
            enabled: boolean;
            logChannelId?: string;
            muteRoleId?: string;
            autoMod: {
                spam: boolean;
                links: boolean;
                invites: boolean;
                profanity: boolean;
                caps: boolean;
                mentions: boolean;
            };
            bannedWords: string[];
            maxWarnings: number;
        };
        leveling: {
            enabled: boolean;
            announceChannel?: string;
            announceDM: boolean;
            xpRate: number;
            xpCooldown: number;
            ignoredChannels: string[];
            ignoredRoles: string[];
            roleRewards: Array<{
                level: number;
                roleId: string;
                removeOld: boolean;
            }>;
            customMessage?: string;
        };
        welcome: {
            enabled: boolean;
            channelId?: string;
            message?: string;
            embedEnabled: boolean;
            embedData?: any;
            dmEnabled: boolean;
            dmMessage?: string;
            autoRole?: string;
            imageEnabled: boolean;
        };
        goodbye: {
            enabled: boolean;
            channelId?: string;
            message?: string;
        };
        music: {
            enabled: boolean;
            maxQueueSize: number;
            djRoleId?: string;
        };
        economy: {
            enabled: boolean;
            currencyName: string;
            currencySymbol: string;
            dailyAmount: number;
            dailyCooldown: number;
        };
    };
    premium: {
        enabled: boolean;
        expiresAt?: Timestamp;
    };
    stats?: {
        memberCount: number;
        messageCount: number;
        activeVoice: number;
        channelCount: number;
        roleCount: number;
    };
    createdAt: Timestamp;
    updatedAt: Timestamp;
}

const guildsCollection = () => db.collection('guilds');

export class GuildModel {
    static async findOne(query: { guildId: string }): Promise<IGuild | null> {
        const doc = await guildsCollection().doc(query.guildId).get();

        if (!doc.exists) {
            return null;
        }

        return doc.data() as IGuild;
    }

    static async create(data: Partial<IGuild>): Promise<IGuild> {
        const now = Timestamp.now();

        const guildData: IGuild = {
            guildId: data.guildId!,
            name: data.name!,
            prefix: data.prefix || '!',
            modules: data.modules || {
                moderation: true,
                leveling: true,
                customCommands: true,
                welcome: false,
                reactionRoles: false,
                music: true,
                economy: false,
                socialAlerts: false,
                giveaways: false,
                birthdays: false,
                automation: false,
                tempChannels: false,
                scheduledMessages: false,
            },
            settings: data.settings || {
                moderation: {
                    enabled: true,
                    autoMod: {
                        spam: true,
                        links: false,
                        invites: true,
                        profanity: false,
                        caps: false,
                        mentions: true,
                    },
                    bannedWords: [],
                    maxWarnings: 3,
                },
                leveling: {
                    enabled: true,
                    announceDM: false,
                    xpRate: 1,
                    xpCooldown: 60,
                    ignoredChannels: [],
                    ignoredRoles: [],
                    roleRewards: [],
                },
                welcome: {
                    enabled: false,
                    embedEnabled: false,
                    dmEnabled: false,
                    imageEnabled: false,
                },
                goodbye: {
                    enabled: false,
                },
                music: {
                    enabled: true,
                    maxQueueSize: 1000,
                },
                economy: {
                    enabled: false,
                    currencyName: 'Credits',
                    currencySymbol: '💰',
                    dailyAmount: 100,
                    dailyCooldown: 86400,
                },
            },
            premium: {
                enabled: true,
            },
            createdAt: now,
            updatedAt: now,
        };

        await guildsCollection().doc(data.guildId!).set(guildData);
        return guildData;
    }

    static async update(guildId: string, data: Partial<IGuild>): Promise<void> {
        await guildsCollection().doc(guildId).update({
            ...data,
            updatedAt: Timestamp.now(),
        });
    }

    static async delete(guildId: string): Promise<void> {
        await guildsCollection().doc(guildId).delete();
    }
}

export default GuildModel;
