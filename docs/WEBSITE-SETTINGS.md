# Website settings

Open **Admin → Settings → Website settings**. Edit a section, then select **Save website settings**. The editor includes separate call and WhatsApp numbers, public email, office address, Google Maps URL and coordinates, logo upload, homepage images and copy, Our Story content, contact-page headings, navigation labels, footer text, social links, and default SEO title/description.

Logo, exterior, interior and Our Story images support upload or a local/HTTPS image URL. Image uploads use the existing validated media service and MongoDB GridFS when MongoDB mode is enabled. Public settings contain no database, SMTP or admin credentials. Existing advertiser contacts remain private and are not changed by website contact settings.

Settings are saved to MongoDB's `site_settings` collection (`_id: public`) when `DATA_STORAGE=mongodb`, or atomically to `backend/data/site-settings.json` in JSON mode. Existing values are preserved when new fields are introduced. An authenticated session and approved admin origin are required for changes. Failed validation does not overwrite saved values.

The website renders settings on each server request, including metadata and structured business information. Saved changes emit a live settings event to open website tabs, which fetch and apply the saved values immediately. A shared five-second poll and refresh on focus provide a fallback. Property create/edit/delete/publication actions also trigger catalogue checks immediately. Temporary outages retain the last valid details.

The settings form has a sticky save bar, unsaved/saved status and visible validation errors. It sends only changed fields and prevents editing during a save. All admin API mutations display success/error toasts; success is shown only after a successful server response. Invalid input is surfaced through a toast rather than being silently blocked by native form validation.

Deploy **backend, frontend and admin together**. Older backends do not provide the authenticated settings save endpoint. Restart the GD Homes backend's own service; other PM2 applications are unrelated. No website rebuild is needed when editing settings after deployment.

Optional initialization: from `backend`, run `node scripts/initialize-site-settings.mjs`. This first writes a private backup under `data/backups/`, adds missing default fields and verifies read-back without changing existing public details.

Hosting origins, credentials, SMTP delivery configuration, Search Console ownership verification and security policies remain backend/environment configuration. The editor changes supported website fields; it does not expose arbitrary HTML, JavaScript or server secrets.
