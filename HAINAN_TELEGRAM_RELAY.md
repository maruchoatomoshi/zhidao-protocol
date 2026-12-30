# Hainan Telegram relay (staged, not deployed)

This optional bridge is not a mirror of MAX. It is an expiring, opt-in outbox for exactly two or three approved ZHIDAO participants. It uses the existing MAX polling loop, a sidecar SQLite database, and a Worker polling the app. The VPS does not contact Telegram or Cloudflare. No schema migration, season activation, or core notices modification.

## Scope and setup prerequisites

1. Confirm the intended two or three accounts, exactly four participating staff, correct draft/active season and the correct Hainan MAX chat with the organizer. Confirm all participating children (and appropriate guardians) opt in, and inform the four counselors what gets relayed. Do not add other recipients or allow the Worker to read raw chats. Verify each Telegram chat identity independently with the intended child during pairing.
2. Read account IDs and season ID privately from the authenticated Architect panel; verify mappings individually, never export the roster. If the UI does not show IDs, a trusted local admin may use a parameterized, read-only query on the verified running core SQLite database, selecting only the necessary ID plus status for the exact known account. No passwords, phone numbers, names of unrelated children, or tokens should be copied to logs/chat. Verify each MAX sender's numeric ID from the already known verified counselor account in MAX; confirm the exact group identifier. Do not run --dump-updates on the live group.
3. Production baseline for this branch: 3e9e602028daa22ce97a18c92cf2c0f324002d3f. Review only relay diff; verify actual production head and test on staged checkout with the production dependency versions. Use the existing backup/health-tested deployment workflow after review, not a bare git pull or a schema upgrade. Keep production disabled until confirmed. In particular test load on existing MAX bot, authentication, local port, reverse proxy, and Worker using synthetic private recipients before enabling real recipients.
4. App service runs as zhidao-v4; existing MAX bot service runs as zhidao-v4-bot. Use a separate directory (e.g. /var/lib/zhidao-v4-relay), owned by the app service user, mode 0700. Create sidecar file mode 0600 with that same user or service umask 0077; no bot read/write access. Never point the sidecar at the core DB. Keep it out of shared backups; if backed up, encrypt and restrict. Root-only systemd environment files mode 0600. Do not put secrets on command line, in Git, messages or shell history. Sample variable names below are not real values; generate independent random URL-safe secrets in a private terminal.
5. For the app unit, set these variables in its own new EnvironmentFile:
   - RELAY_ENABLED=no initially (set yes once ready)
   - RELAY_STAFF_INFORMED=yes only after actual notice
   - RELAY_END_UNIX=<explicit end epoch seconds>
   - RELAY_SECRET=<32–128 URL-safe random chars, shared only with Worker>
   - RELAY_INGEST_SECRET=<different 32–128 URL-safe random chars, shared only with MAX bot>
   - RELAY_SEASON_ID=<positive season integer>
   - RELAY_STAFF_IDS=<four distinct positive ZHIDAO account IDs, comma-separated>
   - RELAY_RECIPIENT_IDS=<two or three distinct positive ZHIDAO account IDs, comma-separated>
   - RELAY_DB_PATH=/var/lib/zhidao-v4-relay/outbox.sqlite3
6. For the existing bot unit, use a separate EnvironmentFile with RELAY_ENABLED, RELAY_STAFF_INFORMED, RELAY_END_UNIX, RELAY_INGEST_SECRET and:
   - RELAY_MAX_GROUP=<negative exact MAX group ID>
   - RELAY_MAX_AUTHORS=<four distinct positive MAX user IDs, comma-separated>
   - RELAY_LOCAL_API=http://127.0.0.1:8770 (verify deployed bind address before changing)
   It does not receive RELAY_SECRET or access the sidecar. The app ingestion route must be restricted to local traffic at reverse proxy as defense in depth (deny public requests to exact /api/v4/telegram-relay/ingest; internal loopback bypasses nginx). Worker routes are POST-only HTTPS through current public app domain; use dedicated bearer and configure no request-body/auth-header logging. Invalid relay config omits app routes or disables MAX handoff without affecting core app. Expired routes return 404.
