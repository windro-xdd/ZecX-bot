import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import admin from '@/lib/firebase-admin';
import { db } from '@/lib/firebase-admin';

// GET /api/guilds/[id] - Get guild settings
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!db) {
            return NextResponse.json({ error: 'Database not initialized' }, { status: 500 });
        }

        const { id: guildId } = await params;

        // Get guild document from Firestore
        const guildDoc = await db.collection('guilds').doc(guildId).get();

        if (!guildDoc.exists) {
            // Return default settings if guild doesn't exist
            return NextResponse.json({
                guildId,
                settings: {
                    prefix: '!',
                    moderation: {
                        enabled: true,
                        autoMod: {
                            enabled: false,
                            antiSpam: false,
                            antiLinks: false,
                            profanityFilter: false,
                            antiInvite: false,
                            antiCaps: false,
                        },
                        logChannel: null,
                    },
                    leveling: {
                        enabled: true,
                        xpRate: 1,
                        announceChannel: null,
                        roleRewards: [],
                    },
                    welcome: {
                        enabled: false,
                        channel: null,
                        message: 'Welcome to the server, {user}! 🎉',
                        autoRole: null,
                        embed: {
                            enabled: true,
                            title: '🎉 Welcome!',
                            description: 'Welcome to **{server}**, {user}!\n\nYou are member **#{memberCount}**!',
                            color: '#5865F2',
                            showThumbnail: true,
                            showTimestamp: true,
                            footerText: '',
                            imageUrl: '',
                        },
                    },
                    economy: {
                        enabled: true,
                        currencyName: 'Credits',
                        currencySymbol: '💰',
                        dailyReward: 100,
                    },
                    music: {
                        enabled: true,
                    },
                    games: {
                        enabled: true,
                    },
                    tickets: {
                        enabled: false,
                    },
                },
            });
        }

        const data = guildDoc.data();

        // Transform bot format to dashboard format
        const dashboardSettings = {
            guildId,
            stats: data?.stats || {
                memberCount: 0,
                messageCount: 0,
                activeVoice: 0,
                channelCount: 0,
                roleCount: 0
            },
            settings: {
                prefix: data?.prefix || '!',
                moderation: {
                    enabled: data?.settings?.moderation?.enabled ?? true,
                    autoMod: {
                        enabled: data?.settings?.moderation?.autoMig?.spam ?? false,
                        antiSpam: data?.settings?.moderation?.autoMod?.spam ?? false,
                        antiLinks: data?.settings?.moderation?.autoMod?.links ?? false,
                        profanityFilter: data?.settings?.moderation?.autoMod?.profanity ?? false,
                        antiInvite: data?.settings?.moderation?.autoMod?.invites ?? false,
                        antiCaps: data?.settings?.moderation?.autoMod?.caps ?? false,
                    },
                    logChannel: data?.settings?.moderation?.logChannelId || null,
                },
                leveling: {
                    enabled: data?.settings?.leveling?.enabled ?? true,
                    xpRate: data?.settings?.leveling?.xpRate ?? 1,
                    announceChannel: data?.settings?.leveling?.announceChannel || null,
                    roleRewards: data?.settings?.leveling?.roleRewards || [],
                },
                welcome: {
                    enabled: data?.settings?.welcome?.enabled ?? false,
                    channel: data?.settings?.welcome?.channelId || null,
                    message: data?.settings?.welcome?.message || 'Welcome to the server, {user}! 🎉',
                    autoRole: data?.settings?.welcome?.autoRole || null,
                    embed: {
                        enabled: data?.settings?.welcome?.embedEnabled ?? true,
                        title: data?.settings?.welcome?.embedData?.title || '🎉 Welcome!',
                        description: data?.settings?.welcome?.embedData?.description || 'Welcome to **{server}**, {user}!',
                        color: data?.settings?.welcome?.embedData?.color || '#5865F2',
                        showThumbnail: data?.settings?.welcome?.embedData?.thumbnail ?? true,
                        showTimestamp: data?.settings?.welcome?.embedData?.showTimestamp ?? true,
                        footerText: data?.settings?.welcome?.embedData?.footer || '',
                        imageUrl: data?.settings?.welcome?.embedData?.image || '',
                    },
                },
                economy: {
                    enabled: data?.settings?.economy?.enabled ?? false,
                    currencyName: data?.settings?.economy?.currencyName || 'Credits',
                    currencySymbol: data?.settings?.economy?.currencySymbol || '💰',
                    dailyReward: data?.settings?.economy?.dailyAmount || 100,
                },
                music: {
                    enabled: data?.settings?.music?.enabled ?? true,
                },
                games: {
                    enabled: data?.modules?.economy ?? true, // games use economy module
                },
                tickets: {
                    enabled: false,
                },
            },
        };

        return NextResponse.json(dashboardSettings);
    } catch (error) {
        console.error('Error fetching guild:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

// PUT /api/guilds/[id] - Update guild settings
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession();
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!db) {
            return NextResponse.json({ error: 'Database not initialized' }, { status: 500 });
        }

        const { id: guildId } = await params;
        const updates = await request.json();
        const dashboardSettings = updates.settings;

        console.log(`[API] Updating guild ${guildId} with settings:`, JSON.stringify(dashboardSettings, null, 2));

        // Get existing guild data to merge with
        const guildRef = db.collection('guilds').doc(guildId);
        const guildDoc = await guildRef.get();
        const existingData = guildDoc.exists ? guildDoc.data() : {};

        // Transform dashboard format to bot format
        const botData = {
            guildId,
            prefix: dashboardSettings?.prefix || '!',

            // Module flags for bot to check
            modules: {
                moderation: dashboardSettings?.moderation?.enabled ?? true,
                leveling: dashboardSettings?.leveling?.enabled ?? true,
                customCommands: true,
                welcome: dashboardSettings?.welcome?.enabled ?? false,
                reactionRoles: false,
                music: dashboardSettings?.music?.enabled ?? true,
                economy: dashboardSettings?.economy?.enabled ?? false,
                socialAlerts: false,
                giveaways: false,
                birthdays: false,
                automation: false,
                tempChannels: false,
                scheduledMessages: false,
            },

            // Detailed settings for each module
            settings: {
                moderation: {
                    enabled: dashboardSettings?.moderation?.enabled ?? true,
                    logChannelId: dashboardSettings?.moderation?.logChannel || undefined,
                    autoMod: {
                        spam: dashboardSettings?.moderation?.autoMod?.antiSpam ?? false,
                        links: dashboardSettings?.moderation?.autoMod?.antiLinks ?? false,
                        invites: dashboardSettings?.moderation?.autoMod?.antiInvite ?? false,
                        profanity: dashboardSettings?.moderation?.autoMod?.profanityFilter ?? false,
                        caps: dashboardSettings?.moderation?.autoMod?.antiCaps ?? false,
                        mentions: false,
                    },
                    bannedWords: [],
                    maxWarnings: 3,
                },
                leveling: {
                    enabled: dashboardSettings?.leveling?.enabled ?? true,
                    announceChannel: dashboardSettings?.leveling?.announceChannel || undefined,
                    announceDM: false,
                    xpRate: dashboardSettings?.leveling?.xpRate ?? 1,
                    xpCooldown: 60,
                    ignoredChannels: [],
                    ignoredRoles: [],
                    roleRewards: dashboardSettings?.leveling?.roleRewards || [],
                },
                welcome: {
                    enabled: dashboardSettings?.welcome?.enabled ?? false,
                    // Use ?? null to ensure we explicitly set null if the value is null (clearing the channel)
                    // Firestore ignores 'undefined' in merge, so we must send null to clear it
                    channelId: dashboardSettings?.welcome?.channel ?? null,
                    message: dashboardSettings?.welcome?.embed?.description || dashboardSettings?.welcome?.message || 'Welcome to the server, {user}! 🎉',
                    embedEnabled: dashboardSettings?.welcome?.embed?.enabled ?? true,
                    embedData: {
                        title: dashboardSettings?.welcome?.embed?.title ?? '🎉 Welcome!',
                        description: dashboardSettings?.welcome?.embed?.description ?? 'Welcome to the server, {user}!',
                        color: dashboardSettings?.welcome?.embed?.color ?? '#5865F2',
                        thumbnail: dashboardSettings?.welcome?.embed?.showThumbnail ?? true,
                        showTimestamp: dashboardSettings?.welcome?.embed?.showTimestamp ?? true,
                        footer: dashboardSettings?.welcome?.embed?.footerText ?? '',
                        image: dashboardSettings?.welcome?.embed?.imageUrl ?? '',
                    },
                    dmEnabled: false,
                    autoRole: dashboardSettings?.welcome?.autoRole ?? null,
                    imageEnabled: false,
                },
                goodbye: {
                    enabled: false,
                },
                music: {
                    enabled: dashboardSettings?.music?.enabled ?? true,
                    maxQueueSize: 1000,
                },
                economy: {
                    enabled: dashboardSettings?.economy?.enabled ?? false,
                    currencyName: dashboardSettings?.economy?.currencyName || 'Credits',
                    currencySymbol: dashboardSettings?.economy?.currencySymbol || '💰',
                    dailyAmount: dashboardSettings?.economy?.dailyReward || 100,
                    dailyCooldown: 86400,
                },
            },

            premium: {
                enabled: true,
            },

            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        };

        // Update or create guild document with bot-compatible format
        await db.collection('guilds').doc(guildId).set(botData, { merge: true });

        console.log(`[API] Successfully updated guild ${guildId}`);
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error updating guild:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
