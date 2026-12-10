# BATB Morning Report Generator

A responsive daily report generator for BATB-style morning reports.

## Features
- BATB-style branded header and Word report header
- Daily workforce and module status inputs (no Arrived from DF field)
- Four fixed FG shipment zones: Savar Factory, Tejgaon WH, Ashulia WH, LMS WH
- Searchable destination suggestions with the ability to type a new destination
- Automatic zone totals and overall FG shipment total
- Report wording in the requested format, including `Out 38x Trucks (Ashulia 25x Trucks & Tejgaon 13x Trucks)` and `Nil.` for empty zones
- Live preview, copy report text, and Word-compatible download
- Sticky Generate button and desktop sticky preview

## Run locally
Open `index.html` in a modern browser.

## Deploy with GitHub and Vercel
Upload `index.html`, `style.css`, `app.js`, `README.md`, and `vercel.json` to the repository root. In Vercel, import the GitHub repository, select Framework Preset `Other`, leave Build Command and Install Command empty, set Output Directory to `.`, and deploy. Future commits to the connected branch trigger redeployment.

## Note
The BATB mark in this starter is a text-based placeholder for visual branding, not an official corporate logo asset. Replace it with an approved logo file only if you are authorized to use that asset. This version does not store report history in a database.
