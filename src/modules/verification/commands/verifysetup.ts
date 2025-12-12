import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    TextChannel
} from 'discord.js';
import { saveVerificationSettings } from '../models/Verification';

export default {
    name: 'verifysetup',
    description: 'Setup the verification system',
    usage: '!verifysetup <verified-role-id> [channel-id]',
    category: 'verification',
    permissions: [PermissionFlagsBits.Administrator],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild) {
            await message.reply('❌ This command can only be used in a server.');
            return;
        }

        const verifiedRoleId = args[0];
        const channelId = args[1] || message.channel.id;

        if (!verifiedRoleId) {
            await message.reply('❌ Usage: `!verifysetup <verified-role-id> [channel-id]`');
            return;
        }

        // Verify the role exists
        const role = message.guild.roles.cache.get(verifiedRoleId);
        if (!role) {
            await message.reply('❌ Role not found. Please provide a valid role ID.');
            return;
        }

        try {
            // Save settings
            await saveVerificationSettings(message.guild.id, {
                enabled: true,
                verifiedRoleId,
                verificationChannelId: channelId,
                method: 'button',
                welcomeMessage: '🔐 **Zecurx Verification**\n\nClick the button below to verify yourself and gain access to the server.\n\nBy verifying, you agree to follow our community guidelines.',
            });

            // Create verification embed
            const embed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle('🔐 Server Verification')
                .setDescription('Welcome to **Zecurx**!\n\nTo access the server, please verify yourself by clicking the button below.')
                .addFields(
                    { name: '📋 Rules', value: '• Be respectful\n• No spam or self-promotion\n• Keep discussions on-topic\n• Follow Discord ToS' }
                )
                .setFooter({ text: 'Zecurx Security Community' })
                .setTimestamp();

            const row = new ActionRowBuilder<ButtonBuilder>()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('verify_button')
                        .setLabel('✅ Verify')
                        .setStyle(ButtonStyle.Success)
                );

            // Send verification message to the channel
            const channel = message.guild.channels.cache.get(channelId) as TextChannel;
            if (channel) {
                await channel.send({ embeds: [embed], components: [row] });
                await message.reply(`✅ Verification system set up! Verification message sent to <#${channelId}>`);
            } else {
                await message.reply('❌ Channel not found.');
            }

        } catch (error) {
            console.error('Error setting up verification:', error);
            await message.reply('❌ Failed to setup verification system.');
        }
    }
};
