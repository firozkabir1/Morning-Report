# BATB Morning Report Generator

A lightweight, responsive, browser-based report generator based on the supplied screenshots.

## Features
- Daily headcount and module status inputs
- FG Shipment zones and editable sub-destinations
- Automatic truck totals and live report preview
- Export report as a Word-compatible `.doc` file
- Copy report text
- Mobile-friendly layout
- No backend or database required; data remains in the user's browser session

## Run locally
Open `index.html` in a modern browser.

## Publish on GitHub and Vercel
1. Create a GitHub account at https://github.com if you do not have one.
2. Create a new **public** repository named `batb-morning-report-generator`.
3. Upload `index.html`, `style.css`, `app.js`, `README.md`, and `vercel.json` to the repository root.
4. Sign in to https://vercel.com using GitHub.
5. Select **Add New → Project**, import `batb-morning-report-generator`.
6. Keep Framework Preset as **Other**. Leave Build Command and Output Directory empty (or set Output Directory to `.`).
7. Click **Deploy**. Vercel will provide a live website URL.
8. Later, push updated files to the same GitHub repository; Vercel automatically redeploys.

## Important
This starter version is a static front-end. It does not yet save historical reports to Google Sheets or a database, and it does not include user login or access permissions. Add those only if required and approved for your workplace.
