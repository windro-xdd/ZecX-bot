import { Message, EmbedBuilder } from 'discord.js';

export default {
    name: 'help',
    description: 'Display available commands',
    usage: '!help [command]',
    category: 'general',
    aliases: ['h', 'commands'],

    async execute(message: Message, args: string[]): Promise<void> {
        const commandHandler = message.client.commands;

        if (args[0]) {
            // Specific command help
            const command = commandHandler.commands.get(args[0].toLowerCase()) ||
                commandHandler.commands.get(commandHandler.aliases.get(args[0].toLowerCase()) || '');

            if (!command) {
                await message.reply('```\n⚠ Command not found\n```');
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({
                    name: 'ZECURX COMMAND INFO',
                    iconURL: message.client.user?.displayAvatarURL()
                })
                .setTitle(`\`${command.name}\``)
                .addFields(
                    { name: '› DESCRIPTION', value: `\`\`\`\n${command.description}\n\`\`\``, inline: false },
                    { name: '› USAGE', value: `\`\`\`\n${command.usage || `!${command.name}`}\n\`\`\``, inline: true },
                    { name: '› CATEGORY', value: `\`\`\`\n${command.category}\n\`\`\``, inline: true }
                )
                .setFooter({ text: 'ZECURX SECURITY' });

            if (command.aliases && command.aliases.length > 0) {
                embed.addFields({
                    name: '› ALIASES',
                    value: `\`\`\`\n${command.aliases.join(', ')}\n\`\`\``,
                    inline: false
                });
            }

            await message.reply({ embeds: [embed] });
            return;
        }

        // All commands
        const categories = commandHandler.getCommandsByCategory();

        const categoryIcons: Record<string, string> = {
            security: '🔐',
            moderation: '🛡️',
            leveling: '📊',
            economy: '💰',
            utility: '🔧',
            general: '📌',
            welcome: '👋',
            tickets: '🎫',
            music: '🎵',
            custom: '⚙️',
            verification: '✅',
            logging: '📋'
        };

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({
                name: 'ZECURX COMMAND CENTER',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setDescription('```ansi\n\u001b[1;36mAvailable Commands\u001b[0m\n\nUse !help <command> for details\n```')
            .setFooter({ text: `ZECURX SECURITY • ${commandHandler.commands.size} commands` });

        categories.forEach((commands, category) => {
            const icon = categoryIcons[category] || '📁';
            const cmdList = commands.map(c => `\`${c.name}\``).join(' ');

            if (commands.length > 0) {
                embed.addFields({
                    name: `${icon} ${category.toUpperCase()}`,
                    value: cmdList,
                    inline: false
                });
            }
        });

        await message.reply({ embeds: [embed] });
    }
};
