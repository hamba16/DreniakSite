# Dreniak Client Portal: Comprehensive Branch Report

**Report date:** 21 November 2026

**Analysed branch:** `origin/feature/client-portal`

**Branch tip analysed:** `598e748118961322dc8c29abac7ab18feae06163`

**Branch tip message:** `cdn hardening`

**Branch tip date:** 20 October 2026

## 1. Executive summary

The `feature/client-portal` branch adds an invitation-only, authenticated client workspace to the Dreniak Next.js public website. It is a read-first and partially write-enabled portal, rather than a complete customer relationship, project management, billing or asset management platform.

The main implemented flows are:

- Supabase Auth magic-link sign-in and callback handling.
- Staff TOTP/MFA gate.
- Five-step resumable onboarding.
- Organisation membership and confirmed-division entitlement.
- Engagement dashboard and engagement detail views.
- Client-visible documents, private Storage downloads and acknowledgements.
- Project conversations and service requests.
- Issued invoice views, payment history and client payment-reference notes.
- Engineering supervision, contract and quality records.
- Asset register, condition/intervention views, capital-plan views and maturity assessments.
- A basic Dreniak administrator console.
- Privacy data export and deletion-request recording.
- Tenant-aware notification outbox and scheduled SMTP dispatcher.

The branch explicitly describes itself as not production-ready. No live Supabase migration, Supabase Auth delivery, SMTP delivery, private-Storage operation, Vercel deployment or browser sign-in evidence was performed in the repository. The implementation is currently a strong local foundation, but it still needs staging, security, legal, operational and feature-completion work before real clients are invited.

## 2. Branch context and workspace state

The current checked-out workspace is `insights/after-the-connection`, not the client-portal branch. The portal exists on remote branch `origin/feature/client-portal`.

- Current workspace state before this report: modified `next-env.d.ts`, plus the inspected branch worktree.
- The branch was inspected through a detached Git worktree at `tmp/client-portal-analysis` so the current worktree and uncommitted changes were not altered.
- The portal work is approximately 72 files changed against `main`, with about 3,492 insertions and 103 deletions.
- The work includes a 953-line foundation migration.

The central implementation is spread across application routes, React components, portal libraries and one Supabase SQL migration.

## 3. Product purpose

The portal gives Dreniak clients a private view of work associated with their organisation and confirmed service divisions.

The product separates two experiences:

1. **Client workspace**
   - Engagement and milestone views.
   - Client-visible documents.
   - Project conversations and requests.
   - Invoice and payment status.
   - Engineering or Asset Management records.
   - Profile, notification and privacy actions.

2. **Dreniak staff console**
   - Organisation creation.
   - Organisation division confirmation.
   - Client invitations and revocation.
   - Engagement creation and staff-lead assignment.
   - Review of onboarding category requests.

The portal is intended to preserve the public Dreniak site and public content workflows. Portal pages are private, noindex, excluded from sitemap and analytics, and use `no-store` response behavior.

## 4. Technology stack

### Application

- Next.js `16.3.4`.
- React `19.3.0`.
- React DOM `19.3.0`.
- TypeScript `6.0.3`.
- Tailwind CSS `4.3.3`.
- Motion `13.2.0`.
- Lucide React `1.43.0`.
- Zod `4.6.1`.
- Node `20.9+` minimum; the branch notes development on Node `24.13.0`.
- CSS Modules and global CSS for portal UI.

### Database and authentication

- Supabase Auth.
- Supabase Postgres.
- Supabase SSR for cookie-backed server sessions.
- Supabase Storage.
- PostgreSQL Row Level Security.
- Supabase service-role client for server-only administrative operations.
- Supabase SQL migration under `src/supabase/migrations/`.

### Supporting libraries and infrastructure

- `@supabase/ssr` and `@supabase/supabase-js`.
- Nodemailer `10.0.2` for SMTP notification and existing contact delivery.
- `qrcode` for TOTP setup.
- Vercel Analytics and optional GA4 for the public site, explicitly excluded from portal routes.
- PGlite `0.5.8` for migration testing.
- Playwright `1.63.0` and Axe Playwright for browser/accessibility testing.
- `tsx` and Node test runner for unit and migration tests.

### Deployment configuration

