import { Message, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'note',
    description: 'Add a staff note to a user',
    usage: '!note <add|view|clear> @user [note]',
    category: 'moderation',
    aliases: ['notes', 'usernote'],
    permissions: [PermissionFlagsBits.ModerateMembers],

    async execute(message: Message, args: string[]): Promise<void> {
        const action = args[0]?.toLowerCase();
        const target = message.mentions.users.first();

        if (!action || !target) {
            await message.reply('```\n⚠ Usage: !note <add|view|clear> @user [note]\n```');
            return;
        }

        const key = `${message.guild?.id}-${target.id}`;
        const notesRef = db.collection('userNotes').doc(key);

        if (action === 'add') {
            const noteText = args.slice(2).join(' ');
            if (!noteText) {
                await message.reply('```\n⚠ Please provide a note\n```');
                return;
            }

            const doc = await notesRef.get();
            const notes = doc.data()?.notes || [];

            notes.push({
                content: noteText,
                addedBy: message.author.tag,
                addedById: message.author.id,
                timestamp: new Date()
            });

            await notesRef.set({
                guildId: message.guild?.id,
                UserId: target.id,
                notes
            }, { merge: true });

            await message.reply(`\`\`\`\n✓ Note added to ${target.tag}\n\`\`\``);

        } else if (action === 'view') {
            const doc = await notesRef.get();
            const notes = doc.data()?.notes || [];

            if (notes.length === 0) {
                await message.reply(`\`\`\`\n⚠ No notes for ${target.tag}\n\`\`\``);
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({ name: 'ZECURX USER NOTES', iconURL: message.client.user?.displayAvatarURL() })
                .setTitle(target.tag)
                .setThumbnail(target.displayAvatarURL())
                .setDescription(notes.slice(-5).map((n: any, i: number) =>
                    `\`${i + 1}\` ${n.content}\n   *- ${n.addedBy}*`
                ).join('\n\n'))
                .setFooter({ text: `${notes.length} total notes` });

            await message.reply({ embeds: [embed] });

        } else if (action === 'clear') {
            await notesRef.delete();
            await message.reply(`\`\`\`\n✓ Notes cleared for ${target.tag}\n\`\`\``);
        }
    }
};
