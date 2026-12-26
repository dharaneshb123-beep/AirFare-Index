# AeroIndex India — SIH26056 Prototype

A responsive frontend prototype for a Real-Time Airfare Price Index for India.

## Features
- Airfare index overview and illustrative trend chart
- Domestic route comparison table
- 10 illustrative domestic routes and 15 sample fare observations
- Route filter and reporting-period selector
- CSV export for route summary and observations
- CPI-oriented methodology overview
- Responsive desktop and mobile layout

## Run locally
No build tools or dependencies are required.

1. Extract the ZIP.
2. Open `index.html` in a browser.

For a local development server, you can use VS Code Live Server.

## Deploy on GitHub Pages
1. Create a GitHub repository, for example `AeroIndex-India`.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. The URL will be shown in the Pages settings.

## Important data note
This is a UI prototype populated with illustrative sample values. It does not scrape airline websites, connect to live airfare APIs, or calculate an official CPI index. Before using real data, implement authorized data access, consistent fare definitions, data validation, route weights, and a documented statistical methodology. Respect source terms and applicable laws.

## Suggested next development phase
Add a backend API (Node.js/Express), a database (PostgreSQL or MongoDB), a permitted airfare data provider, and a Python-based index calculation service.
