import { Message, PermissionsBitField, EmbedBuilder, TextChannel } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import Warning from '../../../models/Warning';
import GuildMember from '../../../models/GuildMember';
import Guild from '../../../models/Guild';
import logger from '../../../utils/logger';

const ban: Command = {
    name: 'ban',
    description: 'Ban a user from the server',
    usage: 'ban <@user|userID> [reason]',
    category: 'moderation',
    permissions: [PermissionsBitField.Flags.BanMembers],
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        const targetUser = message.mentions.users.first() ||
            await message.client.users.fetch(args[0]).catch(() => null);

        if (!targetUser) {
            return message.reply('❌ Please mention a user or provide a valid user ID.');
        }

        const reason = args.slice(1).join(' ') || 'No reason provided';

        // Check bot permissions
        if (!message.guild.members.me?.permissions.has(PermissionsBitField.Flags.BanMembers)) {
            return message.reply('❌ I don\'t have permission to ban members.');
        }

        // Check if target is bannable
        const targetMember = await message.guild.members.fetch(targetUser.id).catch(() => null);

        if (targetMember) {
            if (targetMember.id === message.author.id) {
                return message.reply('❌ You cannot ban yourself!');
            }

            if (targetMember.id === message.client.user?.id) {
                return message.reply('❌ I cannot ban myself!');
            }

            if (targetMember.roles.highest.position >= message.member!.roles.highest.position) {
                return message.reply('❌ You cannot ban someone with equal or higher role than you!');
            }

            if (targetMember.roles.highest.position >= message.guild.members.me!.roles.highest.position) {
                return message.reply('❌ I cannot ban someone with equal or higher role than me!');
            }
        }

        try {
            // Try to DM the user
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('🔨 You have been banned')
                    .setDescription(`You have been banned from **${message.guild.name}**`)
                    .addFields(
                        { name: 'Reason', value: reason },
                        { name: 'Moderator', value: message.author.tag }
                    )
                    .setColor(0xFF0000)
                    .setTimestamp();

                await targetUser.send({ embeds: [dmEmbed] });
            } catch {
                // User has DMs disabled
            }

            // Ban the user
            await message.guild.members.ban(targetUser.id, { reason });

            // Confirmation message
            const embed = new EmbedBuilder()
                .setTitle('✅ User Banned')
                .setDescription(`**${targetUser.tag}** has been banned`)
                .addFields(
                    { name: 'User ID', value: targetUser.id, inline: true },
                    { name: 'Moderator', value: message.author.tag, inline: true },
                    { name: 'Reason', value: reason }
                )
                .setColor(0x00FF00)
                .setTimestamp();

            await message.reply({ embeds: [embed] });

            // Log to mod channel
            const guildConfig = await Guild.findOne({ guildId: message.guild.id });

            if (guildConfig?.settings.moderation.logChannelId) {
                const logChannel = message.guild.channels.cache.get(
                    guildConfig.settings.moderation.logChannelId
                ) as TextChannel;

                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('🔨 Member Banned')
                        .setThumbnail(targetUser.displayAvatarURL())
                        .addFields(
                            { name: 'User', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
                            { name: 'Moderator', value: `${message.author.tag}`, inline: true },
                            { name: 'Reason', value: reason }
                        )
                        .setColor(0xFF0000)
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            logger.info(`${targetUser.tag} was banned from ${message.guild.name} by ${message.author.tag}`);
        } catch (error) {
            logger.error('Error banning user:', error);
            message.reply('❌ Failed to ban user. Please check my permissions and try again.');
        }
    },
};

export default ban;
