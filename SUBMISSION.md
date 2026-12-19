# Fog Mode | Winter Hacks

## The problem

As a third-year Artificial Intelligence and Data Science engineering student, I wanted to work on a problem where uncertainty changes a real decision. During winter fog, a passenger changing trains may have a delay update but still be unsure whether there is enough time to reach the next platform. A single expected arrival time can hide that uncertainty.

## What I built

Fog Mode lets a passenger enter the two train times, walking time, reported delay, uncertainty and the age of the update. It calculates the available buffer and explains the result. The passenger can compare an extra walk or delay, enter a later departure, and see a suggested next step. Example journeys help first-time users get started. A journey can be saved in the current browser.

I added a searchable rail atlas with regional corridors and a station directory. A traveler can save favorite corridors, select a transfer station and enter the times from their ticket. The planner also includes a platform checklist, a copyable summary and a calendar reminder. The atlas is a curated planning guide, and actual stops vary by train.

The interface includes a language selector for Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi alongside English. The choice is saved on the device. The bundled translations are machine-assisted and need native-speaker review.

## How the calculation works

The Python handler compares the transfer buffer with a bounded, uniform delay range. The percentage describes the share of that assumed range in which the transfer fits. It is not a measured probability from railway data. Older updates trigger a reminder to confirm the information. The app does not fetch live trains or guarantee a connection.

## Where AWS fits

AWS SAM defines the Python Lambda function and API Gateway route in `template.yaml`. `sam build` produces the function artifacts. With Docker running, `sam local start-api` runs the Lambda locally and exposes the API to the browser. Winter Hacks allows AWS open-source tools on a local machine. Cloud deployment is optional and has not been performed.

## Demo plan

1. **0:00–0:20** Introduce the winter passenger and the connection problem.
2. **0:20–0:55** Load a tight transfer and explain the inputs.
3. **0:55–1:30** Show the result, suggested action and what-if comparisons.
4. **1:30–2:00** Show a stale update and a later departure.
5. **2:00–2:35** Show the SAM template and a running SAM API with Docker.
6. **2:35–2:50** Explain the assumptions and the need to confirm train times.

Record the actual SAM runtime before submitting. Upload a public or unlisted YouTube video under three minutes and check the link while signed out. Submit the public repository, video and writeup through the Winter Hacks form before midnight IST on December 20.

## Credits

OpenAI Codex assisted with planning, implementation and documentation. Train photo credits and licenses are listed in the README and in the interface.
