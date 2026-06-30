# Supabase Auth Email Deliverability

Supabase Advisor warned that Auth emails are bouncing often enough to risk throttling of the built-in email service. This cannot be fixed with a SQL migration.

## Manual SMTP Setup

Configure a dedicated email provider in the Supabase dashboard:

1. Open Supabase Dashboard.
2. Select the Smart Tour project.
3. Go to Project Settings > Auth > SMTP Settings.
4. Enable custom SMTP.
5. Enter provider credentials from Resend, Postmark, SendGrid, or another transactional email provider.
6. Use a verified sender domain and complete SPF, DKIM, and DMARC setup with that provider.
7. Send test Auth emails for signup confirmation and password reset.

## Codebase Findings

- Auth signup uses the email typed by the user in `app/auth/login/page.tsx` and validates it with the shared email pattern before calling `supabase.auth.signUp`.
- Password reset uses the email typed by the user in `app/auth/forgot-password/page.tsx`.
- No bulk newsletter or notification email sender was found in the app code.
- Placeholder addresses were found in UI-only/demo contexts:
  - `app/user/group/page.tsx` uses `me@example.com` and generated `travelerN@example.com` group members.
  - `components/CompanyPanel.tsx` contains sample customer emails.
  - Several form placeholders use `you@example.com` or `ali@example.com`.

These placeholder/demo addresses should not be passed to Supabase Auth signup, invite, magic-link, or password-reset APIs. For testing real Auth email flows, use `+test` aliases on a real mailbox under a verified domain.
