# Fog Mode

Fog Mode helps a winter rail passenger reason about a connection when the first train is delayed. Enter the scheduled times, transfer time, reported delay, uncertainty and age of the update. The app explains the buffer, compares what-if scenarios and can show a later departure.

The winter effects cover the entire viewport as you scroll. Use the header toggle to turn them off. Your preference is saved on this device when browser storage is available. Reduced-motion preferences stop the weather animations.

After analyzing a connection, copy its summary or download a calendar reminder for the selected departure date. The reminder uses the calendar's local time and alerts 15 minutes before departure. The railway photo journal includes credited views from Srinagar and Howrah.

## Run with AWS SAM and Docker

Install Python 3.13, AWS SAM CLI and Docker Desktop. On Windows, start Docker Desktop with WSL 2 available. No AWS account is needed for local SAM.

From the project directory, run

```powershell
sam build
sam local start-api --port 3000
```

In a second terminal run

```powershell
python -m http.server 8080 -d web
```

Open `http://127.0.0.1:8080`. SAM uses Docker to run the Python Lambda locally. `template.yaml` defines the function and API Gateway route. The frontend calls `/risk` on port 3000.

## Run the Docker development preview

```powershell
docker compose up --build
```

Open `http://127.0.0.1:3001`. Docker maps host port 3001 to the container's port 3000. This preview runs the Python handler in a container. Use the SAM route above to demonstrate AWS SAM and API Gateway emulation. Stop the preview with `docker compose down`.

## Other previews

Run `python dev_server.py` and open `http://127.0.0.1:3000` for a Python development preview. Opening `web/index.html` directly uses a separate browser calculation and displays a local preview label. Neither route runs AWS SAM.

## Calculation and limits

The percentage is the share of an assumed uniform delay range that fits the transfer. It is not calibrated against railway data. Updates and alternate departures are entered by the traveler. Confirm the actual service and platform with the railway. The saved journey stays in browser storage on the current device.

## Winter Hacks submission

The [event rules](https://www.wemakedevs.org/aws/winter/rules) accept AWS open-source tools running locally. Show the running SAM API and the app in a video under three minutes. Submit the public repository, YouTube video and short writeup by midnight IST on December 20. See [SUBMISSION.md](SUBMISSION.md) for the writeup and demo plan. AI assistance and external assets must be credited. Amazon interview selection is separate from prizes and is subject to the eligibility terms in the rules.

## Photo credits

- [A train in India](https://commons.wikimedia.org/wiki/File:A_train_in_India.jpg) by oatsy40, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Displayed with cropping and a visual overlay.
- [A indian Train](https://commons.wikimedia.org/wiki/File:A_indian_Train.jpg) by Itsjagbir, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Displayed with cropping. The photo remains under its original license.
- [A DEMU passenger train at Srinagar Railway Station Platform](https://commons.wikimedia.org/wiki/File:A_DEMU_passenger_train_at_Srinagar_Railway_Station_Platform.jpg) by PP Yoonus, public domain. Displayed with cropping.
- [Platform 6 of Howrah Junction Railway Station, India](https://commons.wikimedia.org/wiki/File:Platform_6_of_Howrah_Junction_Railway_Station,_India.jpg) by Ravi Dwivedi, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Displayed with cropping. The photo remains under its original license.

OpenAI Codex assisted with planning, implementation and documentation.
