import { Message, TextChannel, EmbedBuilder, GuildMember as DiscordMember } from 'discord.js';
import { Timestamp } from 'firebase-admin/firestore';
import GuildMember from '../../models/GuildMember';
import Guild from '../../models/Guild';
import User from '../../models/User';
import logger from '../../utils/logger';

export class XPManager {
    private cooldowns: Map<string, number>;

    constructor() {
        this.cooldowns = new Map();
    }

    calculateLevel(xp: number): number {
        return Math.floor(0.1 * Math.sqrt(xp));
    }

    calculateXPForLevel(level: number): number {
        return Math.pow(level / 0.1, 2);
    }

    async addXP(message: Message): Promise<void> {
        if (!message.guild || message.author.bot) return;

        try {
            const guildConfig = await Guild.findOne({ guildId: message.guild.id });

            if (!guildConfig || !guildConfig.settings.leveling.enabled) {
                return;
            }

            // Check if channel is ignored
            if (guildConfig.settings.leveling.ignoredChannels.includes(message.channel.id)) {
                return;
            }

            // Check if user has ignored role
            const member = message.member;
            if (member && guildConfig.settings.leveling.ignoredRoles.some(roleId =>
                member.roles.cache.has(roleId)
            )) {
                return;
            }

            // Check cooldown
            const cooldownKey = `${message.author.id}-${message.guild.id}`;
            const cooldownTime = guildConfig.settings.leveling.xpCooldown * 1000;
            const now = Date.now();

            if (this.cooldowns.has(cooldownKey)) {
                const expirationTime = this.cooldowns.get(cooldownKey)! + cooldownTime;
                if (now < expirationTime) {
                    return; // Still on cooldown
                }
            }

            // Update cooldown
            this.cooldowns.set(cooldownKey, now);

            // Calculate XP to add
            const minXP = 15;
            const maxXP = 25;
            const baseXP = Math.floor(Math.random() * (maxXP - minXP + 1)) + minXP;
            const xpToAdd = Math.floor(baseXP * guildConfig.settings.leveling.xpRate);

            // Get or create member data
            let memberData = await GuildMember.findOne({
                userId: message.author.id,
                guildId: message.guild.id,
            });

            if (!memberData) {
                memberData = await GuildMember.create({
                    userId: message.author.id,
                    guildId: message.guild.id,
                    xp: 0,
                    level: 0,
                    messageCount: 0,
                });
            }

            // Calculate old and new levels
            const oldLevel = memberData.level;
            memberData.xp += xpToAdd;
            memberData.messageCount += 1;
            memberData.lastXpGain = Timestamp.now();

            const newLevel = this.calculateLevel(memberData.xp);
            memberData.level = newLevel;

            await GuildMember.save(memberData);

            // Update global user stats
            await this.updateGlobalStats(message.author.id, xpToAdd, message.guild.id);

            // Check for level up
            if (newLevel > oldLevel) {
                await this.handleLevelUp(message, newLevel, guildConfig);
            }
        } catch (error) {
            logger.error('Error adding XP:', error);
        }
    }

    private async updateGlobalStats(userId: string, xp: number, guildId: string) {
        try {
            let userData = await User.findOne({ userId });

            if (userData) {
                userData.globalStats.totalXp += xp;
                userData.globalStats.totalMessages += 1;

                if (!userData.globalStats.serversJoined.includes(guildId)) {
                    userData.globalStats.serversJoined.push(guildId);
                }

                await User.save(userData);
            }
        } catch (error) {
            logger.error('Error updating global stats:', error);
        }
    }

    private async handleLevelUp(
        message: Message,
        newLevel: number,
        guildConfig: any
    ) {
        try {
            // Send level-up message
            let levelUpMessage = guildConfig.settings.leveling.customMessage ||
                '🎉 Congratulations {user}! You reached **Level {level}**!';

            levelUpMessage = levelUpMessage
                .replace('{user}', `<@${message.author.id}>`)
                .replace('{level}', newLevel.toString())
                .replace('{server}', message.guild!.name);

            const embed = new EmbedBuilder()
                .setTitle('⬆️ Level Up!')
                .setDescription(levelUpMessage)
                .setColor(0x00FF00)
                .setThumbnail(message.author.displayAvatarURL())
                .setTimestamp();

            // Send to announcement channel or current channel
            if (guildConfig.settings.leveling.announceChannel) {
                const channel = message.guild!.channels.cache.get(
                    guildConfig.settings.leveling.announceChannel
                ) as TextChannel;

                if (channel) {
                    await channel.send({ embeds: [embed] });
                } else {
                    await (message.channel as TextChannel).send({ embeds: [embed] });
                }
            } else if (guildConfig.settings.leveling.announceDM) {
                try {
                    await message.author.send({ embeds: [embed] });
                } catch {
                    // User has DMs disabled, send in channel
                    await (message.channel as TextChannel).send({ embeds: [embed] });
                }
            } else {
                await (message.channel as TextChannel).send({ embeds: [embed] });
            }

            // Handle role rewards
            await this.handleRoleRewards(message.member!, newLevel, guildConfig);

            logger.info(`${message.author.tag} reached level ${newLevel} in ${message.guild!.name}`);
        } catch (error) {
            logger.error('Error handling level up:', error);
        }
    }

    private async handleRoleRewards(
        member: DiscordMember,
        level: number,
        guildConfig: any
    ) {
        try {
            const roleRewards = guildConfig.settings.leveling.roleRewards || [];

            for (const reward of roleRewards) {
                if (reward.level === level) {
                    const role = member.guild.roles.cache.get(reward.roleId);

                    if (role) {
                        // Add the new role
                        if (!member.roles.cache.has(reward.roleId)) {
                            await member.roles.add(reward.roleId);
                            logger.info(`Added role ${role.name} to ${member.user.tag} for reaching level ${level}`);
                        }

                        // Remove old reward roles if specified
                        if (reward.removeOld) {
                            const lowerRewards = roleRewards.filter((r: any) => r.level < level);

                            for (const lowerReward of lowerRewards) {
                                if (member.roles.cache.has(lowerReward.roleId)) {
                                    await member.roles.remove(lowerReward.roleId);
                                }
                            }
                        }
                    }
                }
            }
        } catch (error) {
            logger.error('Error handling role rewards:', error);
        }
    }

    // Clean up cooldowns periodically
    cleanCooldowns() {
        const now = Date.now();

        for (const [key, timestamp] of this.cooldowns.entries()) {
            if (now - timestamp > 120000) { // 2 minutes
                this.cooldowns.delete(key);
            }
        }
    }
}

export default new XPManager();
