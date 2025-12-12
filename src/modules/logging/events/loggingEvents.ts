import { Client, EmbedBuilder, TextChannel, AuditLogEvent } from 'discord.js';
import { db } from '../../../config/firebase';
import logger from '../../../utils/logger';

interface LoggingSettings {
    enabled: boolean;
    channelId: string;
    events: {
        messageDelete: boolean;
        messageEdit: boolean;
        memberJoin: boolean;
        memberLeave: boolean;
        memberBan: boolean;
        roleChange: boolean;
    };
}

async function getLoggingSettings(guildId: string): Promise<LoggingSettings | null> {
    const doc = await db.collection('loggingSettings').doc(guildId).get();
    if (!doc.exists) return null;
    return doc.data() as LoggingSettings;
}

export function setupLoggingEvents(client: Client): void {
    // Message Delete
    client.on('messageDelete', async (message) => {
        if (!message.guild || message.author?.bot) return;

        const settings = await getLoggingSettings(message.guild.id);
        if (!settings?.enabled || !settings.events?.messageDelete) return;

        const channel = message.guild.channels.cache.get(settings.channelId) as TextChannel;
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setColor(0xED4245)
            .setTitle('🗑️ Message Deleted')
            .addFields(
                { name: 'Author', value: message.author?.tag || 'Unknown', inline: true },
                { name: 'Channel', value: `<#${message.channel.id}>`, inline: true },
                { name: 'Content', value: message.content?.slice(0, 1000) || 'No content' }
            )
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => { });
    });

    // Message Edit
    client.on('messageUpdate', async (oldMessage, newMessage) => {
        if (!newMessage.guild || newMessage.author?.bot) return;
        if (oldMessage.content === newMessage.content) return;

        const settings = await getLoggingSettings(newMessage.guild.id);
        if (!settings?.enabled || !settings.events?.messageEdit) return;

        const channel = newMessage.guild.channels.cache.get(settings.channelId) as TextChannel;
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setColor(0xFEE75C)
            .setTitle('✏️ Message Edited')
            .addFields(
                { name: 'Author', value: newMessage.author?.tag || 'Unknown', inline: true },
                { name: 'Channel', value: `<#${newMessage.channel.id}>`, inline: true },
                { name: 'Before', value: oldMessage.content?.slice(0, 500) || 'Unknown' },
                { name: 'After', value: newMessage.content?.slice(0, 500) || 'Unknown' }
            )
            .setURL(newMessage.url)
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => { });
    });

    // Member Join
    client.on('guildMemberAdd', async (member) => {
        const settings = await getLoggingSettings(member.guild.id);
        if (!settings?.enabled || !settings.events?.memberJoin) return;

        const channel = member.guild.channels.cache.get(settings.channelId) as TextChannel;
        if (!channel) return;

        const accountAge = Math.floor((Date.now() - member.user.createdTimestamp) / (1000 * 60 * 60 * 24));
        const isNew = accountAge < 7;

        const embed = new EmbedBuilder()
            .setColor(isNew ? 0xFEE75C : 0x57F287)
            .setTitle('📥 Member Joined')
            .setThumbnail(member.user.displayAvatarURL())
            .addFields(
                { name: 'User', value: `${member.user.tag} (<@${member.id}>)`, inline: true },
                { name: 'Account Age', value: `${accountAge} days ${isNew ? '⚠️ NEW' : ''}`, inline: true },
                { name: 'Member Count', value: member.guild.memberCount.toString(), inline: true }
            )
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => { });
    });

    // Member Leave
    client.on('guildMemberRemove', async (member) => {
        const settings = await getLoggingSettings(member.guild.id);
        if (!settings?.enabled || !settings.events?.memberLeave) return;

        const channel = member.guild.channels.cache.get(settings.channelId) as TextChannel;
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setColor(0xED4245)
            .setTitle('📤 Member Left')
            .setThumbnail(member.user.displayAvatarURL())
            .addFields(
                { name: 'User', value: `${member.user.tag}`, inline: true },
                { name: 'Joined', value: member.joinedAt?.toLocaleDateString() || 'Unknown', inline: true },
                { name: 'Roles', value: member.roles.cache.filter(r => r.name !== '@everyone').map(r => r.name).join(', ') || 'None' }
            )
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => { });
    });

    // Member Ban
    client.on('guildBanAdd', async (ban) => {
        const settings = await getLoggingSettings(ban.guild.id);
        if (!settings?.enabled || !settings.events?.memberBan) return;

        const channel = ban.guild.channels.cache.get(settings.channelId) as TextChannel;
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setColor(0xED4245)
            .setTitle('🔨 Member Banned')
            .setThumbnail(ban.user.displayAvatarURL())
            .addFields(
                { name: 'User', value: ban.user.tag, inline: true },
                { name: 'Reason', value: ban.reason || 'No reason provided' }
            )
            .setFooter({ text: `ID: ${ban.user.id}` })
            .setTimestamp();

        await channel.send({ embeds: [embed] }).catch(() => { });
    });

    logger.info('Advanced logging events initialized');
}

export default setupLoggingEvents;