- Next.js runs through App Router and `src/proxy.ts`.
- Supabase local configuration expects PostgreSQL 17.
- Supabase local Storage is private-bucket capable.
- Supabase local Auth sign-up is disabled and local OTP expiry is seven days.
- Vercel cron configuration currently contains the existing homepage-traffic monitor only. It does not schedule the portal notification dispatcher; that must be configured separately.

## 5. Route structure

### Public-facing portal routes

| Route | Purpose |
|---|---|
| `/portal` | Magic-link sign-in screen and configuration/status messages |
| `/portal/onboarding` | Resumable five-step client setup |
| `/portal/dashboard` | Overview, attention counts, workspaces, engagements and milestones |
| `/portal/engagements` | Engagement list |
| `/portal/engagements/[id]` | Engagement details, milestones, updates, staff contacts and related records |
| `/portal/documents` | Client vault, versions and acknowledgements |
| `/portal/messages` | Threads, service requests and creation form |
| `/portal/invoices` | Issued invoice details and payment references |
| `/portal/engineering` | Engineering supervision, contract and quality records |
| `/portal/asset-management` | Asset register, capital plan and maturity history |
| `/portal/settings` | Profile summary, notification summary and privacy actions |
| `/portal/admin` | Dreniak staff administrator console |
| `/auth/callback` | Supabase code exchange and optional invitation acceptance |
| `/api/portal/*` | Portal JSON/API and document-download endpoints |

The public privacy page contains portal/privacy wording, but the branch describes it as draft and requiring legal review.

## 6. Authentication and access model

### Sign-in

- Supabase Auth email magic links are the only implemented client sign-in method.
- Public account signup is disabled.
- Staff create invitations and Supabase sends invite emails.
- Regular users request a magic link through `/api/portal/sign-in`.
- Sign-in requests do not reveal whether an email has portal access.
- The callback exchanges the code for a session, optionally accepts an invitation, logs sign-in and redirects to onboarding.

### Staff identity

Staff are identified through a server-managed `portal_staff` table:

- `dreniak_admin`
- `dreniak_engineer`
- `active`

Staff cannot be identified from user-editable Auth metadata. The portal layout requires staff MFA AAL2. Staff TOTP enrollment and verification are implemented.

### Client identity

Client users are identified through:

- `organisation_members`
- `organisation_divisions`
- `portal_profiles`
- `onboarding_state`

A client is denied if they have neither active staff status nor an organisation membership.

### Division entitlements

Division access is controlled by `organisation_divisions.confirmed_at`, not by onboarding category selection. A client may request Engineering, Asset Management or both, but a Dreniak administrator must confirm the entitlement.

### Engagement entitlements

An engagement is readable when:

- The user is a portal administrator.
- The user is an assigned active engagement engineer.
- The user belongs to the organisation and the organisation has confirmed the engagement division.

## 7. Database schema

The foundation migration is `src/supabase/migrations/20261014144728_client_portal_foundation.sql`.

### Identity and organisation tables

- `portal_profiles`
- `portal_staff`
- `organisations`
- `organisation_members`
- `organisation_divisions`
- `invitations`
- `onboarding_state`

### Notifications

- `notification_preferences`
- `notification_outbox`

### Engagement and communication tables

- `engagements`
- `engagement_staff`
- `milestones`
- `status_updates`
- `threads`
- `messages`
- `requests`

### Documents

- `documents`
- `document_versions`
- `document_acknowledgements`

### Billing

- `invoices`
- `invoice_items`
- `invoice_payments`
- `payment_reference_notes`

### Engineering

- `supervision_logs`
- `supervision_issues`
- `contract_events`
- `quality_records`

### Asset Management

- `assets`
- `asset_condition_records`
- `asset_interventions`
- `capital_plan_items`
- `maturity_assessments`

### Privacy and audit

- `privacy_requests`
- `audit_log`

### Important schema conventions

