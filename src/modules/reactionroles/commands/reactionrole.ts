import { Message, PermissionsBitField, EmbedBuilder, TextChannel } from 'discord.js';
import { Command } from '../../../handlers/CommandHandler';
import ReactionRoleModel from '../../../models/ReactionRole';

const reactionrole: Command = {
    name: 'reactionrole',
    description: 'Create a reaction role message',
    usage: 'reactionrole <channel> <role> <emoji> [message]',
    aliases: ['rr', 'rrsetup'],
    category: 'reactionroles',
    permissions: [PermissionsBitField.Flags.ManageRoles] as any,
    async execute(message: Message, args: string[]) {
        if (args.length < 3) {
            return message.reply('Usage: `!reactionrole <#channel> <@role> <emoji> [message]`');
        }

        const channel = message.mentions.channels.first();
        const role = message.mentions.roles.first();
        const emoji = args[2];
        const content = args.slice(3).join(' ') || 'React to get the role!';

        if (!channel || !role || !channel.isTextBased()) {
            return message.reply('Invalid channel or role!');
        }

        try {
            // Send the message
            const embed = new EmbedBuilder()
                .setTitle('Reaction Role')
                .setDescription(content)
                .setColor(role.color)
                .addFields({ name: 'Role', value: `${emoji} : ${role.name}` });

            const sentMessage = await (channel as TextChannel).send({ embeds: [embed] });
            await sentMessage.react(emoji);

            // Save to DB
            await ReactionRoleModel.create({
                guildId: message.guild!.id,
                messageId: sentMessage.id,
                channelId: channel.id,
                mappings: {
                    [emoji]: role.id
                }
            });

            message.reply(`✅ Reaction role created in ${channel}!`);
        } catch (error) {
            console.error(error);
            message.reply('Failed to create reaction role. Make sure I have permission to manage roles and add reactions!');
        }
    },
};

export default reactionrole;
