# Task-Reward-Hub-Admin

Firebase project: `reward-hub-bd`.

The admin site uses Firebase Authentication for sign-in. Admin authorization and all platform data reads/writes are handled by the authenticated Cloudflare Worker using Firebase Realtime Database (RTDB). The admin role is verified at `users/{uid}/profile/role` (or the supported legacy root profile layout).

## RTDB-backed admin features

- **Users:** paginated member profiles and read-only account details from RTDB.
- **Deposits:** review bKash payment details; approval credits the member balance once, rejection does not credit.
- **Bot Purchases:** verify the actual bKash payment; approval unlocks the bot, creates its mining record and credits the saved referrer 5% once. Direct payments do not also credit the buyer's main wallet.
- **Withdrawals:** list and settle requests through the RTDB Worker. The original debit is not repeated; rejection refunds once.
- **Daily Tasks:** create tasks until Bangladesh midnight, remove tasks while retaining submitted proofs, and review submissions. Approval credits the member balance once.
- **Redeem Codes:** generate and enable/disable server-generated codes through the RTDB Worker.
- **Community Feed:** read and remove published posts.
- **App Settings:** save deposit payment details and transaction maintenance settings in RTDB.

## Deployment and security

- Admin API: `https://task-reward-hub-telegram-auth.kdcamir5.workers.dev/admin/data`
- Withdrawal API: `https://task-reward-hub-telegram-auth.kdcamir5.workers.dev/admin/withdrawals`
- Worker source and deployment workflow are maintained in `kdcamir5-crypto/TASK-REWARD-HUB`.
- The Worker verifies Firebase ID tokens, checks the admin role in RTDB, and performs sensitive writes server-side with idempotency ledgers.
- The Admin Panel does not load the Firestore SDK and does not need Firestore security rules for these workflows. Firebase Authentication remains in use.
- Do not remove the RTDB Worker service-account secret or Cloudflare deployment secrets.

Cloudflare Pages should deploy the `main` branch of this repository after the migration branch has passed its tests and is merged.