- RLS is enabled on every portal table.
- Public roles have no broad table access; authenticated and service roles receive explicit grants.
- Money is stored as integer minor units.
- Invoice currency is an ISO-style three-letter code.
- Asset and invoice records include currency constraints.
- UUID primary keys are used for tenant and record identities.
- Soft deletion is used for organisations, engagements, documents, invoices, requests and assets.
- A private `portal_private` schema contains narrowly granted `SECURITY DEFINER` helper functions with locked search paths.
- Updated-at triggers exist across mutable portal entities.
- Foreign keys and tenant/status indexes are explicit.
- The private `portal-files` Storage bucket is limited to 20 MiB and an allowlist of PDF, JPEG, PNG, WebP, plain text, DOCX and XLSX.

## 8. Row Level Security and Storage

The migration uses RLS as the primary business-data isolation mechanism.

Important helper decisions include:

- `is_staff`
- `is_admin`
- `is_org_member`
- `is_org_admin`
- `has_division`
- `can_read_engagement`
- `can_manage_engagement`
- `can_read_document`
- `can_read_thread`
- `can_read_invoice`
- `can_read_asset`
- `can_read_profile`
- `can_read_file`
- `can_manage_file`

The Storage path is tenant-scoped:

`org/{organisation_uuid}/engagement/{engagement_uuid}/{document_uuid}/{filename}`

The path validator rejects malformed paths and wrong organisation, engagement or document combinations. The document download route performs an RLS read and audit check, then creates a signed URL valid for 60 seconds.

RLS policies limit:

- Self or authorised staff profile access.
- Organisation and organisation-member visibility.
- Confirmed division access.
- Client-visible documents and updates.
- Issued, non-draft invoices.
- Client-owned requests and payment-reference notes.
- Engineering records by engineering division and client/internal visibility.
- Asset records by Asset Management division.
- Own or administrator maturity/privacy visibility.

## 9. Implemented features

### 9.1 Onboarding

The onboarding flow contains five resumable steps:

1. Profile: name, job title and international phone number.
2. Category: Engineering, Asset Management or both.
3. Notifications: email/WhatsApp choice and event selection.
4. Regional preferences: timezone and display currency.
5. Privacy acknowledgement.

Category choice is stored as a request only and does not grant service access.

WhatsApp preferences require explicit consent, and the schema requires WhatsApp consent data when WhatsApp is enabled.

### 9.2 Dashboard

The dashboard shows:

- Documents awaiting acknowledgement.
- Unpaid or outstanding invoices.
- Open requests and unread messages.
- Confirmed division workspaces.
- Recent engagements.
- Upcoming milestones.
- Staff status notice.

The dashboard is read-only and combines several Supabase queries.

### 9.3 Engagements

Engagement list and detail pages show:

- Division.
- Stage and status.
- Start and target dates.
- Milestones.
- Client-visible status updates.
- Related documents.
- Related invoices.
- Assigned Dreniak staff names and roles.
- Links to messages, documents and invoices.

The detail route validates UUID format and returns `404` for unavailable records.

### 9.4 Documents

Client-visible documents show:

- Title and type.
- Engagement.
- Version number.
- Filename.
- Size.
- Upload date.
- Download link.
- Optional acknowledgement state.

Document downloads are private, signed, short-lived and audited.

### 9.5 Conversations and requests

Clients can:

- Create a thread.
- Post a message to a thread.
- Create a service request.
- Submit information, site visit, variation or general request categories.
- Review their visible request history.

The implementation supports reply actions in the API schema, although the current `PortalMessageForm` UI presents new-thread and request actions rather than a distinct reply control.

Thread and message RLS blocks closed-conversation writes and cross-tenant access.

### 9.6 Invoices

Clients can view:

- Issued, part-paid, overdue and paid invoices.
- Invoice line items.
- Invoice totals.
- Staff-recorded payment history.
- Their own payment-reference notes.

Clients can submit an external bank or transfer reference and note for reconciliation.

No online payment or PDF download is implemented.

### 9.7 Engineering

The Engineering page shows client-visible:

- Supervision logs.
- Supervision issues.
- Contract events.
- Quality and safety records.

Data remains filtered by the confirmed Engineering division and row visibility fields.

### 9.8 Asset Management

The Asset Management page shows:

- Asset code and name.
- Asset class and location.
- Condition grade.
- Criticality and risk.
- Installed date and expected life.
- Replacement cost.
- Intervention records.
- Capital-plan items.
- Past maturity scores.

Clients can submit the existing six-question maturity assessment and store it against their organisation.

The page does not implement editing or lifecycle workflows.

