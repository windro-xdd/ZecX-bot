import { Message, EmbedBuilder } from 'discord.js';

const tips = [
    { title: 'Strong Passwords', tip: 'Use 16+ chars with mixed case, numbers, and symbols. Use a password manager.', category: 'AUTH' },
    { title: 'Enable 2FA', tip: 'Two-factor authentication prevents 99% of account takeovers. Use Authy or hardware keys.', category: 'AUTH' },
    { title: 'Phishing Defense', tip: 'Never click links from unknown sources. Verify sender addresses. Check URLs carefully.', category: 'SOCIAL' },
    { title: 'Public WiFi', tip: 'Use a VPN on public networks. Avoid sensitive transactions on untrusted networks.', category: 'NETWORK' },
    { title: 'Software Updates', tip: 'Patch vulnerabilities by keeping all software updated. Enable auto-updates.', category: 'SYSTEM' },
    { title: 'Backup Data', tip: 'Follow 3-2-1 rule: 3 copies, 2 media types, 1 offsite. Test your backups.', category: 'DATA' },
    { title: 'Verify HTTPS', tip: 'Look for the padlock. Never enter credentials on HTTP sites.', category: 'NETWORK' },
    { title: 'Social Engineering', tip: 'Verify unexpected requests through trusted channels. Attackers exploit trust.', category: 'SOCIAL' },
    { title: 'Encrypt Data', tip: 'Use full-disk encryption. Encrypt sensitive files with VeraCrypt or BitLocker.', category: 'DATA' },
    { title: 'Zero Trust', tip: 'Never trust, always verify. Authenticate all users and devices.', category: 'POLICY' },
    { title: 'Principle of Least Privilege', tip: 'Only grant minimum permissions needed. Limit admin access.', category: 'POLICY' },
    { title: 'Incident Response', tip: 'Have a plan before you need it. Know who to contact and what to do.', category: 'OPS' }
];

export default {
    name: 'securitytips',
    description: 'Get cybersecurity tips',
    usage: '!securitytips',
    category: 'security',
    aliases: ['sectip', 'cybertip', 'tip'],

    async execute(message: Message, args: string[]): Promise<void> {
        const tip = tips[Math.floor(Math.random() * tips.length)];

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({
                name: 'ZECURX SECURITY ADVISORY',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setDescription(`\`\`\`ansi\n\u001b[1;33m[${tip.category}]\u001b[0m ${tip.title}\n\`\`\``)
            .addFields({
                name: '› RECOMMENDATION',
                value: `\`\`\`\n${tip.tip}\n\`\`\``,
                inline: false
            })
            .setFooter({ text: 'ZECURX SECURITY • Stay vigilant' });

        await message.reply({ embeds: [embed] });
    }
};
