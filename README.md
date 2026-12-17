# The Bridge pattern: separate a notification from its delivery channel

The platform sends deadline reminders and certificate notices by email and by push. Today there is a class for every pair, and a new channel would mean a new class for every notification. Split them: channels that deliver any `Message`, and notifications that build a message and hand it to whatever `DeliveryChannel` they get. Students must receive the same texts as before.

## Files

- `src/channels.ts` — `createEmailChannel` and `createPushChannel`: write them
- `src/notifications.ts` — `createDeadlineReminder` and `createCertificateNotice`: write them; the old classes in the starter code show today's texts
- `src/delivery.ts` — recipient, message, channel and transport types, ready (do not change)
- `tests/unit/channels.test.ts`, `tests/unit/notifications.test.ts` — behavior checks (read them, do not change)

## Checks

Everything runs in StackBlitz: TypeScript and the tests rerun every time you save a file. When every check passes, the terminal shows `ASSIGNMENT STATUS: COMPLETED`.
