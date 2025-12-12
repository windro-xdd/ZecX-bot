import { Message, EmbedBuilder, TextChannel, PermissionFlagsBits } from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'starboard',
    description: 'Configure the starboard',
    usage: '!starboard <set|disable> [#channel] [threshold]',
    category: 'utility',
    aliases: ['star'],
    permissions: [PermissionFlagsBits.ManageGuild],

    async execute(message: Message, args: string[]): Promise<void> {
        const action = args[0]?.toLowerCase();

        if (!action) {
            await message.reply('```\n⚠ Usage: !starboard set #channel [threshold]\n         !starboard disable\n```');
            return;
        }

        const settingsRef = db.collection('starboardSettings').doc(message.guild!.id);

        if (action === 'set') {
            const channel = message.mentions.channels.first() as TextChannel;
            const threshold = parseInt(args[2]) || 3;

            if (!channel) {
                await message.reply('```\n⚠ Please mention a channel\n```');
                return;
            }

            await settingsRef.set({
                enabled: true,
                channelId: channel.id,
                threshold,
                emoji: '⭐',
                updatedAt: new Date()
            });

            const embed = new EmbedBuilder()
                .setColor(0x2B2D31)
                .setAuthor({ name: 'ZECURX STARBOARD', iconURL: message.client.user?.displayAvatarURL() })
                .setDescription('```\n✓ Starboard configured\n```')
                .addFields(
                    { name: '› CHANNEL', value: `${channel}`, inline: true },
                    { name: '› THRESHOLD', value: `${threshold} ⭐`, inline: true }
                );

            await message.reply({ embeds: [embed] });

        } else if (action === 'disable') {
            await settingsRef.set({ enabled: false }, { merge: true });
            await message.reply('```\n✓ Starboard disabled\n```');
        }
    }
};

// Export function to handle star reactions
export async function handleStarReaction(
    messageId: string,
    guildId: string,
    starCount: number,
    client: any
) {
    const settingsDoc = await db.collection('starboardSettings').doc(guildId).get();
    const settings = settingsDoc.data();

    if (!settings?.enabled || starCount < settings.threshold) return;

    // Continue with starboard logic...
}