### 9.9 Settings and privacy

Settings displays profile, notification and security summaries.

It links to:

- Privacy information.
- Account data export.
- Deletion-request submission.

Data export includes account, profile, memberships, onboarding, preferences, maturity, privacy, authored messages, requests, acknowledgements, payment references, client-visible documents and issued invoices. It deliberately excludes private file contents, other users' messages and internal Dreniak records.

Deletion requests are human-reviewed records only. The system does not execute deletion automatically.

### 9.10 Staff administration

Administrators can:

- Create organisations.
- Confirm Engineering/Asset Management division entitlements.
- Review onboarding category requests.
- Confirm category requests.
- Invite or revoke client users.
- Create engagements under confirmed divisions.
- Assign an active staff lead to a new engagement.
- View basic organisation, invitation and engagement lists.

Engagement API access is available to staff and is MFA-gated.

### 9.11 Notifications

Database triggers create outbox rows for:

- New client-visible documents.
- Messages.
- Milestone changes.
- Issued or overdue invoices.
- Client-visible supervision issues.

The notification payload contains only event type and engagement UUID. It does not copy message or document content.

The scheduled route:

- Requires a bearer secret.
- Claims up to 100 notifications.
- Sends only content-free email notices.
- Retries failed notifications with exponential backoff.
- Marks WhatsApp records `not_configured`.
- Records delivery status.

## 10. API inventory

Portal route handlers include:

- `POST /api/portal/sign-in`
- `POST /api/portal/sign-out`
- `POST /api/portal/onboarding`
- `GET /api/portal/documents/[id]/download`
- `POST /api/portal/documents/acknowledge`
- `POST /api/portal/messages`
- `POST /api/portal/invoices/reference`
- `POST /api/portal/maturity`
- `GET /api/portal/privacy/export`
- `POST /api/portal/privacy`
- `GET/POST /api/portal/mfa/enroll`
- `POST /api/portal/mfa/verify`
- `POST /api/portal/notifications/dispatch`
- `GET/POST /api/portal/admin/organisations`
- `GET/POST /api/portal/admin/invitations`
- `GET/POST /api/portal/admin/engagements`

Writes use origin checks, Zod validation, JSON limits and route-specific public rate limiting. Staff operations use the service role and are additionally checked against server-managed staff records and MFA.

## 11. Security and privacy controls

Positive controls include:

- Magic-link-only client sign-in.
- Public signup disabled.
- Staff TOTP MFA.
- Explicit AAL2 check for staff.
- RLS on every portal table.
- Private Storage bucket.
- Short-lived signed document URLs.
- Path and tenant validation.
- No user-editable authorization claims.
- Service-role key kept server-only.
- Security response headers.
- Noindex and nofollow headers.
- No-store response caching.
- Portal analytics exclusion.
- IP/origin/size/rate-limit checks.
- Immutable audit-log update/delete controls.
- Append-only-style audit data.
- Content-free notifications.
- External deletion requests require human review.

Potential remaining legal/security questions include:

- Legal basis and controller details.
- Processor terms.
- UK and Ugandan transfer/privacy obligations.
- Audit, portal and document retention periods.
- Backup deletion and recovery behavior.
- Incident response.
- Consent records for WhatsApp.
- Password and session policy for Supabase Auth.
- DNS, SMTP, SPF, DKIM and DMARC.
- Malware scanning of uploaded files.
- Data residency.

## 12. Not implemented or incomplete

The implementation is explicitly incomplete in these areas:

### Missing integrations

- WhatsApp Business API.
- Online payment gateway.
- Invoice PDF generation.
- PDF or document authoring workflows.
- Browser or live provider delivery evidence.

### Missing client workflows

- Self-service profile editing.
- Self-service notification preference editing.
- Client MFA enrollment UI.
- Password-based sign-in is not the intended flow.
- Real-time messaging or thread reply UI.
- Read/unread marking UI.
- File preview.
- Invoice download.
- Asset interventions editing.
- Asset register editing/import/export.
- Full user notification center.

### Missing staff workflows

