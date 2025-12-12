import {
    ButtonInteraction,
    EmbedBuilder,
    GuildMember
} from 'discord.js';
import { getVerificationSettings } from '../models/Verification';

export async function handleVerifyButton(interaction: ButtonInteraction): Promise<void> {
    if (!interaction.guild || !interaction.member) return;
    if (interaction.customId !== 'verify_button') return;

    try {
        const settings = await getVerificationSettings(interaction.guild.id);

        if (!settings?.enabled || !settings.verifiedRoleId) {
            await interaction.reply({
                content: '❌ Verification system is not configured.',
                ephemeral: true
            });
            return;
        }

        const member = interaction.member as GuildMember;
        const role = interaction.guild.roles.cache.get(settings.verifiedRoleId);

        if (!role) {
            await interaction.reply({
                content: '❌ Verified role not found.',
                ephemeral: true
            });
            return;
        }

        // Check if already verified
        if (member.roles.cache.has(settings.verifiedRoleId)) {
            await interaction.reply({
                content: '✅ You are already verified!',
                ephemeral: true
            });
            return;
        }

        // Add verified role
        await member.roles.add(role);

        // Remove unverified role if set
        if (settings.unverifiedRoleId) {
            const unverifiedRole = interaction.guild.roles.cache.get(settings.unverifiedRoleId);
            if (unverifiedRole && member.roles.cache.has(settings.unverifiedRoleId)) {
                await member.roles.remove(unverifiedRole);
            }
        }

        const embed = new EmbedBuilder()
            .setColor(0x57F287)
            .setTitle('✅ Verified!')
            .setDescription(`Welcome to **${interaction.guild.name}**!\n\nYou now have access to the server.`)
            .setTimestamp();

        await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
        console.error('Error verifying member:', error);
        await interaction.reply({
            content: '❌ Failed to verify. Please contact an admin.',
            ephemeral: true
        });
    }
}

export default handleVerifyButton;
