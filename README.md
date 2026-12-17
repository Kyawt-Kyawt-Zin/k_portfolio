# Kyawt Kyawt Zin — Portfolio

A dark, responsive portfolio built with React 19, Tailwind CSS 4, Vite and Node.js/Express. Six curated projects, searchable category filters, accessible project case-study dialogs, skills, education, a printable/downloadable résumé and an SMTP-backed contact API.

## Run locally

Requires Node.js 22.12+ (Node 24 recommended).

```powershell
npm ci
npm run dev
```

Open http://localhost:4174. One Node process serves the Vite frontend and API. Optional configuration: copy `.env.example` to `.env` and fill in the needed values. Do not commit secrets.

```powershell
npm test
npm run build
npm start
npm run test:ui
```

UI tests currently use installed Microsoft Edge; change `channel` in `playwright.config.js` to your browser or install Playwright Chromium and remove `channel`. Tests use an isolated local server on port 4175 and mocked SMTP; they do not send real emails.

## Content editing

- `shared/content.js`: profile, projects, tags, case studies and public links. Add a project here to include it in the showcase and API.
- `shared/cv.js`: experience, education, languages and toolkit based on the supplied CV.
- `src/main.jsx`: introduction and page components.
- `src/styles.css`: custom presentation and Tailwind theme.
- `public/kyawt-developer-cv.pdf`: the corrected user-supplied `kyawt-developer-cv (2).pdf`, served unchanged under a stable download name. Replace this file with a newer supplied CV when needed.
- `public/resume.html`: accessible HTML view of the supplied CV. Keep its content and `shared/cv.js` in sync with the supplied PDF; do not regenerate or overwrite the original PDF.
- `public/images/`: the cleaned personal portrait in 400px, 640px and 960px WebP sizes, selected by the browser with `srcset` and `sizes`. Only the date/time stamp was requested for removal; no face retouching was requested. The image was edited with the built-in image tool, then resized and encoded for web delivery.
- `public/images/projects/`: actual screenshots and original logos for Golden Loom Myanmar, FutureBloom and QK Clearance. See `ASSETS.md` for sources. The other three cards retain their labeled CSS illustrations.


Project descriptions use the original portfolio, public repository READMEs and the local QK project README. Biography, work history, degree wording and languages use the user-supplied `kyawt-developer-cv.pdf`, which takes precedence over the former portfolio content. No statistics, testimonials or employment history have been invented. QK remains marked in development, with no public demo or private repository link.

## Contact email

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_FROM`, `CONTACT_TO` and `PUBLIC_ORIGIN` in the host's environment settings. Use a verified sender allowed by your provider. `PUBLIC_ORIGIN` must match the complete deployed origin without a trailing slash. For local use it defaults to `http://localhost:4174`.

Without SMTP credentials, the form opens a prefilled draft in the visitor's email app, and the direct email link is always available. The visitor must send the draft themselves. With SMTP configured, the API validates input, checks the browser origin, limits requests and sends plain-text email to the fixed owner address. A success response means the SMTP server accepted a recipient, not guaranteed inbox delivery. No messages are stored. The built-in rate limiter is per Node process; use a shared limiter or provider firewall for stronger distributed protection when deployed on serverless infrastructure.

## Deploy

The existing live portfolio is unchanged until these files are pushed and a deployment is made. `vercel.json` provides a Vite frontend build and a Node function at `api/index.js`. Set the Vercel framework preset to Vite, build command `npm run build`, output directory `dist`, and Node 24. Set email variables in Vercel to enable the form; update `PUBLIC_ORIGIN` for the domain. Deploy a preview and verify API routes, static assets, résumé and SMTP delivery before promoting to production.

For another Node host: `npm ci`, `npm run build`, then `npm start`; set `HOST=0.0.0.0` and the platform's `PORT`. Place HTTPS in front of the server. Only `dist` and explicitly defined API endpoints are public. The former static admin mockups are retained in Git history; they are not part of the production build. Contact, education and experience legacy URLs redirect to their new sections.