- Full staff document upload and version management UI.
- Invoice authoring and issuing UI.
- Invoice PDF and payment-entry UI.
- Staff status/milestone/content editing UI.
- Milestone and status-update UI.
- Engineering record entry UI.
- Quality/contract/supervision entry UI.
- Asset register/condition/intervention/capital-plan entry UI.
- Member removal and role editing.
- Organisation soft-delete workflows.
- Engagement editing/closing UI.
- Staff audit-log viewer.
- Staff privacy-request completion UI.
- CSV import/export.
- Sample-data seeding workflow.
- Full staff console for engineers.

### Missing data operations

- Legal-reviewed retention automation.
- Automated account/deletion execution.
- Data export scheduling or asynchronous export.
- Document malware scanning.
- Storage lifecycle and backup policy automation.

### Missing deployment evidence

- Live migration.
- Staging Supabase project.
- Live Auth templates and redirect allowlists.
- Real magic-link delivery.
- Real invitation acceptance.
- Real signed-URL download.
- Notification SMTP delivery.
- Staging cron execution.
- Cross-tenant browser tests.
- Production accessibility verification.

## 13. Verification status

### Locally verified in this report

- The PGlite portal migration test passed.
- TypeScript check passed with no reported errors.

The PGlite test checks:

- Portal tables exist.
- The private Storage bucket is private and has a 20 MiB limit.
- Confirmed division isolation.
- Document file path tenant checks.
- Invitation one-time acceptance.
- Invitation expiry and revocation.
- Phone validation.
- Audit insert restrictions.
- Notification outbox lifecycle and retry claim.
- Cross-organisation and unconfirmed division isolation.

### Implemented test evidence

- A single portal Playwright test verifies noindex and analytics exclusion on `/portal`.
- Migration tests cover schema and selected RLS/helper behavior.

### Not yet verified

- Full lint, test, build and Playwright suites on the portal branch were not run in this report.
- No live Supabase database was tested.
- No live Auth or invitation flow was tested.
- No live SMTP or WhatsApp flow was tested.
- No private Storage upload/download was tested in a hosted project.
- No staff MFA browser journey was tested.
- No Vercel production or preview deployment was tested.

## 14. Required setup before staging

