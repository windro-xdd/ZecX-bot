import { db } from '../../../config/firebase';

export interface VerificationSettings {
    enabled: boolean;
    verifiedRoleId?: string;
    unverifiedRoleId?: string;
    verificationChannelId?: string;
    method: 'button' | 'captcha' | 'reaction';
    welcomeMessage: string;
}

const settingsCollection = () => db.collection('verificationSettings');

export async function getVerificationSettings(guildId: string): Promise<VerificationSettings | null> {
    const doc = await settingsCollection().doc(guildId).get();
    if (!doc.exists) return null;
    return doc.data() as VerificationSettings;
}

export async function saveVerificationSettings(guildId: string, settings: Partial<VerificationSettings>): Promise<void> {
    await settingsCollection().doc(guildId).set(settings, { merge: true });
}

export default {
    getVerificationSettings,
    saveVerificationSettings,
};
