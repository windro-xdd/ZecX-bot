import { Message, EmbedBuilder } from 'discord.js';
import dns from 'dns';
import { promisify } from 'util';

const resolveMx = promisify(dns.resolveMx);
const resolveTxt = promisify(dns.resolveTxt);
const resolve4 = promisify(dns.resolve4);
const resolve6 = promisify(dns.resolve6);
const resolveNs = promisify(dns.resolveNs);

export default {
    name: 'dnslookup',
    description: 'Look up DNS records for a domain',
    usage: '!dnslookup <domain>',
    category: 'security',
    aliases: ['dns', 'nslookup'],

    async execute(message: Message, args: string[]): Promise<void> {
        const domain = args[0]?.replace(/^https?:\/\//, '').split('/')[0];

        if (!domain) {
            await message.reply('```\n⚠ Usage: !dnslookup <domain>\n```');
            return;
        }

        const loadingMsg = await message.reply('```\n⏳ Resolving DNS records...\n```');

        try {
            const results: Record<string, string[]> = {};

            try { results['A'] = await resolve4(domain); } catch { results['A'] = ['-']; }
            try { results['AAAA'] = await resolve6(domain); } catch { results['AAAA'] = ['-']; }
            try {
                const mx = await resolveMx(domain);
                results['MX'] = mx.map(r => `${r.exchange} [${r.priority}]`);
            } catch { results['MX'] = ['-']; }
            try { results['NS'] = await resolveNs(domain); } catch { results['NS'] = ['-']; }
            try {
                const txt = await resolveTxt(domain);
                results['TXT'] = txt.map(r => r.join('').slice(0, 50));
            } catch { results['TXT'] = ['-']; }

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({
                    name: 'ZECURX DNS RESOLVER',
                    iconURL: message.client.user?.displayAvatarURL()
                })
                .setTitle(`\`${domain}\``)
                .addFields(
                    {
                        name: '› A RECORDS (IPv4)',
                        value: `\`\`\`\n${results['A'].slice(0, 3).join('\n')}\n\`\`\``,
                        inline: true
                    },
                    {
                        name: '› AAAA RECORDS (IPv6)',
                        value: `\`\`\`\n${results['AAAA'].slice(0, 2).join('\n')}\n\`\`\``,
                        inline: true
                    },
                    {
                        name: '› MX RECORDS',
                        value: `\`\`\`\n${results['MX'].slice(0, 3).join('\n')}\n\`\`\``,
                        inline: false
                    },
                    {
                        name: '› NAMESERVERS',
                        value: `\`\`\`\n${results['NS'].slice(0, 4).join('\n')}\n\`\`\``,
                        inline: false
                    }
                )
                .setFooter({ text: 'ZECURX SECURITY' })
                .setTimestamp();

            await loadingMsg.edit({ content: '', embeds: [embed] });

        } catch (error) {
            console.error('DNS lookup error:', error);
            await loadingMsg.edit('```\n⚠ DNS resolution failed\n```');
        }
    }
};
