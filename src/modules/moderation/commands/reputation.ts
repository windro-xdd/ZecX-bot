import { Message, EmbedBuilder } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'reputation',
    description: 'Check user reputation/trust score',
    usage: '!reputation [@user]',
    category: 'moderation',
    aliases: ['rep', 'trust', 'trustscore'],

    async execute(message: Message, args: string[]): Promise<void> {
        const target = message.mentions.users.first() || message.author;
        const key = `${message.guild?.id}-${target.id}`;

        const userDoc = await db.collection('userReputation').doc(key).get();

        let data = userDoc.data() || {
            trustScore: 100,
            reportCount: 0,
            warnCount: 0,
            helpfulCount: 0,
            joinedAt: null
        };

        // Calculate trust score based on factors
        let trustScore = 100;
        trustScore -= (data.reportCount || 0) * 10;
        trustScore -= (data.warnCount || 0) * 15;
        trustScore += (data.helpfulCount || 0) * 5;
        trustScore = Math.max(0, Math.min(100, trustScore));

        const getTrustLevel = (score: number) => {
            if (score >= 90) return { level: 'TRUSTED', color: 0x57F287, bar: '██████████' };
            if (score >= 70) return { level: 'GOOD', color: 0x57F287, bar: '███████░░░' };
            if (score >= 50) return { level: 'NEUTRAL', color: 0xFEE75C, bar: '█████░░░░░' };
            if (score >= 30) return { level: 'SUSPICIOUS', color: 0xFFA500, bar: '███░░░░░░░' };
            return { level: 'UNTRUSTED', color: 0xED4245, bar: '█░░░░░░░░░' };
        };

        const trust = getTrustLevel(trustScore);

        const embed = new EmbedBuilder()
            .setColor(trust.color)
            .setAuthor({ name: 'ZECURX REPUTATION', iconURL: message.client.user?.displayAvatarURL() })
            .setTitle(target.tag)
            .setThumbnail(target.displayAvatarURL())
            .setDescription(`\`\`\`ansi\nTRUST LEVEL: \u001b[1;37m${trust.level}\u001b[0m\n\n[${trust.bar}] ${trustScore}/100\n\`\`\``)
            .addFields(
                { name: '› REPORTS', value: `\`\`\`\n${data.reportCount || 0}\n\`\`\``, inline: true },
                { name: '› WARNINGS', value: `\`\`\`\n${data.warnCount || 0}\n\`\`\``, inline: true },
                { name: '› HELPFUL', value: `\`\`\`\n${data.helpfulCount || 0}\n\`\`\``, inline: true }
            )
            .setFooter({ text: 'ZECURX SECURITY' })
            .setTimestamp();

        await message.reply({ embeds: [embed] });
    }
};
