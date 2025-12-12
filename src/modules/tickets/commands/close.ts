import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits,
    TextChannel
} from 'discord.js';
import { getTicketByChannel, closeTicket, getTicket } from '../models/Ticket';

export default {
    name: 'close',
    description: 'Close the current ticket',
    usage: '!close [reason]',
    category: 'tickets',
    aliases: ['closeticket'],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild || !message.member) {
            await message.reply('❌ This command can only be used in a server.');
            return;
        }

        const reason = args.join(' ') || 'No reason provided';

        try {
            // Check if this is a ticket channel
            const ticket = await getTicketByChannel(message.channel.id);

            if (!ticket) {
                await message.reply('❌ This command can only be used in a ticket channel.');
                return;
            }

            // Check permissions - creator or staff can close
            const isCreator = ticket.creatorId === message.author.id;
            const isStaff = message.member.permissions.has(PermissionFlagsBits.ManageChannels);

            if (!isCreator && !isStaff) {
                await message.reply('❌ Only the ticket creator or staff can close this ticket.');
                return;
            }

            // Generate transcript
            const channel = message.channel as TextChannel;
            const messages = await channel.messages.fetch({ limit: 100 });
            const transcript = messages
                .reverse()
                .map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content}`)
                .join('\n');

            // Close the ticket in database
            await closeTicket(ticket.ticketId, message.author.id, transcript);

            // Send closing message
            const embed = new EmbedBuilder()
                .setColor(0xED4245)
                .setTitle('🔒 Ticket Closed')
                .setDescription(`This ticket has been closed by <@${message.author.id}>`)
                .addFields(
                    { name: 'Reason', value: reason },
                    { name: 'Closed At', value: new Date().toLocaleString() }
                )
                .setTimestamp();

            await message.channel.send({ embeds: [embed] });

            // Delete channel after 5 seconds
            await message.channel.send('📝 This channel will be deleted in 5 seconds...');

            setTimeout(async () => {
                try {
                    await channel.delete('Ticket closed');
                } catch (e) {
                    console.error('Failed to delete ticket channel:', e);
                }
            }, 5000);

        } catch (error) {
            console.error('Error closing ticket:', error);
            await message.reply('❌ Failed to close ticket. Please try again.');
        }
    }
};
