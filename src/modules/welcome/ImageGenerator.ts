import { GuildMember } from 'discord.js';

export class ImageGenerator {
    static async generateWelcomeCard(member: GuildMember): Promise<Buffer> {
        // Canvas disabled due to build issues on Windows
        // Returning empty buffer for now
        return Buffer.from('');
    }
}
