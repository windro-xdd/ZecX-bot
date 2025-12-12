import { Message, EmbedBuilder } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import CustomCommandModel from '../../../models/CustomCommand';

const listcommands: Command = {
    name: 'listcommands',
    description: 'List all custom commands',
    usage: 'listcommands',
    aliases: ['lc', 'customcommands'],
    category: 'custom',
    async execute(message: Message) {
        if (!message.guild) return;

        try {
            const commands = await CustomCommandModel.find({
                guildId: message.guild.id
            });

            if (commands.length === 0) {
                return message.reply('No custom commands found for this server.');
            }

            const embed = new EmbedBuilder()
                .setTitle(`📜 Custom Commands for ${message.guild.name}`)
                .setColor(0x5865F2)
                .setDescription(commands.map(cmd => `\`!${cmd.trigger}\``).join(', '))
                .setFooter({ text: `Total: ${commands.length}` });

            message.reply({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            message.reply('Failed to list commands.');
        }
    },
};

export default listcommands;
