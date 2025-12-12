import { Message, EmbedBuilder } from 'discord.js';
import https from 'https';
import http from 'http';
import { URL } from 'url';

const SUSPICIOUS_PATTERNS = [
    /login.*\..*\.(tk|ml|ga|cf|gq)/i,
    /paypal.*\.(?!paypal\.com)/i,
    /microsoft.*\.(?!microsoft\.com)/i,
    /discord.*\.(?!discord\.com|discord\.gg)/i,
    /free.*nitro/i,
];

const SUSPICIOUS_TLDS = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top'];

export default {
    name: 'checkurl',
    description: 'Check if a URL is potentially malicious',
    usage: '!checkurl <url>',
    category: 'security',
    aliases: ['urlcheck', 'scanurl'],

    async execute(message: Message, args: string[]): Promise<void> {
        let url = args[0];

        if (!url) {
            await message.reply('```\n⚠ Usage: !checkurl <url>\n```');
            return;
        }

        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }

        const loadingMsg = await message.reply('```\n⏳ Scanning URL...\n```');

        try {
            const parsedUrl = new URL(url);
            const hostname = parsedUrl.hostname;
            const findings: string[] = [];
            const safe: string[] = [];
            let riskScore = 0;

            // Checks
            for (const pattern of SUSPICIOUS_PATTERNS) {
                if (pattern.test(url)) { findings.push('Phishing pattern detected'); riskScore += 30; break; }
            }

            for (const tld of SUSPICIOUS_TLDS) {
                if (hostname.endsWith(tld)) { findings.push(`Suspicious TLD: ${tld}`); riskScore += 20; break; }
            }

            if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname)) {
                findings.push('IP address used'); riskScore += 25;
            }

            if (url.includes('@')) { findings.push('Contains @ symbol'); riskScore += 40; }

            if (parsedUrl.protocol === 'http:') { findings.push('No HTTPS'); riskScore += 15; }
            else { safe.push('HTTPS enabled'); }

            if (hostname.split('.').length <= 3) { safe.push('Normal subdomain count'); }
            else { findings.push('Excessive subdomains'); riskScore += 10; }

            // Determine verdict
            let verdict: string;
            let color: number;
            let indicator: string;

            if (riskScore >= 50) {
                verdict = 'HIGH RISK'; color = 0xED4245; indicator = '🔴';
            } else if (riskScore >= 25) {
                verdict = 'SUSPICIOUS'; color = 0xFEE75C; indicator = '🟡';
            } else if (riskScore > 0) {
                verdict = 'LOW RISK'; color = 0xFFA500; indicator = '🟠';
            } else {
                verdict = 'LIKELY SAFE'; color = 0x57F287; indicator = '🟢';
            }

            const embed = new EmbedBuilder()
                .setColor(color)
                .setAuthor({
                    name: 'ZECURX URL SCANNER',
                    iconURL: message.client.user?.displayAvatarURL()
                })
                .setDescription(`\`\`\`ansi\n${indicator} VERDICT: \u001b[1;37m${verdict}\u001b[0m\n\nRisk Score: ${riskScore}/100\n\`\`\``)
                .addFields(
                    {
                        name: '› TARGET',
                        value: `\`\`\`\n${hostname}\n\`\`\``,
                        inline: false
                    }
                )
                .setFooter({ text: 'ZECURX SECURITY • Always verify before clicking' });

            if (findings.length > 0) {
                embed.addFields({
                    name: '› THREATS DETECTED',
                    value: `\`\`\`diff\n${findings.map(f => `- ${f}`).join('\n')}\n\`\`\``,
                    inline: true
                });
            }

            if (safe.length > 0) {
                embed.addFields({
                    name: '› PASSED CHECKS',
                    value: `\`\`\`diff\n${safe.map(s => `+ ${s}`).join('\n')}\n\`\`\``,
                    inline: true
                });
            }

            await loadingMsg.edit({ content: '', embeds: [embed] });

        } catch (error) {
            console.error('URL check error:', error);
            await loadingMsg.edit('```\n⚠ Invalid URL format\n```');
        }
    }
};
