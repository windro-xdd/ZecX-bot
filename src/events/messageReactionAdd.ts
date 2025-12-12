import { MessageReaction, User } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { ReactionRoleManager } from '../modules/reactionroles/ReactionRoleManager';

const messageReactionAdd: BotEvent = {
    name: 'messageReactionAdd',
    async execute(reaction: MessageReaction, user: User) {
        await ReactionRoleManager.handleReactionAdd(reaction, user);
    },
};

export default messageReactionAdd;
