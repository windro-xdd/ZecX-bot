import { Message, EmbedBuilder } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'remind',
    description: 'Set a reminder',
    usage: '!remind <time> <message>',
    category: 'utility',
    aliases: ['reminder', 'remindme'],

    async execute(message: Message, args: string[]): Promise<void> {
        const timeArg = args[0];
        const reminderText = args.slice(1).join(' ');

        if (!timeArg || !reminderText) {
            await message.reply('```\n⚠ Usage: !remind <time> <message>\nExamples: !remind 1h Check email\n          !remind 30m Take a break\n```');
            return;
        }

        const time = parseTime(timeArg);
        if (!time || time < 60000 || time > 604800000) {
            await message.reply('```\n⚠ Invalid time. Use: 1m, 1h, 1d (min 1 min, max 7 days)\n```');
            return;
        }

        const reminderId = Date.now().toString(36);
        const remindAt = new Date(Date.now() + time);

        // Save reminder
        await db.collection('reminders').doc(reminderId).set({
            guildId: message.guild?.id,
            channelId: message.channel.id,
            userId: message.author.id,
            userTag: message.author.tag,
            message: reminderText,
            remindAt,
            createdAt: new Date()
        });

        // Set timeout (won't persist on restart - need background job for that)
        setTimeout(async () => {
            try {
                const embed = new EmbedBuilder()
                    .setColor(0x5865F2)
                    .setAuthor({ name: 'ZECURX REMINDER', iconURL: message.client.user?.displayAvatarURL() })
                    .setDescription(`\`\`\`\n${reminderText}\n\`\`\``)
                    .setFooter({ text: `Set ${formatDuration(time)} ago` });

                await message.channel.send({
                    content: `<@${message.author.id}>`,
                    embeds: [embed]
                });

                // Delete from database
                await db.collection('reminders').doc(reminderId).delete();
            } catch (e) {
                console.error('Reminder error:', e);
            }
        }, time);

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setDescription(`\`\`\`\n✓ Reminder set for ${formatDuration(time)}\n\`\`\``);

        await message.reply({ embeds: [embed] });
    }
};

function parseTime(input: string): number | null {
    const match = input.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;

    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();

    const multipliers: Record<string, number> = {
        's': 1000,
        'm': 60000,
        'h': 3600000,
        'd': 86400000
    };

    return value * multipliers[unit];
}

function formatDuration(ms: number): string {
    if (ms < 60000) return `${Math.round(ms / 1000)}s`;
    if (ms < 3600000) return `${Math.round(ms / 60000)}m`;
    if (ms < 86400000) return `${Math.round(ms / 3600000)}h`;
    return `${Math.round(ms / 86400000)}d`;
}
