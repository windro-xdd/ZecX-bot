import { Client, ClientEvents } from 'discord.js';
import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';

export interface BotEvent {
    name: keyof ClientEvents;
    once?: boolean;
    execute: (...args: any[]) => Promise<void> | void;
}

export class EventHandler {
    constructor(private client: Client) { }

    async loadEvents() {
        const eventsPath = path.join(__dirname, '..', 'events');

        if (!fs.existsSync(eventsPath)) {
            logger.warn('Events directory not found');
            return;
        }

        const eventFiles = fs.readdirSync(eventsPath).filter(file =>
            file.endsWith('.ts') || file.endsWith('.js')
        );

        for (const file of eventFiles) {
            try {
                const filePath = path.join(eventsPath, file);
                const event = require(filePath).default as BotEvent;

                if (!event.name || !event.execute) {
                    logger.warn(`Event at ${filePath} is missing required properties`);
                    continue;
                }

                if (event.once) {
                    this.client.once(event.name, (...args) => event.execute(...args));
                } else {
                    this.client.on(event.name, (...args) => event.execute(...args));
                }

                logger.info(`Loaded event: ${event.name}${event.once ? ' (once)' : ''}`);
            } catch (error) {
                logger.error(`Error loading event ${file}:`, error);
            }
        }

        logger.info('Events loaded successfully');
    }

    // Register an event programmatically
    registerEvent(event: BotEvent) {
        if (event.once) {
            this.client.once(event.name, (...args) => event.execute(...args));
        } else {
            this.client.on(event.name, (...args) => event.execute(...args));
        }

        logger.info(`Registered event: ${event.name}`);
    }

    // Remove an event listener
    removeEvent(eventName: keyof ClientEvents, listener: (...args: any[]) => void) {
        this.client.off(eventName, listener);
        logger.info(`Removed event listener: ${eventName}`);
    }
}

export default EventHandler;
