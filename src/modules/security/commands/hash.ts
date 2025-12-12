import { Message, EmbedBuilder } from 'discord.js';
import crypto from 'crypto';

export default {
    name: 'hash',
    description: 'Generate hash of text',
    usage: '!hash <algorithm> <text>',
    category: 'security',
    aliases: ['md5', 'sha256', 'sha1'],

    async execute(message: Message, args: string[]): Promise<void> {
        const commandName = message.content.split(' ')[0].slice(1).toLowerCase();

        let algorithm: string;
        let text: string;

        if (['md5', 'sha256', 'sha1', 'sha512'].includes(commandName)) {
            algorithm = commandName;
            text = args.join(' ');
        } else {
            algorithm = args[0]?.toLowerCase();
            text = args.slice(1).join(' ');
        }

        if (!text) {
            await message.reply('```\n⚠ Usage: !hash <md5|sha256> <text>\n```');
            return;
        }

        const supportedAlgorithms = ['md5', 'sha1', 'sha256', 'sha512'];

        if (!supportedAlgorithms.includes(algorithm)) {
            await message.reply(`\`\`\`\n⚠ Supported: ${supportedAlgorithms.join(', ')}\n\`\`\``);
            return;
        }

        try {
            const hash = crypto.createHash(algorithm).update(text).digest('hex');

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({
                    name: 'ZECURX HASH GENERATOR',
                    iconURL: message.client.user?.displayAvatarURL()
                })
                .setDescription(`\`\`\`ansi\n\u001b[2;32m[${algorithm.toUpperCase()}]\u001b[0m Hash Generated\n\`\`\``)
                .addFields(
                    {
                        name: '› INPUT',
                        value: `\`\`\`\n${text.slice(0, 100)}${text.length > 100 ? '...' : ''}\n\`\`\``,
                        inline: false
                    },
                    {
                        name: '› OUTPUT',
                        value: `\`\`\`\n${hash}\n\`\`\``,
                        inline: false
                    }
                )
                .setFooter({ text: `ZECURX SECURITY • ${algorithm.toUpperCase()} • ${hash.length * 4} bits` });

            await message.reply({ embeds: [embed] });

        } catch (error) {
            console.error('Hash error:', error);
            await message.reply('```\n⚠ Failed to generate hash\n```');
        }
    }
};
