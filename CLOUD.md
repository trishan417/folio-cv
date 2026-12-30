# Folio cloud setup

1. Use a dedicated Supabase project. Run schema22.sql once as the database owner. Keep email confirmation enabled. Configure production SMTP before inviting users.
2. Set the site URL to https://trishan417.github.io/folio-cv/ and allow that exact redirect plus https://trishan417.github.io/folio-cv/?recover=1. Keep the confirmation and recovery templates pointed at the Supabase confirmation URL. Open verification and recovery links in the same browser tab that requested them.
3. For Google, register the callback shown by Supabase in Google Cloud and configure the client ID and secret in the Supabase provider settings only. Enable google in config22.js after testing the provider.
4. Set url and key in config22.js using the project URL without a trailing slash and the public sb_publishable_ key. Never commit a server secret. Change the cache version in sw.js when enabling cloud accounts. Without public configuration the editor stays local.
5. Verify new user confirmation, password reset, sign-out and Google. Use two disposable accounts to check that neither can access the other's records. Test conflict handling in two tabs, export and account deletion before public launch.

The client uses Supabase JS 2.121.0. A single private workspace row includes the CV images and a maximum of ten recovery snapshots. Cloud writes use revision checks. A workspace above 23 MB must be reduced before saving. Finish saving before switching devices. The login lives in memory. A temporary PKCE verifier survives redirects in session storage. Imported guest and browser profiles require an explicit backup and restore. JSON account exports include history and personal information. Use the separate encrypted backup to restore CV data.
