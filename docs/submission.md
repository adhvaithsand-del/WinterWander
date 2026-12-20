# WinterWander

**Find the winter trip everyone can agree on.**

Winter Hacks — Bharat Builds Tour · WeMakeDevs and AWS Builder Center

## The problem

Rahul wants snow. Grandma needs easy access. Dad wants to stay within budget. They’re all free for the same four days in December, and each person has a completely different shortlist.

## What we built

WinterWander ranks 14 Indian winter getaways for a whole group. Start with a shared profile or let each person rate their interests, weather preferences and travel limits. Group Conflict shows where opinions diverge. The Group Happiness Score gives the least satisfied traveller a 20% weight and applies an extra penalty for a particularly bad fit.

Every result shows costs, travel time and the trade-off. TripMate can compare places or change a preference, and the same scoring engine reranks the options. When someone suggests Bali or Switzerland, TripMate compares activities and winter temperatures to find a similar getaway in India. The group can choose a place, view a daily plan and share a snapshot.

## What to watch in the demo

Rishikesh leads with 88/100. Tell TripMate that Dad wants temperatures of at least 10°C. Only Dad’s profile changes. Rishikesh falls to fourth, and Udaipur takes first place. The family can inspect exactly what that means for Rahul.

## AWS

The working demo uses a snapshot of NOAA weather observations downloaded from the AWS Open Data Registry on Amazon S3. Udaipur’s December low comes from 91 daily records. Destinations with sparse data use seasonal estimates. The comparison feature draws on 47 international reference locations. The demo uses local language rules for TripMate. The included AWS SAM deployment connects HTTP API Gateway, Lambda, DynamoDB and optional Amazon Bedrock for broader conversational support.

## Tools and credits

We used OpenAI Codex (ChatGPT) for coding, debugging, tests and documentation, and OpenAI image generation for the Kashmir panorama. The [photo credits](credits.md) and [data guide](architecture.md) list image sources and datasets. The demo uses the Piper Lessac voice for narration.
