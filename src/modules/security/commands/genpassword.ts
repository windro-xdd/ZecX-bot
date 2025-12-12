import { Message, EmbedBuilder } from 'discord.js';
import crypto from 'crypto';

export default {
    name: 'genpassword',
    description: 'Generate a secure random password',
    usage: '!genpassword [length]',
    category: 'security',
    aliases: ['genpw', 'passgen'],

    async execute(message: Message, args: string[]): Promise<void> {
        let length = parseInt(args[0]) || 16;
        if (length < 8) length = 8;
        if (length > 64) length = 64;

        const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
        const password = generateSecurePassword(length, chars);
        const entropy = password.length * Math.log2(chars.length);

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({
                name: 'ZECURX PASSWORD GENERATOR',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setDescription(`\`\`\`ansi\n\u001b[1;32mSECURE PASSWORD GENERATED\u001b[0m\n\`\`\``)
            .addFields(
                {
                    name: '› PASSWORD',
                    value: `\`\`\`\n${password}\n\`\`\``,
                    inline: false
                },
                {
                    name: '› SPECS',
                    value: `\`\`\`yaml\nLength: ${password.length}\nEntropy: ${entropy.toFixed(0)} bits\nStrength: ${entropy > 80 ? 'Excellent' : entropy > 60 ? 'Strong' : 'Good'}\n\`\`\``,
                    inline: false
                }
            )
            .setFooter({ text: 'ZECURX SECURITY • Save securely • Auto-deletes in 30s' });

        try {
            await message.author.send({ embeds: [embed] });
            await message.reply('```\n✓ Password sent to DMs\n```');
        } catch {
            const reply = await message.reply({ embeds: [embed] });
            setTimeout(() => reply.delete().catch(() => { }), 30000);
        }
    }
};

function generateSecurePassword(length: number, chars: string): string {
    const randomBytes = crypto.randomBytes(length);
    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars[randomBytes[i] % chars.length];
    }
    return password;
}
