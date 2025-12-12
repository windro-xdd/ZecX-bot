import { GuildMember, TextChannel, EmbedBuilder, AttachmentBuilder } from 'discord.js';
import GuildModel from '../../models/Guild';
import { ImageGenerator } from './ImageGenerator';
import logger from '../../utils/logger';

export class WelcomeManager {
    static async handleMemberAdd(member: GuildMember) {
        try {
            const guildConfig = await GuildModel.findOne({ guildId: member.guild.id });

            if (!guildConfig || !guildConfig.modules.welcome || !guildConfig.settings.welcome.enabled) {
                return;
            }

            const settings = guildConfig.settings.welcome;

            // Auto-role
            if (settings.autoRole) {
                try {
                    await member.roles.add(settings.autoRole);
                } catch (error) {
                    logger.error(`Failed to add auto-role in guild ${member.guild.id}:`, error);
                }
            }

            // Send Welcome Message
            if (settings.channelId) {
                const channel = member.guild.channels.cache.get(settings.channelId) as TextChannel;
                if (channel) {
                    await this.sendWelcomeMessage(channel, member, settings);
                }
            }

            // Send DM
            if (settings.dmEnabled && settings.dmMessage) {
                try {
                    const dmContent = this.replaceVariables(settings.dmMessage, member);
                    await member.send(dmContent);
                } catch (error) {
                    // User might have DMs closed
                }
            }

        } catch (error) {
            logger.error(`Error handling member add for ${member.id}:`, error);
        }
    }

    static async handleMemberRemove(member: GuildMember) {
        try {
            const guildConfig = await GuildModel.findOne({ guildId: member.guild.id });

            if (!guildConfig || !guildConfig.modules.welcome || !guildConfig.settings.goodbye.enabled) {
                return;
            }

            const settings = guildConfig.settings.goodbye;

            if (settings.channelId && settings.message) {
                const channel = member.guild.channels.cache.get(settings.channelId) as TextChannel;
                if (channel) {
                    const content = this.replaceVariables(settings.message, member);
                    await channel.send(content);
                }
            }

        } catch (error) {
            logger.error(`Error handling member remove for ${member.id}:`, error);
        }
    }

    private static async sendWelcomeMessage(channel: TextChannel, member: GuildMember, settings: any) {
        const content = settings.message ? this.replaceVariables(settings.message, member) : `Welcome ${member} to the server!`;

        // If image is enabled
        if (settings.imageEnabled) {
            const imageBuffer = await ImageGenerator.generateWelcomeCard(member);
            const attachment = new AttachmentBuilder(imageBuffer, { name: 'welcome.png' });

            await channel.send({ content, files: [attachment] });
            return;
        }

        // If embed is enabled
        if (settings.embedEnabled && settings.embedData) {
            const embed = new EmbedBuilder();
            const data = settings.embedData;

            if (data.title) embed.setTitle(this.replaceVariables(data.title, member));
            if (data.description) embed.setDescription(this.replaceVariables(data.description, member));
            if (data.color) {
                // Handle both hex string and number color formats
                const color = typeof data.color === 'string'
                    ? parseInt(data.color.replace('#', ''), 16)
                    : data.color;
                embed.setColor(color);
            }
            if (data.footer) embed.setFooter({ text: this.replaceVariables(data.footer, member) });
            if (data.thumbnail) embed.setThumbnail(member.user.displayAvatarURL({ extension: 'png', size: 256 }));
            if (data.image) embed.setImage(data.image);
            if (data.showTimestamp !== false) embed.setTimestamp();

            await channel.send({ embeds: [embed] });
            return;
        }

        // Default text message
        await channel.send(content);
    }

    private static replaceVariables(text: string, member: GuildMember): string {
        if (!text) return text;

        return text
            .replace(/{user}/g, `<@${member.id}>`)
            .replace(/{user.tag}/g, member.user.tag)
            .replace(/{user.id}/g, member.id)
            .replace(/{user.name}/g, member.user.username)
            .replace(/{server}/g, member.guild.name)
            .replace(/{memberCount}/g, member.guild.memberCount.toString());
    }
}
