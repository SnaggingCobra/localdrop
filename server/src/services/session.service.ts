import { randomBytes, randomUUID } from 'node:crypto';
export interface SharingSession {
    id: string;
    code: string;
    createdAt: string;

}

let activeSession: SharingSession | null = null;
export const createSession = (): SharingSession => {
    // Return the existing session if one is already active
    if (activeSession) {
        return activeSession;

    }

    const session: SharingSession = {
        id: randomUUID(),
        code: randomBytes(3).toString('hex').toUpperCase(),
        createdAt: new Date().toISOString(),

    };

    activeSession = session;
    return session;

};

export const getSession = (): SharingSession | null => {
    return activeSession;
};

export const endSession = (): boolean => {
    if(!activeSession) {
        return false;

    }
    activeSession = null;
    return true;

};

export const getSessionByCode = (code: string): SharingSession | null => {
    if(!activeSession) return null;
    const normalizedCode = code.trim().toUpperCase();
    return activeSession.code === normalizedCode ? activeSession : null;

};



