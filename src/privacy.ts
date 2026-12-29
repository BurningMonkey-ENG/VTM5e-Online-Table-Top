/** DATA-78: true now, and says what comes, so nobody takes it for a promise about every roll. */
export const ROLLS =
  "Rolls that you make in the dice tray are never stored. Rolls from a character sheet will be different: once sheets exist, the roll log of your chronicle will store them.";

/** DATA-74. A change of meaning gets a new number and day. */
export const POLICY = "Version 1, 29 December 2026";

/** DATA-71, DATA-76: the list behind the policy and the page on data retention, so they cannot differ. */
export const STORED = [
  {
    what: "Your message in the contact form, and your email if you give one",
    why: "To answer you",
    who: "The person who runs the site. A copy goes to their mailbox",
    howLong:
      "6 months, and the copy in the mailbox as well. A message about sexual content about minors stays as long as the authorities ask for",
    risk: "It shows a problem that you had, and your email could get unwanted mails",
    removal: "Write to us. It does not go by itself before its time",
  },
  {
    what: "Your network address",
    why: "To slow down people who guess the password, roll without end or flood the contact form",
    who: "Nobody. We store it only in a form that cannot be read",
    howLong: "At most 24 hours",
    risk: "It can show roughly where you are",
    removal: "It goes by itself",
  },
  {
    what: "A cookie that says you entered the site password",
    why: "So that you do not have to enter it on every page",
    who: "Only your browser and our server. It holds no name and nothing that tells you from others",
    howLong: "30 days",
    risk: "Someone who uses your browser can open the site",
    removal: "Delete the cookies of this site in your browser",
  },
] as const;
