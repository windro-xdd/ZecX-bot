import { Message, EmbedBuilder } from 'discord.js';
import http from 'http';

export default {
    name: 'iplookup',
    description: 'Look up information about an IP address',
    usage: '!iplookup <ip-address>',
    category: 'security',
    aliases: ['ip', 'ipinfo'],

    async execute(message: Message, args: string[]): Promise<void> {
        const ip = args[0];

        if (!ip) {
            await message.reply('```\n⚠ Usage: !iplookup <ip-address>\n```');
            return;
        }

        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(ip)) {
            await message.reply('```\n⚠ Invalid IP address format\n```');
            return;
        }

        try {
            const data = await new Promise<any>((resolve, reject) => {
                http.get(`http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`, (res) => {
                    let data = '';
                    res.on('data', chunk => data += chunk);
                    res.on('end', () => {
                        try {
                            resolve(JSON.parse(data));
                        } catch (e) {
                            reject(e);
                        }
                    });
                }).on('error', reject);
            });

            if (data.status === 'fail') {
                await message.reply(`\`\`\`\n⚠ ${data.message || 'Lookup failed'}\n\`\`\``);
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({
                    name: 'ZECURX IP INTELLIGENCE',
                    iconURL: message.client.user?.displayAvatarURL()
                })
                .setTitle(`\`${ip}\``)
                .setDescription('```ansi\n\u001b[2;36m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\u001b[0m\n```')
                .addFields(
                    {
                        name: '› GEOLOCATION',
                        value: `\`\`\`yaml\nCity: ${data.city || 'Unknown'}\nRegion: ${data.regionName || 'Unknown'}\nCountry: ${data.country || 'Unknown'} [${data.countryCode || '??'}]\nCoords: ${data.lat || '?'}, ${data.lon || '?'}\nTimezone: ${data.timezone || 'Unknown'}\n\`\`\``,
                        inline: false
                    },
                    {
                        name: '› NETWORK INFO',
                        value: `\`\`\`yaml\nISP: ${data.isp || 'Unknown'}\nOrg: ${data.org || 'Unknown'}\nASN: ${data.as || 'Unknown'}\n\`\`\``,
                        inline: false
                    }
                )
                .setFooter({ text: `ZECURX SECURITY • ${new Date().toLocaleTimeString()}` })
                .setTimestamp();

            await message.reply({ embeds: [embed] });

        } catch (error) {
            console.error('IP lookup error:', error);
            await message.reply('```\n⚠ Lookup failed. Try again later.\n```');
        }
    }
};
