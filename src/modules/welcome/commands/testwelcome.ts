import { Message, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import GuildModel from '../../../models/Guild';

export default {
    name: 'testwelcome',
    description: 'Test the welcome message (Admin only)',
    usage: '!testwelcome',
    category: 'welcome',
    permissions: [PermissionFlagsBits.ManageGuild],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild || !message.member) {
            await message.reply('❌ This command can only be used in a server.');
            return;
        }

        try {
            // Fetch guild settings from database
            const guildConfig = await GuildModel.findOne({ guildId: message.guild.id });
            console.log(`[TestWelcome] Fetched config for ${message.guild.id}:`, JSON.stringify(guildConfig?.settings?.welcome, null, 2));

            // Get welcome settings from database or use defaults
            const welcomeSettings = guildConfig?.settings?.welcome || {
                enabled: false,
                channelId: undefined as string | undefined,
                message: 'Welcome to the server, {user}! 🎉',
                embedEnabled: true,
                embedData: {
                    title: '🎉 Welcome!',
                    description: 'Welcome to **{server}**, {user}!',
                    color: '#5865F2',
                    thumbnail: true,
                    showTimestamp: true,
                    footer: '',
                    image: '',
                }
            };

            const embedData = welcomeSettings.embedData || {};

            // Replace variables helper
            const replaceVars = (text: string): string => {
                if (!text) return text;
                return text
                    .replace(/{user}/g, `<@${message.author.id}>`)
                    .replace(/{user.tag}/g, message.author.tag)
                    .replace(/{user.name}/g, message.author.username)
                    .replace(/{username}/g, message.author.username)
                    .replace(/{server}/g, message.guild!.name)
                    .replace(/{memberCount}/g, message.guild!.memberCount.toString());
            };

            // Create embed
            const embed = new EmbedBuilder();

            // Title
            if (embedData.title) {
                embed.setTitle(replaceVars(embedData.title));
            }

            // Description
            if (embedData.description) {
                embed.setDescription(replaceVars(embedData.description));
            } else if (welcomeSettings.message) {
                embed.setDescription(replaceVars(welcomeSettings.message));
            }

            // Color
            if (embedData.color) {
                const color = typeof embedData.color === 'string'
                    ? parseInt(embedData.color.replace('#', ''), 16)
                    : embedData.color;
                embed.setColor(color);
            } else {
                embed.setColor(0x5865F2);
            }

            // Thumbnail (user avatar)
            if (embedData.thumbnail !== false) {
                embed.setThumbnail(message.author.displayAvatarURL({ extension: 'png', size: 256 }));
            }

            // Footer
            if (embedData.footer) {
                embed.setFooter({ text: replaceVars(embedData.footer) });
            }

            // Image
            if (embedData.image) {
                embed.setImage(embedData.image);
            }

            // Timestamp
            if (embedData.showTimestamp !== false) {
                embed.setTimestamp();
            }

            // Send channel info
            const channelInfo = welcomeSettings.channelId
                ? `📍 Welcome channel: <#${welcomeSettings.channelId}>`
                : '⚠️ No welcome channel set! Configure in the dashboard.';

            const statusInfo = welcomeSettings.enabled
                ? '✅ Welcome messages are **enabled**'
                : '⚠️ Welcome messages are **disabled** - enable in dashboard';

            // Send test message
            await message.reply({
                content: `**[TEST PREVIEW]**\n${statusInfo}\n${channelInfo}`,
                embeds: [embed]
            });

        } catch (error) {
            console.error('Error testing welcome:', error);
            await message.reply('❌ Failed to send test welcome message: ' + (error as Error).message);
        }
    }
};
