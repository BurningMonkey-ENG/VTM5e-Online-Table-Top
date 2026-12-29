/** DATA-78: true now, and says what comes, so nobody takes it for a promise about every roll. */
export const ROLLS =
  "We never store rolls from the dice tray. Later, when character sheets exist, rolls from a sheet will be saved in a roll log.";

/** DATA-47, DATA-48: for both pages, because the times in the list are not to the hour. */
export const LONGER =
  "A job deletes what is over once a day, so things can stay up to one day longer. Backups can hold deleted data for at most 30 days more.";

/** DATA-74. A change of meaning gets a new number and day. */
export const POLICY = "Version 1, 29 December 2026";

/** DATA-71, DATA-76: the list behind the policy and the page on data retention, so they cannot differ. */
export const STORED = [
  {
    what: "Your message in the contact form, and your email if you give one",
    why: "To answer you, or to act on what you report",
    who: "The person who runs the site. A copy goes to their mailbox",
    howLong:
      "6 months, and the copy in the mailbox as well. A message about sexual content about minors stays as long as the authorities ask for",
    risk: "Others could read what you wrote, including things about other people, and your email could get spam",
    removal: "Write to us, if you gave an email. Without one, it stays until its time is over",
  },
  {
    what: "Your network address",
    why: "To slow down people who guess the password, roll without end or flood the contact form",
    who: "Nobody. Our database holds only a scrambled code of it. The logs of our host can hold the address itself, see below",
    howLong: "At most 24 hours",
    risk: "It can show roughly where you are",
    removal: "It goes by itself",
  },
  {
    what: "A cookie that says you entered the site password",
    why: "So that you do not have to enter it on every page",
    who: "Only your browser and our server. It holds the time when it ends and a signature, and nothing about who you are",
    howLong: "30 days",
    risk: "Someone who uses your browser can open the site",
    removal: "Delete the cookies of this site in your browser",
  },
] as const;
