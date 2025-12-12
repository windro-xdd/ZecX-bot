import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

// GET /api/guilds/[id]/channels - Fetch all text channels from a Discord server
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { id: guildId } = await params;

        // Use the bot token to fetch channels (more reliable than user token)
        const botToken = process.env.DISCORD_BOT_TOKEN;

        if (!botToken) {
            return NextResponse.json({ error: 'Bot token not configured' }, { status: 500 });
        }

        // Fetch channels from Discord API using bot token
        const response = await fetch(`https://discord.com/api/v10/guilds/${guildId}/channels`, {
            headers: {
                Authorization: `Bot ${botToken}`,
            },
        });

        if (!response.ok) {
            console.error('Discord API error:', response.status, await response.text());
            return NextResponse.json({ error: 'Failed to fetch channels' }, { status: response.status });
        }

        const channels = await response.json();

        // Filter and sort text channels (type 0 = text channel)
        const textChannels = channels
            .filter((channel: any) => channel.type === 0) // Text channels only
            .map((channel: any) => ({
                id: channel.id,
                name: channel.name,
                position: channel.position,
                parentId: channel.parent_id,
            }))
            .sort((a: any, b: any) => a.position - b.position);

        // Get categories for grouping (type 4 = category)
        const categories = channels
            .filter((channel: any) => channel.type === 4)
            .map((cat: any) => ({
                id: cat.id,
                name: cat.name,
                position: cat.position,
            }))
            .sort((a: any, b: any) => a.position - b.position);

        return NextResponse.json({
            channels: textChannels,
            categories
        });
    } catch (error) {
        console.error('Error fetching channels:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
