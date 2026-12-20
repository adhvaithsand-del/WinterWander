# WinterWander

**Find the winter trip everyone can agree on.**

A winter destination planner for groups travelling in India. Built for Winter Hacks — Bharat Builds Tour, organised by WeMakeDevs in collaboration with AWS Builder Center.

![WinterWander discovery page](docs/discover.jpg)

## Run locally

Use Node.js 22.12+ and npm. The demo works without AWS credentials.

```sh
npm ci
npm run build
npm start
```

Open [localhost on port 3000](http://localhost:3000). For hot reload, use `npm run dev` instead of the build and start commands. Set PORT to use a different port. The Express server provides TripMate and shared links, so serve the app through the included server.

## Try the 100-second demo

1. Select **Try demo trip**. The family is leaving Delhi for four days in December.
2. Read **Group Conflict**. Rahul gives snow 5/5. Dad and Grandma give it 1/5.
3. Open **View match** for Rishikesh. Its group score is 88/100 and the lowest fit is 77.
4. Open **TripMate** and type “Dad doesn't want temperatures below 10°C.” Udaipur moves to first. The update applies only to Dad. Try **Undo change** to restore the original rankings.
5. Choose Udaipur, review the four-day plan, then create a seven-day trip link. Recipients need access to the running site.

![Group Conflict and ranked matches](docs/results.jpg)

## TripMate

Ask TripMate from the homepage or inside a trip. Try “Somewhere like Bali”, then “Which is cheaper?” or “Which is warmer?”. A comparison uses seasonal data for 47 overseas reference locations, plus travel themes and group fit. Only Indian destinations can be recommended or chosen. Questions about international alternatives leave the current plan untouched. The [data guide](docs/architecture.md) explains how temperatures and travel themes are compared.

## How consensus works

New trips start blank. Enter positive whole numbers for travellers and days. There is no preset upper limit on either field. Choose one shared preference profile or a separate profile for each traveller. For longer trips the daily plan is split into pages of 20 days. Each profile has ten interest ratings, preferred weather, optional temperature minimum, budget, travel time, accessibility, age-related needs and crowd preferences. Neutral interests do not count as dislikes. Differences of at least three points are highlighted, with the highest variance first. Every destination is scored by the same deterministic [engine](src/engine.js).

| Component | Group weight |
| --- | ---: |
| Average fit | 55% |
| Lowest fit | 20% |
| Winter suitability | 10% |
| Budget fit | 10% |
| Travel convenience | 5% |

The score loses another 0.38 points for every point the minimum fit falls below 50. This keeps an enthusiastic majority from drowning out one very poor fit. The results include estimated costs and temperatures, individual scores, trade-offs and a safer alternative when a similarly ranked place improves the lowest fit.

## AWS and data

- The included climate data comes from NOAA observations hosted on Amazon S3. The snapshot keeps ranking fast and reproducible offline. Missing observations use seasonal estimates.
- TripMate uses a local rules engine by default. An optional Amazon Bedrock Converse integration supports broader language requests. Model edits pass schema validation before the engine reranks.
- A single AWS SAM template deploys the site and API to Lambda behind API Gateway, with DynamoDB for expiring snapshots. Local sharing uses files under the ignored data directory. Trips and favourites stay in the browser until shared.

Read the [deployment and data guide](docs/architecture.md) for costs, permissions, privacy and limitations. Review the [project submission](docs/submission.md) and [image credits](docs/credits.md).

## Verification

```sh
npm test
npm run package:aws
```

The first runs scoring, language, HTTP validation and mocked AWS adapter tests. The second builds the deployment and exercises the Lambda handler with local API Gateway events.

For the optional browser suite, run the app and install Python Playwright and Chromium. Then run `python3 tests/browser.py`. It checks the complete planning, discovery, ranking, TripMate, choice, sharing and deletion flows at four viewport sizes. Set APP_URL to target a different test instance.

## Reproduce the AWS demo

Run `python3 scripts/check-weather.py` with curl and internet access to compare Udaipur’s December readings from Amazon S3 with the data used by the scoring engine. Run `npm run package:aws` to build the Lambda package and test it locally with API Gateway events. Neither command deploys infrastructure.
