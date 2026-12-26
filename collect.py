name: Collect fares
on:
  schedule: [{cron: "30 0 * * 1"}]   # Mondays, about 06:00 IST
  workflow_dispatch:
permissions: {contents: write}
jobs:
  collect:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: python3 collect.py
        env: {SERPAPI_KEY: "${{ secrets.SERPAPI_KEY }}"}
      - run: |
          git config user.name fare-bot
          git config user.email fare-bot@users.noreply.github.com
          git add fares.csv data.js
          git commit -m "Fare snapshot" || exit 0
          git push