1. Apply `20261014144728_client_portal_foundation.sql` to an isolated staging Supabase project.
2. Configure:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `PORTAL_NOTIFICATION_SECRET`
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_USER`
   - `SMTP_PASSWORD`
   - `SMTP_FROM`
3. Disable public Auth sign-up.
4. Add exact staging, preview and production callback origins to Supabase Auth redirects.
5. Configure a verified SMTP sender and DKIM/SPF/DMARC records.
6. Review invitation and magic-link email templates.
7. Keep the seven-day OTP and database invitation expiry aligned unless policy changes.
8. Bootstrap the first administrator through the trusted SQL editor.
9. Require staff TOTP enrollment and AAL2 verification.
10. Create test organisations and confirm only the intended divisions.
11. Assign test engineers to test engagements.
12. Upload test private documents and verify signed downloads and acknowledgements.
13. Verify cross-organisation isolation with at least two independent client identities.
14. Verify invitation acceptance, expiry and revocation.
15. Schedule the notification dispatcher with an authenticated secret.
16. Confirm private bucket limits and object lifecycle.
17. Configure backups and document restoration.
18. Complete privacy copy and controller/processor/retention review.
19. Run the complete lint, typecheck, test, build and browser suites.

## 15. Recommended implementation sequence

### Phase 1: Production-risk closure

1. Apply migration to staging and run live RLS/integration tests.
2. Verify Auth, magic links, invitations and callback redirects.
3. Verify staff TOTP end-to-end.
4. Verify private Storage uploads and signed downloads.
5. Close settings/profile and notification editing gaps.
6. Add audit/admin visibility for privacy and document actions.
7. Complete legal, retention and incident-response documentation.

### Phase 2: Staff content operations

1. Add document upload, version, visibility and acknowledgement management.
2. Add engagement, milestone and status-update editors.
3. Add invoice line-item, issuing and payment-record workflows.
4. Add Engineering supervision, contract and quality record editors.
5. Add Asset register, condition, intervention and capital-plan editors.
6. Add member removal and role management.
7. Add staff privacy-request review and audit viewer.

### Phase 3: Operational features

1. Integrate WhatsApp only after selecting and verifying a provider.
2. Integrate a payment provider if Dreniak decides to accept in-portal payments.
3. Add invoice PDF generation and private document downloads.
4. Add CSV import/export with strict validation and audit records.
5. Add malware scanning and storage quarantine for uploads.
6. Add deletion workflow automation with retention exceptions.
7. Add full notification preference editing and delivery history.

### Phase 4: Scale and quality

1. Add hosted integration test environments.
2. Expand RLS tests for all tables and cross-tenancy scenarios.
3. Add browser tests for every role and each write workflow.
4. Add idempotency and consistency tests for staff mutations.
5. Add monitoring and alerting for Auth, Storage, SMTP and notification backlogs.
6. Add backup/restore and disaster-recovery drills.
7. Add structured audit export and retention reporting.

## 16. Key architectural observations

### Strengths

- The authorization model is coherent: identity comes from server-managed tables, and RLS is enforced at the database.
- Confirmed divisions prevent category requests from becoming accidental permissions.
- Engagement staff assignments provide a separate access path for engineers.
- The private Storage design is narrowly tenant-scoped.
- Notification payloads avoid sensitive content.
- The code uses signed cookie sessions and server components rather than trusting browser-local authorization.
- The migration includes constraints and indexes that are suitable for a first production design.
- The sign-in surface is intentionally anti-enumeration.
- Staff operations are server-only and MFA-gated.

### Risks and improvements

- The branch contains several large single-file API/component implementations, making review and testing harder.
- Many client/server operations use direct table queries and a few service-role bypasses; an explicit service-layer test matrix would improve reliability.
- The settings page says self-service editing is pending, leaving profile and notification changes dependent on email.
- The sign-in callback routes every callback to onboarding, even though subsequent layout logic redirects staff or completed users to their correct destination.
- The portal migration is the only declarative database source and is 953 lines; future migrations should remain incremental and tested.
- Live Supabase behavior is not proven.
- Notification delivery is content-free but lacks delivery-provider observability and a Vercel cron entry.
- WhatsApp consent is stored, but no provider or actual message behavior exists.
- Audit coverage is strong for sign-in, downloads and several staff actions, but many editable-data mutations do not create explicit audit rows.
- The audit log is append-only for application roles but may still need legal retention and export policies.
- The admin console is basic and may become unsafe or difficult to operate without pagination and confirmation for more organisations/users.
- The migration test does not fully prove RLS service behavior across every table or every Storage operation.
- The 20 MiB document limit is clear, but malware, retention and restoration controls are absent.
- The privacy notice is expressly provisional.

## 17. Source inventory

Primary portal code locations:

- Portal pages: `src/app/portal/`
- Auth callback: `src/app/auth/callback/route.ts`
- Portal APIs: `src/app/api/portal/`
- Portal components: `src/components/portal-*.ts(x|x?)` and `src/components/portal-actions.tsx`
- Portal access libraries: `src/lib/portal/`
- Supabase SSR helpers: `src/utils/supabase/` and `src/lib/portal/supabase.ts`
- Security proxy: `src/proxy.ts`
- Database migration: `src/supabase/migrations/20261014144728_client_portal_foundation.sql`
- Portal plans: `doc/PORTAL_PLAN.md`
- Portal operations: `doc/PORTAL_OPERATIONS.md`
- Migration test: `tests/portal-migration.test.ts`
- Portal browser test: `tests/e2e/portal.spec.ts`

## 18. Final assessment

The client portal branch is a substantial and well-shaped implementation baseline. It demonstrates:

- A clear two-role architecture.
- A realistic organisation and division entitlement model.
- PostgreSQL RLS and private Storage.
- Most client read flows.
- Initial onboarding and account privacy flows.
- Initial staff administration.
- A notification foundation.

It is not ready for real client launch. The biggest blockers are:

1. No live hosted environment proof.
2. No staff document/invoice/engineering/asset authoring workflows.
3. No end-to-end client and staff browser verification.
4. No live SMTP or notification scheduling proof.
5. No completed legal/privacy/retention review.
6. No self-service profile/notification editing.
7. No malware or deletion automation.
8. No WhatsApp or payment integration.

The branch should be treated as a **staging-grade foundation**, not a production-ready release. A focused hardening pass, staff operational console and hosted integration verification are the most important next steps.
