# Architecture and deployment

## How it runs

The React client and Express API use the same JavaScript ranking module. The client ranks on every preference change. TripMate recomputes the ranking on the server using the same trip. The assistant cannot directly set the score. Travel times, access ratings, costs and itineraries are curated planning estimates.

The browser stores trips and hearts in local storage. A shared trip is a separate snapshot, created only after **Create link**. A random UUID in the URL is the access key. Following the link saves an independent copy in the recipient’s browser. Treat links as sensitive. Names, travel needs and budgets are included. Snapshots stop opening after seven days. DynamoDB removes expired items asynchronously. Local JSON files stay in the ignored data directory until cleaned up.

## Weather source

[scripts/weather.py](../scripts/weather.py) downloads NOAA Global Surface Summary of the Day records from the [public S3 dataset](https://registry.opendata.aws/noaa-gsod/) for 2022–24. It discards missing-value markers, converts Fahrenheit to Celsius and computes monthly averages for December, January and February. The bundled [climate snapshot](../src/climate.json) contains counts and station IDs. A refresh requires Python 3 and curl.

```sh
python3 scripts/weather.py
npm test
npm run build
```

At least 25 valid observations are needed per measure. Seven destinations have usable historical data for at least one month. Other locations and missing months use month-adjusted seasonal estimates from [the catalogue](../src/data.js). A mean daily low is not a guaranteed minimum. Winter weather, prices, road closures, travel options and step-free access require current local checks.

## International comparisons

TripMate compares Indian destinations with 47 overseas reference locations. [The refresh script](../scripts/references.py) defines the station identifiers and reuses the climate pipeline. Run `python3 scripts/references.py` to refresh all means or pass individual city names. The [snapshot](../server/winter-means.json) uses the same 2022–24 window as the Indian observations. It runs locally without a network request per conversation.

The [discovery module](../server/discovery.js) matches aliases to representative locations. For example, it uses Interlaken for Switzerland and Denpasar for Bali. A broad region can have many different climates. The reply identifies its comparison location. TripMate uses the trip month if set, or a month mentioned in the conversation, defaulting to December for general discovery.

The comparison gives the most weight to matching experiences, then temperature proximity. It also considers interests in the question and the group’s score when available. Themes and special similarities such as Venice’s canals and Alleppey’s backwaters are editorial judgements. The stored temperatures are historic averages. These suggestions do not alter the Group Happiness Score or edit the trip.

The planner and API accept positive whole numbers for headcount and trip length. Individual profiles are created on demand, and daily plans page through longer stays. Very large lists of individuals remain subject to normal storage and request-size limits, including the 4 MB API body limit and DynamoDB’s 400 KB per item when cloud sharing is enabled.

## Deploy to AWS

Use Node.js 22.12 or newer, AWS SAM CLI and configured AWS credentials for an account you control. Deployment creates a public site and can incur charges. The local version requires none of these AWS credentials.

```sh
npm ci
npm run package:aws
sam validate --lint --template-file template.yaml
sam deploy --guided --template-file template.yaml --stack-name winterwander --capabilities CAPABILITY_IAM --resolve-s3
```

The package command builds the React site, bundles the Express adapter and invokes it with local HTTP API v2 events. The template points to the generated deploy directory. Keep the terminal in the project root.

The stack creates a regional API Gateway HTTP API, a Node.js Lambda serving both static content and API calls, and a pay-per-request DynamoDB table with TTL. Read the stack’s Url output to open the site. Check `/api/health` and create a share link in a second browser. For a short-lived hackathon demo, serving the small bundled images through the same Lambda avoids a separate origin. A higher traffic deployment should use a CDN.

**Optional Bedrock** — Set the ModelId stack parameter to an in-region foundation model that supports Converse and accepts direct on-demand calls in the chosen region. The role grants InvokeModel only on that model. Check model access and pricing before enabling it. For local integration testing set BEDROCK_MODEL_ID and AWS_REGION in the server environment and use the SDK credential chain. The browser sends the current trip, question and recent messages to the server. In Bedrock mode that context is sent to the model. The response is validated before preference changes are applied. Timeouts, unavailable models and malformed outputs fall back to local rules. The TripMate panel identifies replies generated by Amazon Bedrock.

**Operational limits** — The API is designed for a small demo. Its basic request limits and the template’s gateway throttling do not replace authentication or a cost cap. Use fictional names. Before opening paid model access widely, add authentication, monitoring and budget alerts. Remove the demo stack when done.

```sh
sam delete --stack-name winterwander
```
