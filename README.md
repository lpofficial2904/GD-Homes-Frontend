# GD Homes frontend

Next.js pages, components, styling, public assets and SEO live here. API handlers, Nodemailer, private storage and uploads live in ../backend.

Run npm install, then npm run dev. Start the backend separately or run npm run dev from the project root to start both. The website runs on http://localhost:3000 and proxies /api to BACKEND_URL (default https://api.gdhomes.in).

Use npm run build for production, npm start to serve it, npm test for UI/integration tests and npm run seo:audit for the existing SEO audit.

Shared property models/validation use @shared/* mapped to ../backend/lib. Keep both folders available when building. SMTP credentials and property/enquiry data do not belong in this folder. See ../README.md for configuration and deployment.

Run `npm run refresh:check` while both servers are running to check direct page loads and reloads for every existing property, locality and property-type route. Set `WEBSITE_URL` to check a deployed origin instead of localhost.

Production hosting must run the Next.js server (`npm run build`, then `npm start` in frontend). Forward all website URLs to that server, including `/properties/...`, `/jaipur/...` and `/property-types/...`. Serving the frontend source/build as static files or forwarding page URLs to the backend API will cause deep-link 404s. A blanket rewrite to `/` or `index.html` would serve the wrong page; use the Next.js server for page routing. Keep genuine missing/deleted property URLs as 404s for correct search indexing.
