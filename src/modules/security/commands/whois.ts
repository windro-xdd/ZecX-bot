import { Message, EmbedBuilder } from 'discord.js';
import https from 'https';

export default {
    name: 'whois',
    description: 'Look up WHOIS information for a domain',
    usage: '!whois <domain>',
    category: 'security',
    aliases: ['domaininfo'],

    async execute(message: Message, args: string[]): Promise<void> {
        let domain = args[0]?.replace(/^https?:\/\//, '').split('/')[0];

        if (!domain) {
            await message.reply('❌ Usage: `!whois <domain>`');
            return;
        }

        const loadingMsg = await message.reply('🔍 Looking up WHOIS data...');

        try {
            // Use a free WHOIS API
            const data = await new Promise<any>((resolve, reject) => {
                https.get(`https://api.api-ninjas.com/v1/whois?domain=${domain}`, {
                    headers: { 'X-Api-Key': 'demo' } // Free tier
                }, (res) => {
                    let data = '';
                    res.on('data', chunk => data += chunk);
                    res.on('end', () => {
                        try {
                            resolve(JSON.parse(data));
                        } catch (e) {
                            resolve({});
                        }
                    });
                }).on('error', () => resolve({}));
            });

            const embed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle(`📋 WHOIS: ${domain}`)
                .addFields(
                    { name: 'Registrar', value: data.registrar || 'Unknown', inline: true },
                    { name: 'Created', value: formatDate(data.creation_date) || 'Unknown', inline: true },
                    { name: 'Expires', value: formatDate(data.expiration_date) || 'Unknown', inline: true },
                    { name: 'Name Servers', value: (data.name_servers?.slice(0, 3).join('\n')) || 'Unknown' },
                    { name: 'Status', value: (Array.isArray(data.status) ? data.status[0] : data.status) || 'Unknown' }
                )
                .setFooter({ text: 'Zecurx Security Tools' })
                .setTimestamp();

            await loadingMsg.edit({ content: '', embeds: [embed] });

        } catch (error) {
            console.error('WHOIS error:', error);
            await loadingMsg.edit('❌ Failed to lookup WHOIS data.');
        }
    }
};

function formatDate(dateStr: string | undefined): string | null {
    if (!dateStr) return null;
    try {
        return new Date(dateStr).toLocaleDateString();
    } catch {
        return dateStr;
    }
}
