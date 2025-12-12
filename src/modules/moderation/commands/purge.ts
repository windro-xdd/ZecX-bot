import { Message, PermissionsBitField, EmbedBuilder, TextChannel } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import logger from '../../../utils/logger';

const purge: Command = {
    name: 'purge',
    description: 'Bulk delete messages',
    usage: 'purge <amount> [user]',
    aliases: ['clear', 'prune'],
    category: 'moderation',
    permissions: [PermissionsBitField.Flags.ManageMessages],
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        if (!message.guild.members.me?.permissions.has(PermissionsBitField.Flags.ManageMessages)) {
            return message.reply('❌ I don\'t have permission to manage messages.');
        }

        const amount = parseInt(args[0]);

        if (isNaN(amount) || amount < 1 || amount > 100) {
            return message.reply('❌ Please provide a number between 1 and 100.');
        }

        const targetUser = message.mentions.users.first();

        try {
            const channel = message.channel as TextChannel;

            // Fetch messages
            let messages = await channel.messages.fetch({ limit: amount + 1 });

            // Filter by user if specified
            if (targetUser) {
                messages = messages.filter(msg => msg.author.id === targetUser.id);
            } else {
                // Exclude the command message
                messages.delete(message.id);
            }

            // Filter out messages older than 14 days (Discord API limitation)
            const twoWeeksAgo = Date.now() - (14 * 24 * 60 * 60 * 1000);
            messages = messages.filter(msg => msg.createdTimestamp > twoWeeksAgo);

            if (messages.size === 0) {
                return message.reply('❌ No messages found to delete (messages must be less than 14 days old).');
            }

            // Delete messages
            const deleted = await channel.bulkDelete(messages, true);

            // Send confirmation (auto-delete after 5 seconds)
            const confirmation = await channel.send(
                `✅ Successfully deleted **${deleted.size}** message(s)${targetUser ? ` from **${targetUser.tag}**` : ''}.`
            );

            setTimeout(() => confirmation.delete().catch(() => { }), 5000);

            logger.info(`${message.author.tag} purged ${deleted.size} messages in ${message.guild.name}#${channel.name}`);

            // Optionally log to mod channel
            // (You can add this if needed)
        } catch (error) {
            logger.error('Error purging messages:', error);
            message.reply('❌ Failed to delete messages. They may be older than 14 days.');
        }
    },
};

export default purge;
