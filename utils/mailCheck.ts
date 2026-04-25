import { ImapFlow } from 'imapflow';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { simpleParser } = require('mailparser') as { simpleParser: (source: Buffer) => Promise<{ text?: string; html?: string }> };

export async function checkEmailsFromAddress(
  email: string,
  password: string,
  targetAddress: string,
  searchText: string,
  sentTime: Date
): Promise<Date | null> {
  const client = new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: { user: email, pass: password },
    logger: false,
  });

  await client.connect();
  try {
    const lock = await client.getMailboxLock('INBOX');
    try {
      const maxWait = 10000;
      const interval = 500;
      let elapsed = 0;

      while (elapsed < maxWait) {
        const uids = await client.search({ from: targetAddress, seen: false }, { uid: true });
        if (uids && uids.length > 0) {
          const latestUid = (uids as number[])[(uids as number[]).length - 1];
          for await (const msg of client.fetch(String(latestUid), { source: true, envelope: true }, { uid: true })) {
            const receivedDate: Date = msg.envelope?.date ?? new Date();
            const rounded = new Date(receivedDate);
            rounded.setSeconds(0, 0);
            const roundedSent = new Date(sentTime);
            roundedSent.setSeconds(0, 0);

            if (rounded >= roundedSent) {
              const parsed = await simpleParser(msg.source as Buffer);
              const text = (parsed.text ?? '') + String(parsed.html ?? '');
              if (text.includes(searchText)) {
                return new Date(receivedDate);
              }
            }
          }
        }
        await new Promise(res => setTimeout(res, interval));
        elapsed += interval;
      }
      return null;
    } finally {
      lock.release();
    }
  } finally {
    await client.logout();
  }
}
