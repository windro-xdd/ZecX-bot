import { Message, TextChannel, EmbedBuilder } from 'discord.js';
import Guild from '../../models/Guild';
import logger from '../../utils/logger';
import Filter from 'bad-words';

const badWords = new Filter();

export class AutoMod {
    private spamCache: Map<string, number[]>;
    private readonly SPAM_THRESHOLD = 5; // 5 messages
    private readonly SPAM_WINDOW = 5000; // in 5 seconds
    private readonly CAPS_THRESHOLD = 0.7; // 70% caps
    private readonly MENTION_THRESHOLD = 5; // 5 mentions

    constructor() {
        this.spamCache = new Map();
    }

    async checkMessage(message: Message): Promise<boolean> {
        if (!message.guild || message.author.bot) return false;

        try {
            const guildConfig = await Guild.findOne({ guildId: message.guild.id });

            if (!guildConfig || !guildConfig.settings.moderation.enabled) {
                return false;
            }

            const autoMod = guildConfig.settings.moderation.autoMod;

            // Check spam
            if (autoMod.spam && this.isSpam(message)) {
                await this.handleViolation(message, 'Spam detected');
                return true;
            }

            // Check profanity
            if (autoMod.profanity && this.hasProfanity(message.content, guildConfig.settings.moderation.bannedWords)) {
                await this.handleViolation(message, 'Inappropriate language');
                return true;
            }

            // Check links
            if (autoMod.links && this.hasLinks(message.content)) {
                await this.handleViolation(message, 'Unauthorized links');
                return true;
            }

            // Check invites
            if (autoMod.invites && this.hasInvite(message.content)) {
                await this.handleViolation(message, 'Discord invite links not allowed');
                return true;
            }

            // Check caps
            if (autoMod.caps && this.isExcessiveCaps(message.content)) {
                await this.handleViolation(message, 'Excessive caps lock');
                return true;
            }

            // Check mass mentions
            if (autoMod.mentions && message.mentions.users.size > this.MENTION_THRESHOLD) {
                await this.handleViolation(message, 'Mass mentions');
                return true;
            }

            return false;
        } catch (error) {
            logger.error('Error in auto-moderation:', error);
            return false;
        }
    }

    private isSpam(message: Message): boolean {
        const userId = message.author.id;
        const now = Date.now();

        if (!this.spamCache.has(userId)) {
            this.spamCache.set(userId, []);
        }

        const timestamps = this.spamCache.get(userId)!;

        // Remove old timestamps outside the window
        const recentTimestamps = timestamps.filter(t => now - t < this.SPAM_WINDOW);
        recentTimestamps.push(now);

        this.spamCache.set(userId, recentTimestamps);

        return recentTimestamps.length > this.SPAM_THRESHOLD;
    }

    private hasProfanity(content: string, customWords: string[] = []): boolean {
        // Check default bad words
        if (badWords.isProfane(content)) {
            return true;
        }

        // Check custom banned words
        const lowerContent = content.toLowerCase();
        return customWords.some(word =>
            lowerContent.includes(word.toLowerCase())
        );
    }

    private hasLinks(content: string): boolean {
        const linkRegex = /(https?:\/\/[^\s]+)/gi;
        return linkRegex.test(content);
    }

    private hasInvite(content: string): boolean {
        const inviteRegex = /(discord\.gg|discord\.com\/invite|discordapp\.com\/invite)\/[a-zA-Z0-9]+/gi;
        return inviteRegex.test(content);
    }

    private isExcessiveCaps(content: string): boolean {
        if (content.length < 10) return false; // Ignore short messages

        const capsCount = (content.match(/[A-Z]/g) || []).length;
        const letterCount = (content.match(/[a-zA-Z]/g) || []).length;

        if (letterCount === 0) return false;

        return (capsCount / letterCount) > this.CAPS_THRESHOLD;
    }

    private async handleViolation(message: Message, reason: string) {
        try {
            // Delete the message
            await message.delete();

            // Send warning to user
            const warning = await (message.channel as TextChannel).send(
                `⚠️ ${message.author}, your message was removed. Reason: **${reason}**`
            );

            // Auto-delete warning after 5 seconds
            setTimeout(() => warning.delete().catch(() => { }), 5000);

            // Log to moderation channel
            await this.logToModChannel(message, reason);

            logger.info(`Auto-mod action: ${reason} | User: ${message.author.tag} | Guild: ${message.guild?.name}`);
        } catch (error) {
            logger.error('Error handling auto-mod violation:', error);
        }
    }

    private async logToModChannel(message: Message, reason: string) {
        try {
            const guildConfig = await Guild.findOne({ guildId: message.guild!.id });

            if (!guildConfig?.settings.moderation.logChannelId) return;

            const logChannel = message.guild!.channels.cache.get(
                guildConfig.settings.moderation.logChannelId
            ) as TextChannel;

            if (!logChannel) return;

            const embed = new EmbedBuilder()
                .setTitle('🛡️ Auto-Moderation Action')
                .setColor(0xFF6B6B)
                .addFields(
                    { name: 'User', value: `${message.author.tag} (${message.author.id})`, inline: true },
                    { name: 'Channel', value: `${message.channel}`, inline: true },
                    { name: 'Reason', value: reason, inline: true },
                    { name: 'Message Content', value: message.content.slice(0, 1000) || 'No content' }
                )
                .setTimestamp()
                .setFooter({ text: 'Auto-Moderation' });

            await logChannel.send({ embeds: [embed] });
        } catch (error) {
            logger.error('Error logging to mod channel:', error);
        }
    }

    // Clean up spam cache periodically
    cleanCache() {
        const now = Date.now();

        for (const [userId, timestamps] of this.spamCache.entries()) {
            const recent = timestamps.filter(t => now - t < this.SPAM_WINDOW);

            if (recent.length === 0) {
                this.spamCache.delete(userId);
            } else {
                this.spamCache.set(userId, recent);
            }
        }
    }
}

export default new AutoMod();
