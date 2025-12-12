import { Message, PermissionsBitField } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import CustomCommandModel from '../../../models/CustomCommand';

const delcommand: Command = {
    name: 'delcommand',
    description: 'Delete a custom command',
    usage: 'delcommand <trigger>',
    aliases: ['dc', 'deletecommand', 'removecommand'],
    category: 'custom',
    permissions: [PermissionsBitField.Flags.ManageGuild],
    async execute(message: Message, args: string[]) {
        if (args.length < 1) {
            return message.reply('Usage: `!delcommand <trigger>`');
        }

        const trigger = args[0].toLowerCase();

        if (!message.guild) return;

        try {
            const command = await CustomCommandModel.findOne({
                guildId: message.guild.id,
                trigger
            });

            if (!command) {
                return message.reply(`Command \`!${trigger}\` not found.`);
            }

            await CustomCommandModel.delete(command.id!);
            message.reply(`🗑️ Custom command \`!${trigger}\` deleted successfully.`);
        } catch (error) {
            console.error(error);
            message.reply('Failed to delete command. Please try again.');
        }
    },
};

export default delcommand;
