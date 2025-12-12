import { Message, EmbedBuilder, PermissionFlagsBits } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'autorespond',
    description: 'Set up auto-responses',
    usage: '!autorespond <add|remove|list> [trigger] [response]',
    category: 'utility',
    aliases: ['ar', 'autoresponse'],
    permissions: [PermissionFlagsBits.ManageGuild],

    async execute(message: Message, args: string[]): Promise<void> {
        const action = args[0]?.toLowerCase();
        const settingsRef = db.collection('autoResponders').doc(message.guild!.id);

        if (!action || !['add', 'remove', 'list'].includes(action)) {
            await message.reply('```\n⚠ Usage: !autorespond add <trigger> | <response>\n         !autorespond remove <trigger>\n         !autorespond list\n```');
            return;
        }

        if (action === 'list') {
            const doc = await settingsRef.get();
            const responses = doc.data()?.responses || {};
            const triggers = Object.keys(responses);

            if (triggers.length === 0) {
                await message.reply('```\n⚠ No auto-responses configured\n```');
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({ name: 'ZECURX AUTO-RESPONDER', iconURL: message.client.user?.displayAvatarURL() })
                .setDescription(triggers.map((t, i) => `\`${i + 1}\` **${t}** → ${responses[t].slice(0, 50)}...`).join('\n'))
                .setFooter({ text: `${triggers.length} auto-responses` });

            await message.reply({ embeds: [embed] });
            return;
        }

        if (action === 'add') {
            const input = args.slice(1).join(' ').split('|').map(s => s.trim());
            const trigger = input[0]?.toLowerCase();
            const response = input[1];

            if (!trigger || !response) {
                await message.reply('```\n⚠ Usage: !autorespond add <trigger> | <response>\n```');
                return;
            }

            const doc = await settingsRef.get();
            const responses = doc.data()?.responses || {};
            responses[trigger] = response;

            await settingsRef.set({ responses }, { merge: true });
            await message.reply(`\`\`\`\n✓ Auto-response added: "${trigger}"\n\`\`\``);

        } else if (action === 'remove') {
            const trigger = args.slice(1).join(' ').toLowerCase();

            if (!trigger) {
                await message.reply('```\n⚠ Usage: !autorespond remove <trigger>\n```');
                return;
            }

            const doc = await settingsRef.get();
            const responses = doc.data()?.responses || {};

            if (!responses[trigger]) {
                await message.reply('```\n⚠ Trigger not found\n```');
                return;
            }

            delete responses[trigger];
            await settingsRef.set({ responses }, { merge: true });
            await message.reply(`\`\`\`\n✓ Auto-response removed: "${trigger}"\n\`\`\``);
        }
    }
};

// Export function to check and respond
export async function checkAutoRespond(message: Message) {
    if (!message.guild || message.author.bot) return;

    const doc = await db.collection('autoResponders').doc(message.guild.id).get();
    const responses = doc.data()?.responses || {};

    const content = message.content.toLowerCase();

    for (const [trigger, response] of Object.entries(responses)) {
        if (content.includes(trigger)) {
            await message.reply(response as string);
            break;
        }
    }
}
