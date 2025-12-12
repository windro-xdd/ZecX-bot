import { Message, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'poll',
    description: 'Create a poll',
    usage: '!poll <question> | <option1> | <option2> ...',
    category: 'utility',
    aliases: ['vote'],

    async execute(message: Message, args: string[]): Promise<void> {
        const input = args.join(' ').split('|').map(s => s.trim());
        const question = input[0];
        const options = input.slice(1);

        if (!question || options.length < 2) {
            await message.reply('```\n⚠ Usage: !poll Question | Option 1 | Option 2 | ...\n```');
            return;
        }

        if (options.length > 5) {
            await message.reply('```\n⚠ Maximum 5 options allowed\n```');
            return;
        }

        const pollId = Date.now().toString(36);
        const votes: Record<string, string[]> = {};
        options.forEach((_, i) => votes[i.toString()] = []);

        // Save poll to database
        await db.collection('polls').doc(pollId).set({
            guildId: message.guild?.id,
            channelId: message.channel.id,
            authorId: message.author.id,
            question,
            options,
            votes,
            createdAt: new Date(),
            active: true
        });

        const embed = new EmbedBuilder()
            .setColor(0x2B2D31)
            .setAuthor({ name: 'ZECURX POLL', iconURL: message.client.user?.displayAvatarURL() })
            .setTitle(question)
            .setDescription(options.map((opt, i) => `\`${i + 1}\` ${opt}`).join('\n\n'))
            .addFields({ name: '› VOTES', value: '```\nNo votes yet\n```' })
            .setFooter({ text: `Poll ID: ${pollId} • Created by ${message.author.tag}` });

        const buttons = options.map((_, i) =>
            new ButtonBuilder()
                .setCustomId(`poll_${pollId}_${i}`)
                .setLabel(`${i + 1}`)
                .setStyle(ButtonStyle.Secondary)
        );

        const row = new ActionRowBuilder<ButtonBuilder>().addComponents(buttons);

        await message.channel.send({ embeds: [embed], components: [row] });
        try { await message.delete(); } catch { }
    }
};
