import {
    Message,
    EmbedBuilder,
    PermissionFlagsBits,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelType,
    TextChannel,
    CategoryChannel
} from 'discord.js';
import TicketModel, { getTicketSettings, getUserOpenTickets, createTicket } from '../models/Ticket';

export default {
    name: 'ticket',
    description: 'Create a support ticket',
    usage: '!ticket [subject]',
    category: 'tickets',
    aliases: ['new', 'support'],

    async execute(message: Message, args: string[]): Promise<void> {
        if (!message.guild || !message.member) {
            await message.reply('❌ This command can only be used in a server.');
            return;
        }

        const subject = args.join(' ') || 'Support Request';

        try {
            // Check settings
            const settings = await getTicketSettings(message.guild.id);

            // Check if user has too many open tickets
            const openTickets = await getUserOpenTickets(message.guild.id, message.author.id);
            const maxTickets = settings?.maxOpenTickets || 3;

            if (openTickets.length >= maxTickets) {
                await message.reply(`❌ You already have ${openTickets.length} open ticket(s). Please close one before opening another.`);
                return;
            }

            // Find or create tickets category
            let category: CategoryChannel | undefined;
            if (settings?.categoryId) {
                category = message.guild.channels.cache.get(settings.categoryId) as CategoryChannel;
            }

            if (!category) {
                category = message.guild.channels.cache.find(
                    c => c.type === ChannelType.GuildCategory && c.name.toLowerCase().includes('ticket')
                ) as CategoryChannel;
            }

            // Create ticket channel
            const ticketNumber = Date.now().toString(36).slice(-4);
            const channelName = `ticket-${message.author.username}-${ticketNumber}`.toLowerCase().replace(/[^a-z0-9-]/g, '');

            const ticketChannel = await message.guild.channels.create({
                name: channelName,
                type: ChannelType.GuildText,
                parent: category?.id,
                permissionOverwrites: [
                    {
                        id: message.guild.id,
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: message.author.id,
                        allow: [
                            PermissionFlagsBits.ViewChannel,
                            PermissionFlagsBits.SendMessages,
                            PermissionFlagsBits.ReadMessageHistory,
                            PermissionFlagsBits.AttachFiles,
                        ],
                    },
                ],
            });

            // Add support role if configured
            if (settings?.supportRoleId) {
                await ticketChannel.permissionOverwrites.create(settings.supportRoleId, {
                    ViewChannel: true,
                    SendMessages: true,
                    ReadMessageHistory: true,
                });
            }

            // Save ticket to database
            const ticketId = await createTicket({
                guildId: message.guild.id,
                channelId: ticketChannel.id,
                creatorId: message.author.id,
                creatorTag: message.author.tag,
                category: 'support',
                subject,
                status: 'open',
                messages: [],
                createdAt: new Date(),
            });

            // Create welcome embed
            const embed = new EmbedBuilder()
                .setColor(0x5865F2)
                .setTitle('🎫 Ticket Created')
                .setDescription(settings?.welcomeMessage || 'Thank you for creating a ticket! Our team will assist you shortly.')
                .addFields(
                    { name: 'Subject', value: subject, inline: true },
                    { name: 'Created By', value: `<@${message.author.id}>`, inline: true },
                    { name: 'Ticket ID', value: ticketId.slice(-8), inline: true }
                )
                .setFooter({ text: 'Use the buttons below to manage this ticket' })
                .setTimestamp();

            // Create action buttons
            const row = new ActionRowBuilder<ButtonBuilder>()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('ticket_close')
                        .setLabel('Close Ticket')
                        .setStyle(ButtonStyle.Danger)
                        .setEmoji('🔒'),
                    new ButtonBuilder()
                        .setCustomId('ticket_claim')
                        .setLabel('Claim')
                        .setStyle(ButtonStyle.Primary)
                        .setEmoji('✋'),
                );

            await ticketChannel.send({
                content: `<@${message.author.id}>`,
                embeds: [embed],
                components: [row]
            });

            // Confirm in original channel
            await message.reply(`✅ Ticket created! <#${ticketChannel.id}>`);

        } catch (error) {
            console.error('Error creating ticket:', error);
            await message.reply('❌ Failed to create ticket. Please try again.');
        }
    }
};
