import { Message, EmbedBuilder } from 'discord.js';

export default {
    name: 'encode',
    description: 'Encode/decode text',
    usage: '!encode <base64|hex> <text>',
    category: 'security',
    aliases: ['decode', 'base64', 'hex'],

    async execute(message: Message, args: string[]): Promise<void> {
        const commandName = message.content.split(' ')[0].slice(1).toLowerCase();

        let action: 'encode' | 'decode';
        let type: string;
        let text: string;

        if (commandName === 'decode') {
            action = 'decode'; type = args[0]?.toLowerCase(); text = args.slice(1).join(' ');
        } else if (['base64', 'hex'].includes(commandName)) {
            action = 'encode'; type = commandName; text = args.join(' ');
        } else {
            action = 'encode'; type = args[0]?.toLowerCase(); text = args.slice(1).join(' ');
        }

        if (!text || !type) {
            await message.reply('```\n⚠ Usage: !encode <base64|hex> <text>\n```');
            return;
        }

        try {
            let result: string;

            switch (type) {
                case 'base64':
                    result = action === 'encode'
                        ? Buffer.from(text).toString('base64')
                        : Buffer.from(text, 'base64').toString('utf8');
                    break;
                case 'hex':
                    result = action === 'encode'
                        ? Buffer.from(text).toString('hex')
                        : Buffer.from(text, 'hex').toString('utf8');
                    break;
                case 'url':
                    result = action === 'encode'
                        ? encodeURIComponent(text)
                        : decodeURIComponent(text);
                    break;
                default:
                    await message.reply('```\n⚠ Types: base64, hex, url\n```');
                    return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({
                    name: `ZECURX ${action.toUpperCase()}R`,
                    iconURL: message.client.user?.displayAvatarURL()
                })
                .setDescription(`\`\`\`ansi\n\u001b[2;36m[${type.toUpperCase()}]\u001b[0m ${action === 'encode' ? 'Encoded' : 'Decoded'}\n\`\`\``)
                .addFields(
                    { name: '› INPUT', value: `\`\`\`\n${text.slice(0, 400)}\n\`\`\``, inline: false },
                    { name: '› OUTPUT', value: `\`\`\`\n${result.slice(0, 400)}\n\`\`\``, inline: false }
                )
                .setFooter({ text: 'ZECURX SECURITY' });

            await message.reply({ embeds: [embed] });

        } catch (error) {
            await message.reply('```\n⚠ Invalid input for decoding\n```');
        }
    }
};
