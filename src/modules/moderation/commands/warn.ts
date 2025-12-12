import { Message, PermissionsBitField, EmbedBuilder, TextChannel } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import Warning from '../../../models/Warning';
import GuildMember from '../../../models/GuildMember';
import Guild from '../../../models/Guild';
import logger from '../../../utils/logger';

const warn: Command = {
    name: 'warn',
    description: 'Warn a user',
    usage: 'warn <@user> <reason>',
    category: 'moderation',
    permissions: [PermissionsBitField.Flags.ModerateMembers],
    async execute(message: Message, args: string[]) {
        if (!message.guild) return;

        const targetMember = message.mentions.members?.first();

        if (!targetMember) {
            return message.reply('❌ Please mention a user to warn.');
        }

        const reason = args.slice(1).join(' ');

        if (!reason) {
            return message.reply('❌ Please provide a reason for the warning.');
        }

        if (targetMember.id === message.author.id) {
            return message.reply('❌ You cannot warn yourself!');
        }

        if (targetMember.id === message.client.user?.id) {
            return message.reply('❌ I cannot warn myself!');
        }

        try {
            // Create warning in database
            const warning = await Warning.create({
                userId: targetMember.id,
                guildId: message.guild.id,
                moderatorId: message.author.id,
                reason,
            });

            // Update member warnings count
            let memberData = await GuildMember.findOne({
                userId: targetMember.id,
                guildId: message.guild.id,
            });

            if (!memberData) {
                memberData = await GuildMember.create({
                    userId: targetMember.id,
                    guildId: message.guild.id,
                    warnings: 1,
                });
            } else {
                memberData.warnings += 1;
                await GuildMember.save(memberData);
            }

            // Try to DM the user
            try {
                const dmEmbed = new EmbedBuilder()
                    .setTitle('⚠️ You have been warned')
                    .setDescription(`You have received a warning in **${message.guild.name}**`)
                    .addFields(
                        { name: 'Reason', value: reason },
                        { name: 'Moderator', value: message.author.tag },
                        { name: 'Total Warnings', value: memberData.warnings.toString() }
                    )
                    .setColor(0xFFFF00)
                    .setTimestamp();

                await targetMember.send({ embeds: [dmEmbed] });
            } catch {
                // User has DMs disabled
            }

            // Confirmation message
            const embed = new EmbedBuilder()
                .setTitle('✅ User Warned')
                .setDescription(`**${targetMember.user.tag}** has been warned`)
                .addFields(
                    { name: 'User ID', value: targetMember.id, inline: true },
                    { name: 'Moderator', value: message.author.tag, inline: true },
                    { name: 'Total Warnings', value: memberData.warnings.toString(), inline: true },
                    { name: 'Reason', value: reason }
                )
                .setColor(0xFFFF00)
                .setTimestamp();

            await message.reply({ embeds: [embed] });

            // Check if user should be auto-banned
            const guildConfig = await Guild.findOne({ guildId: message.guild.id });
            const maxWarnings = guildConfig?.settings.moderation.maxWarnings || 3;

            if (memberData.warnings >= maxWarnings && targetMember.bannable) {
                await targetMember.ban({ reason: `Reached ${maxWarnings} warnings` });

                await (message.channel as TextChannel).send(
                    `🔨 **${targetMember.user.tag}** has been automatically banned for reaching ${maxWarnings} warnings.`
                );

                logger.info(`${targetMember.user.tag} was auto-banned for ${maxWarnings} warnings in ${message.guild.name}`);
            }

            // Log to mod channel
            if (guildConfig?.settings.moderation.logChannelId) {
                const logChannel = message.guild.channels.cache.get(
                    guildConfig.settings.moderation.logChannelId
                ) as TextChannel;

                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle('⚠️ Member Warned')
                        .setThumbnail(targetMember.user.displayAvatarURL())
                        .addFields(
                            { name: 'User', value: `${targetMember.user.tag} (${targetMember.id})`, inline: true },
                            { name: 'Moderator', value: `${message.author.tag}`, inline: true },
                            { name: 'Total Warnings', value: memberData.warnings.toString(), inline: true },
                            { name: 'Reason', value: reason }
                        )
                        .setColor(0xFFFF00)
                        .setTimestamp();

                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            logger.info(`${targetMember.user.tag} was warned in ${message.guild.name} by ${message.author.tag}`);
        } catch (error) {
            logger.error('Error warning user:', error);
            message.reply('❌ Failed to warn user. Please try again.');
        }
    },
};

export default warn;
