import { Message, EmbedBuilder, TextChannel } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'suggest',
    description: 'Submit a suggestion',
    usage: '!suggest <your suggestion>',
    category: 'utility',
    aliases: ['suggestion', 'idea'],

    async execute(message: Message, args: string[]): Promise<void> {
        const suggestion = args.join(' ');

        if (!suggestion) {
            await message.reply('```\n⚠ Usage: !suggest <your suggestion>\n```');
            return;
        }

        if (suggestion.length > 1000) {
            await message.reply('```\n⚠ Suggestion too long (max 1000 chars)\n```');
            return;
        }

        const suggestionId = Date.now().toString(36);

        // Save to database
        await db.collection('suggestions').doc(suggestionId).set({
            guildId: message.guild?.id,
            authorId: message.author.id,
            authorTag: message.author.tag,
            content: suggestion,
            status: 'pending',
            upvotes: [],
            downvotes: [],
            createdAt: new Date()
        });

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({ name: 'ZECURX SUGGESTION', iconURL: message.client.user?.displayAvatarURL() })
            .setDescription(`\`\`\`\n${suggestion}\n\`\`\``)
            .addFields(
                { name: '› STATUS', value: '`PENDING`', inline: true },
                { name: '› VOTES', value: '👍 0 | 👎 0', inline: true }
            )
            .setFooter({ text: `ID: ${suggestionId} • By ${message.author.tag}` })
            .setTimestamp();

        const sent = await message.channel.send({ embeds: [embed] });
        await sent.react('👍');
        await sent.react('👎');

        try { await message.delete(); } catch { }

        await message.author.send({
            content: `\`\`\`\n✓ Suggestion submitted (ID: ${suggestionId})\n\`\`\``
        }).catch(() => { });
    }
};
