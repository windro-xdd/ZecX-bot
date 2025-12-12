import {
    Interaction,
    ButtonInteraction,
    EmbedBuilder,
    TextChannel,
    PermissionFlagsBits
} from 'discord.js';
import { getTicketByChannel, closeTicket } from '../models/Ticket';

export async function handleTicketButton(interaction: ButtonInteraction): Promise<void> {
    if (!interaction.guild || !interaction.member) return;

    const customId = interaction.customId;

    if (customId === 'ticket_close') {
        await handleCloseButton(interaction);
    } else if (customId === 'ticket_claim') {
        await handleClaimButton(interaction);
    }
}

async function handleCloseButton(interaction: ButtonInteraction): Promise<void> {
    const ticket = await getTicketByChannel(interaction.channel!.id);

    if (!ticket) {
        await interaction.reply({ content: '❌ Ticket not found.', ephemeral: true });
        return;
    }

    // Check permissions
    const isCreator = ticket.creatorId === interaction.user.id;
    const member = interaction.guild!.members.cache.get(interaction.user.id);
    const isStaff = member?.permissions.has(PermissionFlagsBits.ManageChannels) || false;

    if (!isCreator && !isStaff) {
        await interaction.reply({ content: '❌ Only the ticket creator or staff can close this ticket.', ephemeral: true });
        return;
    }

    // Generate transcript
    const channel = interaction.channel as TextChannel;
    const messages = await channel.messages.fetch({ limit: 100 });
    const transcript = messages
        .reverse()
        .map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content}`)
        .join('\n');

    // Close ticket
    await closeTicket(ticket.ticketId, interaction.user.id, transcript);

    const embed = new EmbedBuilder()
        .setColor(0xED4245)
        .setTitle('🔒 Ticket Closed')
        .setDescription(`Closed by <@${interaction.user.id}>`)
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });

    setTimeout(async () => {
        try {
            await channel.delete('Ticket closed');
        } catch (e) {
            console.error('Failed to delete ticket channel:', e);
        }
    }, 5000);
}

async function handleClaimButton(interaction: ButtonInteraction): Promise<void> {
    const ticket = await getTicketByChannel(interaction.channel!.id);

    if (!ticket) {
        await interaction.reply({ content: '❌ Ticket not found.', ephemeral: true });
        return;
    }

    if (ticket.claimedBy) {
        await interaction.reply({ content: `❌ This ticket is already claimed by <@${ticket.claimedBy}>.`, ephemeral: true });
        return;
    }

    const member = interaction.guild!.members.cache.get(interaction.user.id);
    const isStaff = member?.permissions.has(PermissionFlagsBits.ManageChannels) || false;

    if (!isStaff) {
        await interaction.reply({ content: '❌ Only staff can claim tickets.', ephemeral: true });
        return;
    }

    const embed = new EmbedBuilder()
        .setColor(0x57F287)
        .setTitle('✋ Ticket Claimed')
        .setDescription(`<@${interaction.user.id}> will be assisting with this ticket.`)
        .setTimestamp();

    await interaction.reply({ embeds: [embed] });
}

export default handleTicketButton;
