import { Message } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import Guild from '../models/Guild';
import logger from '../utils/logger';

const messageCreate: BotEvent = {
    name: 'messageCreate',
    async execute(message: Message) {
        // Ignore bots
        if (message.author.bot) return;

        // Handle DMs differently
        if (!message.guild) {
            logger.info(`DM from ${message.author.tag}: ${message.content}`);
            return;
        }

        try {
            // Get or create guild configuration
            let guildConfig = await Guild.findOne({ guildId: message.guild.id });

            if (!guildConfig) {
                guildConfig = await Guild.create({
                    guildId: message.guild.id,
                    name: message.guild.name,
                });
                logger.info(`Created new guild config for: ${message.guild.name}`);
            }

            const prefix = guildConfig.prefix || '!';

            // Auto-moderation check (runs first)
            if (guildConfig.modules.moderation) {
                const AutoMod = (await import('../modules/moderation/AutoMod')).default;
                const wasBlocked = await AutoMod.checkMessage(message);
                if (wasBlocked) return; // Message was deleted by auto-mod
            }

            // Handle commands
            if (message.content.startsWith(prefix)) {
                await message.client.commands.handleCommand(message, prefix);
                return; // Don't give XP for commands
            }

            // Add XP (if leveling is enabled)
            if (guildConfig.modules.leveling) {
                const XPManager = (await import('../modules/leveling/XPManager')).default;
                await XPManager.addXP(message);
            }

            // Handle custom commands
            const CustomCommandManager = (await import('../modules/custom/CustomCommandManager')).default;
            const executed = await CustomCommandManager.handleMessage(message, prefix);

            if (executed) return;

            // Check AFK mentions
            const { afkUsers } = await import('../modules/utility/commands/afk');
            for (const mentioned of message.mentions.users.values()) {
                const afkKey = `${message.guild.id}-${mentioned.id}`;
                const afk = afkUsers.get(afkKey);
                if (afk) {
                    const timeAgo = Math.floor((Date.now() - afk.timestamp) / 60000);
                    await message.reply(`\`\`\`\n⚠ ${mentioned.username} is AFK: ${afk.reason} (${timeAgo}m ago)\n\`\`\``);
                }
            }

            // Check if user returning from AFK
            const userAfkKey = `${message.guild.id}-${message.author.id}`;
            if (afkUsers.has(userAfkKey)) {
                afkUsers.delete(userAfkKey);
                await message.reply('```\n✓ Welcome back! AFK status removed.\n```').then(m =>
                    setTimeout(() => m.delete().catch(() => { }), 3000)
                );
            }

            // Auto-responder
            const { checkAutoRespond } = await import('../modules/utility/commands/autorespond');
            await checkAutoRespond(message);

        } catch (error) {
            logger.error('Error in messageCreate event:', error);
        }
    },
};

export default messageCreate;
