import { randomBytes, randomUUID } from 'node:crypto';
export interface SharingSession {
    id: string;
    code: string;
    createdAt: string;

}

interface SharingSession {
    session: SharingSession;
    senderToken: string;
    recieverToken: Set<string>;
}

const sessions = new Map<string, SessionRecord>();

const createToken = (): string => {
    return randomBytes(32).toString('hex');
};

export const createSession = () => {
    const session: SharingSession = {
        id: randomUUID(),
        code: randomBytes(3).toString('hex').toUpperCase(),
        createdAt: new Date().toISOString(),
    };

    const token = createToken();

    sessions.set(session.id, {
        session,
        senderToken: token,
        receiverTokens: new Set(),
    });

    return { session, token };
    };

    export const joinSessionByCode = (code: string) => {
        const normalizedCode = code.trim().toUpperCase();

        const record = Array.from(sessions.values()).find(
            (item) => item.session.code === normalizedCode );

        if (!record) return null;

        const token = createToken();
  record.receiverTokens.add(token);

  return {
    session: record.session,
    token,
  };
};

export const getSessionAccess = (token: string) => {
  for (const record of sessions.values()) {
    if (record.senderToken === token) {
      return {
        session: record.session,
        role: 'sender' as const,
      };
    }

    if (record.receiverTokens.has(token)) {
      return {
        session: record.session,
        role: 'receiver' as const,
      };
    }
  }

  return null;
};

export const endSession = (token: string) => {
  for (const [id, record] of sessions.entries()) {
    if (record.senderToken === token) {
      sessions.delete(id);
      return record.session;
    }
  }

  return null;
};

