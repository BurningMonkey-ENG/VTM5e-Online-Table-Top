export type Mail = { subject: string; text: string };

/** Sends a mail to the person who runs the site. Throws if it was not taken. */
export type SendMail = (mail: Mail) => Promise<void>;
