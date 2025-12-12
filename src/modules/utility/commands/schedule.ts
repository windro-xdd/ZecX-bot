import { Message, EmbedBuilder, TextChannel, PermissionFlagsBits } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'schedule',
    description: 'Schedule a message',
    usage: '!schedule <time> #channel <message>',
    category: 'utility',
    aliases: ['schedulemsg', 'timer'],
    permissions: [PermissionFlagsBits.ManageMessages],

    async execute(message: Message, args: string[]): Promise<void> {
        const timeArg = args[0];
        const channel = message.mentions.channels.first() as TextChannel;
        const msgContent = args.slice(2).join(' ');

        if (!timeArg || !channel || !msgContent) {
            await message.reply('```\n⚠ Usage: !schedule <time> #channel <message>\nExample: !schedule 1h #announcements Server maintenance!\n```');
            return;
        }

        const time = parseTime(timeArg);
        if (!time || time < 60000 || time > 604800000) {
            await message.reply('```\n⚠ Invalid time (min: 1m, max: 7d)\n```');
            return;
        }

        const scheduleId = Date.now().toString(36);
        const sendAt = new Date(Date.now() + time);

        // Save to database
        await db.collection('scheduledMessages').doc(scheduleId).set({
            guildId: message.guild?.id,
            channelId: channel.id,
            authorId: message.author.id,
            content: msgContent,
            sendAt,
            createdAt: new Date()
        });

        // Schedule the message
        setTimeout(async () => {
            try {
                const embed = new EmbedBuilder()
                    .setColor(0x5865F2)
                    .setDescription(msgContent)
                    .setFooter({ text: `Scheduled by ${message.author.tag}` })
                    .setTimestamp();

                await channel.send({ embeds: [embed] });
                await db.collection('scheduledMessages').doc(scheduleId).delete();
            } catch (e) {
                console.error('Scheduled message error:', e);
            }
        }, time);

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({ name: 'ZECURX SCHEDULER', iconURL: message.client.user?.displayAvatarURL() })
            .setDescription('```\n✓ Message scheduled\n```')
            .addFields(
                { name: '› CHANNEL', value: `${channel}`, inline: true },
                { name: '› SENDS IN', value: `\`${formatDuration(time)}\``, inline: true }
            )
            .setFooter({ text: `ID: ${scheduleId}` });

        await message.reply({ embeds: [embed] });
    }
};

function parseTime(input: string): number | null {
    const match = input.match(/^(\d+)(m|h|d)$/i);
    if (!match) return null;
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    const multipliers: Record<string, number> = { 'm': 60000, 'h': 3600000, 'd': 86400000 };
    return value * multipliers[unit];
}

function formatDuration(ms: number): string {
    if (ms < 3600000) return `${Math.round(ms / 60000)}m`;
    if (ms < 86400000) return `${Math.round(ms / 3600000)}h`;
    return `${Math.round(ms / 86400000)}d`;
}
