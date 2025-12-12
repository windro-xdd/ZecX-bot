import { MessageReaction, User, GuildMember } from 'discord.js';
import GuildModel from '../../models/Guild';
import logger from '../../utils/logger';

export class ReactionRoleManager {
    static async handleReactionAdd(reaction: MessageReaction, user: User) {
        if (user.bot) return;
        if (reaction.partial) await reaction.fetch();

        try {
            const guildConfig = await GuildModel.findOne({ guildId: reaction.message.guild!.id });
            if (!guildConfig?.modules.reactionRoles) return;

            // In a real implementation, we would check a database of active reaction role messages
            // For this replica, we'll assume a simple structure or check message ID against a stored list
            // Since we haven't created a specific ReactionRole model yet, I'll implement the logic structure

            // TODO: Fetch reaction role config for this message ID
            // const rrConfig = await ReactionRoleModel.findOne({ messageId: reaction.message.id });
            // if (!rrConfig) return;

            // const roleId = rrConfig.mappings.get(reaction.emoji.name || reaction.emoji.id);
            // if (roleId) {
            //   const member = await reaction.message.guild!.members.fetch(user.id);
            //   await member.roles.add(roleId);
            // }

        } catch (error) {
            logger.error('Error handling reaction add:', error);
        }
    }

    static async handleReactionRemove(reaction: MessageReaction, user: User) {
        if (user.bot) return;
        if (reaction.partial) await reaction.fetch();

        try {
            const guildConfig = await GuildModel.findOne({ guildId: reaction.message.guild!.id });
            if (!guildConfig?.modules.reactionRoles) return;

            // Logic similar to handleReactionAdd but removing the role

        } catch (error) {
            logger.error('Error handling reaction remove:', error);
        }
    }
}
