import { Message, PermissionsBitField, EmbedBuilder, TextChannel } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import Guild from '../../../models/Guild';
import logger from '../../../utils/logger';

const kick: Command = {
    name: 'kick',
    description: 'Kick a user from the server',
    usage: 'kick <@user> [reason]',
    category: 'moderation',
    permissions: [PermissionsBitField.Flags.KickMembers],
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        const targetMember = message.mentions.members?.first();

        if (!targetMember) {
            return message.reply('❌ Please mention a user to kick.');
        }

        const reason = args.slice(1).join(' ') || 'No reason provided';

        // Permission checks
        if (!message.guild.members.me?.permissions.has(PermissionsBitField.Flags.KickMembers)) {
            return message.reply('❌ I don\'t have permission to kick members.');
        }

        if (targetMember.id === message.author.id) {
            return message.reply('❌ You cannot kick yourself!');
        }

        if (targetMember.id === message.client.user?.id) {
            return message.reply('❌ I cannot kick myself!');
        }

        if (targetMember.roles.highest.position >= message.member!.roles.highest.position) {
            return message.reply('❌ You cannot kick someone with equal or higher role than you!');
        }

        if (targetMember.roles.highest.position >= message.guild.members.me!.roles.highest.position) {
            return message.reply('❌ I cannot kick someone with equal or higher role than me!');
        }

        if (!targetMember.kickable) {
            return message.reply('❌ I cannot kick this user!');
        }

        try {
            // Try to DM the user
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('👢 You have been kicked')
                    .setDescription(`You have been kicked from **${message.guild.name}**`)
                    .addFields(
                        { name: 'Reason', value: reason },
                        { name: 'Moderator', value: message.author.tag }
                    )
                    .setColor(0xFFA500)
                    .setTimestamp();

                await targetMember.send({ embeds: [dmEmbed] });
            } catch {
                // User has DMs disabled
            }

            // Kick the user
            await targetMember.kick(reason);

            // Confirmation
            const embed = new EmbedBuilder()
                .setTitle('✅ User Kicked')
                .setDescription(`**${targetMember.user.tag}** has been kicked`)
                .addFields(
                    { name: 'User ID', value: targetMember.id, inline: true },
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
                        .setTitle('👢 Member Kicked')
                        .setThumbnail(targetMember.user.displayAvatarURL())
                        .addFields(
                            { name: 'User', value: `${targetMember.user.tag} (${targetMember.id})`, inline: true },
                            { name: 'Moderator', value: `${message.author.tag}`, inline: true },
                            { name: 'Reason', value: reason }
                        )
                        .setColor(0xFFA500)
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            logger.info(`${targetMember.user.tag} was kicked from ${message.guild.name} by ${message.author.tag}`);
        } catch (error) {
            logger.error('Error kicking user:', error);
            message.reply('❌ Failed to kick user. Please check my permissions and try again.');
        }
    },
};

export default kick;
