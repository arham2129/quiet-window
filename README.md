# Quiet Window

Why is a Railway worker still awake when the network chart looks flat? Open **index.html** locally to explore that question. No build, account, or network access required.

![Four-minute private requests across a twenty-minute observation](Preview.png)

## What the chart misses

[Railway's Serverless guide](https://docs.railway.com/deployments/serverless) describes a minimum of five minutes without outbound packets. Private traffic matters too. The [RailQL cookbook](https://docs.railway.com/observability/railql/cookbook) describes public network metrics. A developer checking only that chart could overlook a periodic call to another service.

1. Start with **Public only**. Zero visible requests leaves the quiet period unknown.
2. Include private calls. One request every four minutes breaks up the entire twenty-minute window.
3. Simulate six-minute intervals. Three gaps reach five minutes. Sampling can still miss the short periods beyond that threshold.
4. Stop the simulated recurring calls. One initial request remains. The following twenty minutes contain no recorded requests.

## Try your own data

Use **Load trace** with [trace.json](trace.json) or convert outbound request timestamps to this local format. Times are seconds from the start of observation. Supply the full observation duration, including any quiet tail.

```json
{"durationSeconds":600,"events":[{"second":20,"network":"public"},{"second":210,"network":"private"}]}
```

Only timestamps and network categories are needed. Omit payloads, addresses and credentials. The schedule controls switch back to simulated data.

The app measures gaps between observed events and includes the observation boundaries. In the sample file, the longest interval runs from second 375 to 790, or 6m 55s. Inspect periodic calls, database pools and telemetry before changing a schedule.

This independent teaching tool uses synthetic examples and a custom import format. It has no Railway integration. Request logs can miss packets. A gap cannot confirm sleep, estimate savings, or establish a platform fault.

## Browser checks

With Node.js and Google Chrome installed, run `npm install --no-save playwright` and `node check.cjs`. The checks cover five dashboard states, the exact five-minute boundary, unordered and duplicate events, failed imports and reset.
