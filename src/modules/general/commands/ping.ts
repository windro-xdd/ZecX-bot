import { Message, EmbedBuilder } from 'discord.js';

export default {
    name: 'ping',
    description: 'Check bot latency',
    usage: '!ping',
    category: 'general',
    aliases: ['latency', 'pong'],

    async execute(message: Message, args: string[]): Promise<void> {
        const start = Date.now();
        const sent = await message.reply('```\n⏳ Measuring...\n```');
        const latency = Date.now() - start;
        const apiLatency = Math.round(message.client.ws.ping);

        const getStatus = (ms: number) => {
            if (ms < 100) return { bar: '█████', status: 'EXCELLENT', color: 0x57F287 };
            if (ms < 200) return { bar: '████░', status: 'GOOD', color: 0x57F287 };
            if (ms < 400) return { bar: '███░░', status: 'MODERATE', color: 0xFEE75C };
            if (ms < 600) return { bar: '██░░░', status: 'SLOW', color: 0xFFA500 };
            return { bar: '█░░░░', status: 'POOR', color: 0xED4245 };
        };

        const msgStatus = getStatus(latency);
        const apiStatus = getStatus(apiLatency);

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({
                name: 'ZECURX NETWORK STATUS',
                iconURL: message.client.user?.displayAvatarURL()
            })
            .setDescription(`\`\`\`ansi\n\u001b[1;32m● ONLINE\u001b[0m\n\`\`\``)
            .addFields(
                {
                    name: '› RESPONSE TIME',
                    value: `\`\`\`yaml\nLatency: ${latency}ms\nStatus: ${msgStatus.status}\n[${msgStatus.bar}]\n\`\`\``,
                    inline: true
                },
                {
                    name: '› API LATENCY',
                    value: `\`\`\`yaml\nWebSocket: ${apiLatency}ms\nStatus: ${apiStatus.status}\n[${apiStatus.bar}]\n\`\`\``,
                    inline: true
                }
            )
            .setFooter({ text: `ZECURX SECURITY • Uptime: ${formatUptime(message.client.uptime || 0)}` });

        await sent.edit({ content: '', embeds: [embed] });
    }
};

function formatUptime(ms: number): string {
    const hours = Math.floor(ms / 3600000);
    const minutes = Math.floor((ms % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
}
