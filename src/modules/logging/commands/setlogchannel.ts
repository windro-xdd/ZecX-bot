import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits,
    TextChannel
} from 'discord.js';
import { db } from '../../../config/firebase';

export default {
    name: 'setlogchannel',
    description: 'Set the logging channel for server events',
    usage: '!setlogchannel #channel',
    category: 'logging',
    permissions: [PermissionFlagsBits.Administrator],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild) {
            await message.reply('❌ This command can only be used in a server.');
            return;
        }

        const channel = message.mentions.channels.first() as TextChannel ||
            message.guild.channels.cache.get(args[0]) as TextChannel;

        if (!channel) {
            await message.reply('❌ Please mention a channel or provide a channel ID.');
            return;
        }

        try {
            await db.collection('loggingSettings').doc(message.guild.id).set({
                enabled: true,
                channelId: channel.id,
                events: {
                    messageDelete: true,
                    messageEdit: true,
                    memberJoin: true,
                    memberLeave: true,
                    memberBan: true,
                    memberUnban: true,
                    roleChange: true,
                    channelCreate: true,
                    channelDelete: true,
                    voiceActivity: true,
                },
                updatedAt: new Date(),
            }, { merge: true });

            const embed = new EmbedBuilder()
                .setColor(0x57F287)
                .setTitle('📋 Logging Configured')
                .setDescription(`All server events will now be logged to ${channel}`)
                .addFields(
                    { name: 'Logged Events', value: '• Message edits/deletes\n• Member joins/leaves\n• Bans/unbans\n• Role changes\n• Channel changes\n• Voice activity' }
                )
                .setTimestamp();

            await message.reply({ embeds: [embed] });

        } catch (error) {
            console.error('Error setting log channel:', error);
            await message.reply('❌ Failed to set log channel.');
        }
    }
};
