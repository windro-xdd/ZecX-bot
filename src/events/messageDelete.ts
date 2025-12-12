import { Message, PartialMessage } from 'discord.js';
import { BotEvent } from '../handlers/EventHandler';
import { saveDeletedMessage } from '../modules/utility/commands/snipe';
import logger from '../utils/logger';

const messageDelete: BotEvent = {
    name: 'messageDelete',
    async execute(message: Message | PartialMessage) {
        if (!message.guild || message.author?.bot) return;

        try {
            // Save for snipe command
            if (message.content) {
                saveDeletedMessage(message as Message);
            }
        } catch (error) {
            logger.error('Error in messageDelete event:', error);
        }
    },
};

export default messageDelete;
