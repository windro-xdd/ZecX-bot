import { MessageReaction, User } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { ReactionRoleManager } from '../modules/reactionroles/ReactionRoleManager';

const messageReactionRemove: BotEvent = {
    name: 'messageReactionRemove',
    async execute(reaction: MessageReaction, user: User) {
        await ReactionRoleManager.handleReactionRemove(reaction, user);
    },
};

export default messageReactionRemove;
