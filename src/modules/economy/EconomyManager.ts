import { GuildMember } from 'discord.js';
import GuildMemberModel from '../../models/GuildMember';
import GuildModel from '../../models/Guild';
import { Timestamp } from 'firebase-admin/firestore';

export class EconomyManager {
    static async getBalance(member: GuildMember): Promise<number> {
        const data = await GuildMemberModel.findOne({
            userId: member.id,
            guildId: member.guild.id
        });

        return data?.economy?.balance || 0;
    }

    static async addBalance(member: GuildMember, amount: number): Promise<number> {
        const data = await GuildMemberModel.findOne({
            userId: member.id,
            guildId: member.guild.id
        });

        const currentBalance = data?.economy?.balance || 0;
        const newBalance = currentBalance + amount;

        if (data) {
            await GuildMemberModel.save({
                ...data,
                economy: {
                    ...data.economy,
                    balance: newBalance
                }
            });
        } else {
            await GuildMemberModel.create({
                userId: member.id,
                guildId: member.guild.id,
                economy: {
                    balance: newBalance,
                    inventory: []
                }
            });
        }

        return newBalance;
    }

    static async removeBalance(member: GuildMember, amount: number): Promise<boolean> {
        const balance = await this.getBalance(member);
        if (balance < amount) return false;

        await this.addBalance(member, -amount);
        return true;
    }

    static async claimDaily(member: GuildMember): Promise<{ success: boolean; amount?: number; timeLeft?: number }> {
        const guildConfig = await GuildModel.findOne({ guildId: member.guild.id });
        if (!guildConfig?.modules.economy) return { success: false };

        const amount = guildConfig.settings.economy.dailyAmount;
        const cooldown = guildConfig.settings.economy.dailyCooldown * 1000; // ms

        const data = await GuildMemberModel.findOne({
            userId: member.id,
            guildId: member.guild.id
        });

        const now = Date.now();
        const lastDaily = data?.economy?.lastDaily?.toMillis() || 0;

        if (now - lastDaily < cooldown) {
            return {
                success: false,
                timeLeft: cooldown - (now - lastDaily)
            };
        }

        // Update balance and last daily
        if (data) {
            await GuildMemberModel.save({
                ...data,
                economy: {
                    ...data.economy,
                    balance: (data.economy.balance || 0) + amount,
                    lastDaily: Timestamp.fromMillis(now)
                }
            });
        } else {
            await GuildMemberModel.create({
                userId: member.id,
                guildId: member.guild.id,
                economy: {
                    balance: amount,
                    inventory: [],
                    lastDaily: Timestamp.fromMillis(now)
                }
            });
        }

        return { success: true, amount };
    }
}
