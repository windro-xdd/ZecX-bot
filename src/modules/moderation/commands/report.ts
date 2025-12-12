import { Message, EmbedBuilder, TextChannel, PermissionFlagsBits } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'report',
    description: 'Report a user for suspicious activity',
    usage: '!report @user <reason>',
    category: 'moderation',
    aliases: ['reportuser'],

    async execute(message: Message, args: string[]): Promise<void> {
        const target = message.mentions.users.first();
        const reason = args.slice(1).join(' ');

        if (!target) {
            await message.reply('```\n⚠ Usage: !report @user <reason>\n```');
            return;
        }

        if (!reason) {
            await message.reply('```\n⚠ Please provide a reason\n```');
            return;
        }

        if (target.id === message.author.id) {
            await message.reply('```\n⚠ You cannot report yourself\n```');
            return;
        }

        const reportId = Date.now().toString(36);

        // Save report to database
        await db.collection('reports').doc(reportId).set({
            guildId: message.guild?.id,
            reporterId: message.author.id,
            reporterTag: message.author.tag,
            targetId: target.id,
            targetTag: target.tag,
            reason,
            status: 'pending',
            createdAt: new Date()
        });

        // Update user's report count
        const userRef = db.collection('userReputation').doc(`${message.guild?.id}-${target.id}`);
        const userDoc = await userRef.get();
        if (userDoc.exists) {
            await userRef.update({ reportCount: (userDoc.data()?.reportCount || 0) + 1 });
        } else {
            await userRef.set({
                guildId: message.guild?.id,
                userId: target.id,
                reportCount: 1,
                trustScore: 100,
                createdAt: new Date()
            });
        }

        const embed = new EmbedBuilder()
            .setColor(0xED4245)
            .setAuthor({ name: 'ZECURX REPORT SYSTEM', iconURL: message.client.user?.displayAvatarURL() })
            .setDescription('```ansi\n\u001b[1;31mNEW REPORT SUBMITTED\u001b[0m\n```')
            .addFields(
                { name: '› TARGET', value: `\`${target.tag}\``, inline: true },
                { name: '› REPORTER', value: `\`${message.author.tag}\``, inline: true },
                { name: '› REASON', value: `\`\`\`\n${reason}\n\`\`\``, inline: false }
            )
            .setFooter({ text: `Report ID: ${reportId}` })
            .setTimestamp();

        // Try to find a mod-log or reports channel
        const logChannel = message.guild?.channels.cache.find(
            c => c.name.includes('mod-log') || c.name.includes('reports') || c.name.includes('staff')
        ) as TextChannel;

        if (logChannel) {
            await logChannel.send({ embeds: [embed] });
        }

        await message.reply('```\n✓ Report submitted. Staff will review it.\n```');
        try { await message.delete(); } catch { }
    }
};
