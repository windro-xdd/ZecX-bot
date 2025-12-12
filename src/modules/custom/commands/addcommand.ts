import { Message, PermissionsBitField } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import CustomCommandModel from '../../../models/CustomCommand';

const addcommand: Command = {
    name: 'addcommand',
    description: 'Create a new custom command',
    usage: 'addcommand <trigger> <response>',
    aliases: ['ac', 'createcommand'],
    category: 'custom',
    permissions: [PermissionsBitField.Flags.ManageGuild],
    async execute(message: Message, args: string[]) {
        if (args.length < 2) {
            return message.reply('Usage: `!addcommand <trigger> <response>`');
        }

        const trigger = args[0].toLowerCase();
        const response = args.slice(1).join(' ');

        if (!message.guild) return;

        try {
            // Check if command already exists
            const existing = await CustomCommandModel.findOne({
                guildId: message.guild.id,
                trigger
            });

            if (existing) {
                return message.reply(`Command \`!${trigger}\` already exists! Use \`!editcommand\` to change it.`);
            }

            // Create command
            await CustomCommandModel.create({
                guildId: message.guild.id,
                trigger,
                responses: [response],
                enabled: true,
                usageCount: 0,
                createdBy: message.author.id,
                cooldown: 0
            });

            message.reply(`✅ Custom command \`!${trigger}\` added successfully!`);
        } catch (error) {
            console.error(error);
            message.reply('Failed to add command. Please try again.');
        }
    },
};

export default addcommand;
