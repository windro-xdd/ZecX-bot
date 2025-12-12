import { Guild as DiscordGuild } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import Guild from '../models/Guild';
import logger from '../utils/logger';

const guildCreate: BotEvent = {
    name: 'guildCreate',
    async execute(guild: DiscordGuild) {
        logger.info(`Joined new guild: ${guild.name} (${guild.id})`);

        try {
            // Create default configuration for the guild
            const guildConfig = await Guild.create({
                guildId: guild.id,
                name: guild.name,
                prefix: '!',
            });

            logger.info(`Created configuration for guild: ${guild.name}`);

            // Try to send a welcome message to the first available channel
            const channel = guild.channels.cache.find(
                ch => ch.isTextBased() && ch.permissionsFor(guild.members.me!)?.has('SendMessages')
            );

            if (channel && channel.isTextBased()) {
                await channel.send({
                    embeds: [{
                        title: '👋 Thanks for adding me!',
                        description:
                            `Hello! I'm a full-featured Discord bot with moderation, leveling, music, and more!\n\n` +
                            `**Getting Started:**\n` +
                            `• Use \`!help\` to see all available commands\n` +
                            `• Use \`!setup\` to configure the bot for your server\n` +
                            `• Default prefix is \`!\` (can be changed)\n\n` +
                            `**Features:**\n` +
                            `🛡️ Moderation • ⭐ Leveling • 🎵 Music • 💰 Economy\n` +
                            `👋 Welcome Messages • 🎭 Reaction Roles • 🎉 Giveaways\n` +
                            `📱 Social Alerts • 🤖 Custom Commands • And much more!\n\n` +
                            `For support or questions, use \`!help\` to get started!`,
                        color: 0x5865F2,
                        footer: {
                            text: `Serving ${guild.client.guilds.cache.size} servers`,
                        },
                    }],
                });
            }
        } catch (error) {
            logger.error(`Error setting up guild ${guild.name}:`, error);
        }
    },
};

export default guildCreate;
