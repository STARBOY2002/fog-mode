# Fog Mode — Winter Hacks project write-up

**Builder:** ABHISHEK NAIK  
**Background:** Third-year engineering student studying Artificial Intelligence and Data Science; graduating in 2028  
**Team:** Solo  
**Demo:** [2:33 Fog Mode demo on YouTube](https://youtu.be/HGnXXFRjBHM)  
**Repository:** [STARBOY2002/fog-mode](https://github.com/STARBOY2002/fog-mode)

## Problem and approach

In winter fog, a passenger changing trains may have a delay update but still not know whether there is enough time to reach the next platform. The hard part named in the Winter Hacks brief is deciding when an alert is useful when updates are patchy and transfer times vary.

I addressed that uncertainty with a passenger-entered planning estimate instead of a single-point prediction. The passenger enters the scheduled times, transfer time, reported delay, uncertainty range and age of the update. Fog Mode compares the remaining transfer buffer with a bounded delay range and shows how the outcome changes across that range. An older update prompts the passenger to refresh the information. A what-if check lets them try a longer platform walk or additional delay.

This is a transparent planning prompt, not a live alert system: the app has no railway feed and cannot detect missing updates on its own. The interface shows its assumptions and asks passengers to confirm current train and platform information with the railway.

## What I built

Fog Mode is a browser-based connection planner and rail atlas. It includes example journeys, regional corridor and station search, saved corridors and journeys, a platform checklist, a copyable trip summary and a calendar reminder. The interface supports English, Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi. Page-wide snow and fog effects can be switched off. Routes are planning examples, not live timetables.

The estimate calculates the scheduled gap, subtracts transfer time and compares the resulting delay tolerance with an assumed uniform delay range. The percentage is the share of that range in which the transfer fits. It is not a calibrated probability or a guarantee.

## AWS and tools

The AWS SAM template defines a Python 3.13 Lambda function and an API Gateway /risk route. I used sam build and, with Docker Desktop running, sam local start-api --port 3000 to run the function locally. The video shows the browser planner calling that local API. This uses AWS SAM locally; I have not deployed cloud resources.

Tools: Python 3.13, AWS SAM CLI, Docker Desktop with WSL 2, HTML, CSS, JavaScript, Git, GitHub and PowerShell. OpenAI Codex assisted with planning, implementation support, debugging and documentation; I integrated and reviewed the project as its solo builder. Bundled translations were machine-assisted and need native-speaker review. Photo creators and licenses are credited in the README and app.

## Demo and next steps

The [YouTube demo](https://youtu.be/HGnXXFRjBHM) shows the planner, connection scenarios, stale-update guidance, rail atlas, language options and local SAM API. The next step would be a permitted railway data source and station-specific transfer information, with timestamps and validation before use.
