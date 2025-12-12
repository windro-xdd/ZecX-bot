import { db } from '../../../config/firebase';
import { Timestamp } from 'firebase-admin/firestore';

export interface Ticket {
    ticketId: string;
    guildId: string;
    channelId: string;
    creatorId: string;
    creatorTag: string;
    category: 'support' | 'security' | 'bug' | 'other';
    subject: string;
    status: 'open' | 'closed';
    claimedBy?: string;
    messages: TicketMessage[];
    createdAt: Date;
    closedAt?: Date;
    closedBy?: string;
    transcript?: string;
}

export interface TicketMessage {
    authorId: string;
    authorTag: string;
    content: string;
    timestamp: Date;
}

export interface TicketSettings {
    enabled: boolean;
    categoryId?: string;
    supportRoleId?: string;
    logChannelId?: string;
    maxOpenTickets: number;
    welcomeMessage: string;
}

const ticketsCollection = () => db.collection('tickets');
const ticketSettingsCollection = () => db.collection('ticketSettings');

// Ticket CRUD operations
export async function createTicket(ticket: Omit<Ticket, 'ticketId'>): Promise<string> {
    const docRef = await ticketsCollection().add({
        ...ticket,
        createdAt: Timestamp.fromDate(ticket.createdAt),
    });
    return docRef.id;
}

export async function getTicket(ticketId: string): Promise<Ticket | null> {
    const doc = await ticketsCollection().doc(ticketId).get();
    if (!doc.exists) return null;
    return { ticketId: doc.id, ...doc.data() } as Ticket;
}

export async function getTicketByChannel(channelId: string): Promise<Ticket | null> {
    const snapshot = await ticketsCollection()
        .where('channelId', '==', channelId)
        .where('status', '==', 'open')
        .limit(1)
        .get();

    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { ticketId: doc.id, ...doc.data() } as Ticket;
}

export async function getUserOpenTickets(guildId: string, userId: string): Promise<Ticket[]> {
    const snapshot = await ticketsCollection()
        .where('guildId', '==', guildId)
        .where('creatorId', '==', userId)
        .where('status', '==', 'open')
        .get();

    return snapshot.docs.map(doc => ({ ticketId: doc.id, ...doc.data() } as Ticket));
}

export async function closeTicket(ticketId: string, closedBy: string, transcript?: string): Promise<void> {
    await ticketsCollection().doc(ticketId).update({
        status: 'closed',
        closedAt: Timestamp.now(),
        closedBy,
        transcript,
    });
}

export async function addTicketMessage(ticketId: string, message: TicketMessage): Promise<void> {
    const ticket = await getTicket(ticketId);
    if (!ticket) return;

    const messages = [...(ticket.messages || []), {
        ...message,
        timestamp: Timestamp.fromDate(message.timestamp),
    }];

    await ticketsCollection().doc(ticketId).update({ messages });
}

// Settings CRUD
export async function getTicketSettings(guildId: string): Promise<TicketSettings | null> {
    const doc = await ticketSettingsCollection().doc(guildId).get();
    if (!doc.exists) return null;
    return doc.data() as TicketSettings;
}

export async function saveTicketSettings(guildId: string, settings: Partial<TicketSettings>): Promise<void> {
    await ticketSettingsCollection().doc(guildId).set(settings, { merge: true });
}

export default {
    createTicket,
    getTicket,
    getTicketByChannel,
    getUserOpenTickets,
    closeTicket,
    addTicketMessage,
    getTicketSettings,
    saveTicketSettings,
};
