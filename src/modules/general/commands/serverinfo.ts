import { Message, EmbedBuilder, PermissionsBitField } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import Guild from '../../../models/Guild';

const serverinfo: Command = {
    name: 'serverinfo',
    description: 'Display server information',
    usage: 'serverinfo',
    aliases: ['si', 'server'],
    category: 'general',
    async execute(message: Message) {
        if (!message.guild) return;

        const guild = message.guild;
        const owner = await guild.fetchOwner();

        // Get bot configuration
        const config = await Guild.findOne({ guildId: guild.id });

        const embed = new EmbedBuilder()
            .setTitle(`📊 ${guild.name}`)
            .setThumbnail(guild.iconURL() || '')
            .setColor(0x5865F2)
            .addFields(
                { name: '👑 Owner', value: owner.user.tag, inline: true },
                { name: '📅 Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                { name: '🆔 ID', value: guild.id, inline: true },
                { name: '👥 Members', value: guild.memberCount.toString(), inline: true },
                { name: '📝 Channels', value: guild.channels.cache.size.toString(), inline: true },
                { name: '🎭 Roles', value: guild.roles.cache.size.toString(), inline: true },
                { name: '😊 Emojis', value: guild.emojis.cache.size.toString(), inline: true },
                { name: '🚀 Boost Level', value: `Level ${guild.premiumTier || 0}`, inline: true },
                { name: '💎 Boosts', value: guild.premiumSubscriptionCount?.toString() || '0', inline: true }
            );

        // Add bot configuration info
        if (config) {
            const enabledModules = [];
            if (config.modules.moderation) enabledModules.push('Moderation');
            if (config.modules.leveling) enabledModules.push('Leveling');
            if (config.modules.music) enabledModules.push('Music');
            if (config.modules.economy) enabledModules.push('Economy');

            embed.addFields({
                name: '🤖 Bot Configuration',
                value: `Prefix: \`${config.prefix}\`\nEnabled Modules: ${enabledModules.join(', ') || 'None'}`,
            });
        }

        message.reply({ embeds: [embed] });
    },
};

export default serverinfo;
