# Fog Mode — Winter Hacks

## Project writeup

Fog Mode helps travelers making a winter train connection understand how much delay they can absorb. Fog and incomplete updates can make a tight transfer difficult to judge.

Enter the first arrival, connecting departure, transfer time, reported delay, uncertainty and age of the update. Fog Mode explains the remaining buffer, shows how the connection behaves across the entered delay range and flags old updates. An optional next departure helps travelers compare a fallback.

The calculation runs in a Python Lambda handler. AWS SAM defines the Lambda and API Gateway route in `template.yaml`. The browser sends the scenario to `/risk` and displays the result. The estimate assumes a uniform delay range and does not use live railway data.

AI assistance came from OpenAI Codex for planning, implementation and documentation. The project uses traveler-entered scenarios.

## Demo plan

1. **0:00–0:20** Introduce the traveler and the winter connection problem.
2. **0:20–0:55** Load the example and explain the arrival, transfer and delay inputs.
3. **0:55–1:30** Show the result, then change the update age to show the freshness warning.
4. **1:30–2:00** Enter a later departure and show its remaining buffer.
5. **2:00–2:35** Show the SAM template and the running SAM local API once Docker is available.
6. **2:35–2:50** Explain the scenario assumptions and where travelers should confirm train times.

Record the working SAM runtime before using this script as a finished demo. Upload the video to YouTube as public or unlisted, keep it under three minutes and check the link while signed out. Submit the repository, video and writeup through the Winter Hacks form before midnight IST on December 20.