7. Worker expects exact POST routes /api/v4/telegram-relay/pair, /claim, /ack, /stop. Claim returns one job max. Telegram 429 explicit retry is only permitted retry; one claimed job gets a fresh claim token and no more than 3 attempts. Timeout or lost acknowledgment becomes unknown (no automatic resend); queued messages expire at 24 h. Stop cancels queued/sending state but cannot recall a request already in flight.

## Pair participant privately

Use the same app-relay environment file and verified core database path as the app service. Launch the command as zhidao-v4 from the actual staged/deployed checkout, not root SQLite owner. Example from a private root terminal, adapted to your files: use a dedicated root-readable systemd environment file consisting only of simple shell-safe assignments, load its values without printing, preserve environment via runuser, and invoke /opt/zhidao-v4/.venv/bin/python -m zhidao_v4.telegram_relay --core-db <verified-path> followed by:
- issue <account_id> : creates single-use code, valid 15 minutes. Give only to the individually verified child for private Telegram /start CODE.
- pending : on a private TTY lists only pending approved-scope account and Telegram chat IDs. Independently confirm the Telegram chat belongs to that child before confirming. Never paste identifiers or codes into group chats.
- approve <account_id> <chat_id> : enables delivery only after independent verification.
- status : account IDs/status and job counts only. Does not print codes, chat IDs or content. Pending pairing not yet active, expires in 15 mins; after expiry a new code may be issued.
- approve-notice <notice_id> : explicit operator review of a marked official all-trip notice before forwarding, only after checking it has no personal or sensitive information.

The participant can send /stop privately; this invalidates their binding, cancels outstanding queued/sending jobs and requires new pairing + approval for future relay. Existing marked notices created before approval are not replayed.

## What can be relayed

MAX message must be exact, no formatting, attachment, forward, edit, link or other text, from one of the four allowlisted non-bot senders in the designated group. The message must be recent (up to five minutes). The #орг prefix is optional in MAX for exact logistics templates. Case, a leading “Ребята,” and single-digit hours are accepted and normalized. Examples:
- Сбор в холле в 08:00
- Сбор в 08:00
- Выезд в 09:30
- Завтрак в 07:30
- Обед в 12:00
- Ужин в 18:00
- Отбой в 22:00
- #орг Обед в 12:00

Optional final . or ! only. The Worker receives no MAX profile, raw update or message ID; source dedup uses hashed event ID. For official ZHIDAO whole-trip notices from the four verified app IDs, publish title exactly #орг and body e.g. «Обед в 12:00» (without quotation marks); all-group recipients snapshot and current active membership must include the opted-in child. In draft and active season supported, no activation required. Other official notices only if titled "#орг <title>" and manually approved via approve-notice after reviewing FULL title/body and actual audience. Link/phone/email-like patterns are rejected, but that alone does not detect names or other personal data; operator must review. Unmarked official app notices, person/group-specific notices, arbitrary MAX text, and staff-unverified notices never flow. No silent relay of arbitrary conversations, files or photos.

## Disable and rollback

Set RELAY_ENABLED=no in both service env files, restart units via normal release workflow, and disable Worker scheduling. Alternatively wait for configured expiration (not sufficient for removing private state). Stop immediately if a wrong recipient is suspected. Verify old app health and bot with synthetic traffic. Retain encrypted sidecar only as necessary; securely delete after trip and remove secrets from both systems; never re-use sidecar for a different trip. Restoring original source commit requires regular deployment rollback procedure, not a core DB downgrade. Do not roll back announcements/data created in the main app merely to disable relay.

## Verification limits

Synthetic SQLite and FastAPI TestClient tests exercise auth, pair/review, precise filters, whole-trip restrictions, recipient snapshot, per-source dedup, unknown claim, stop, retry and expired pairing. Actual MAX event shape, production proxy and real recipients are not tested here. No production data, tokens, outbound messages or schema activation were used. Run complete production suite plus real-device/Worker staged smoke after review.
