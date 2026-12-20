# Fog Mode

## Languages

Use the language selector in the header to switch between English, Hindi, Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, Malayalam and Punjabi. The choice is saved on the device when browser storage is available. The bundled translations work without a translation service during use.

Translations are machine-assisted and should be reviewed by native speakers before public deployment. Station codes remain unchanged for reference. Maintainers can refresh the static catalog with `python tools/build_translations.py`, which requires internet access and sends public interface phrases to a translation endpoint.

Fog Mode helps a winter rail passenger reason about a connection when the first train is delayed. Enter the scheduled times, transfer time, reported delay, uncertainty and age of the update. The app explains the buffer, compares what-if scenarios and can show a later departure.

The winter effects cover the entire viewport as you scroll. Use the header toggle to turn them off. Your preference is saved on this device when browser storage is available. Reduced-motion preferences stop the weather animations.

After analyzing a connection, copy its summary or download a calendar reminder for the selected departure date. The reminder uses the calendar's local time and alerts 15 minutes before departure. The railway photo journal includes credited views from Srinagar and Howrah.

## Rail atlas

Browse the curated corridors by region, station name or code. Save favorite corridors in the current browser, choose a station to open the connection planner, or search the station directory. The platform checklist is saved on this device. Corridor points are illustrative and do not represent a particular train's stops or a live timetable. Enter times from your own ticket.

Every route card shows a labeled station photograph. The source, photographer and license for each image are available under Route photo credits and licenses in the atlas and in [rail-photos.js](web/rail-photos.js). The photos are resized and cropped for display.

Station names and codes can be checked against the [Indian Railways station directory](https://indianrailways.gov.in/station_name.pdf).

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

Run the planner's automated tests from the project directory with `python -m unittest discover -s tests -v`.

The percentage is the share of an assumed uniform delay range that fits the transfer. It is not calibrated against railway data. Updates and alternate departures are entered by the traveler. Confirm the actual service and platform with the railway. The saved journey stays in browser storage on the current device.

## Winter Hacks submission

The [event rules](https://www.wemakedevs.org/aws/winter/rules) accept AWS open-source tools running locally. Show the running SAM API and the app in a video under three minutes. Submit the public repository, YouTube video and short writeup by midnight IST on December 20. See [SUBMISSION.md](SUBMISSION.md) for the writeup and demo plan. AI assistance and external assets must be credited. Amazon interview selection is separate from prizes and is subject to the eligibility terms in the rules.

## Photo credits

- [A train in India](https://commons.wikimedia.org/wiki/File:A_train_in_India.jpg) by oatsy40, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Displayed with cropping and a visual overlay.
- [A indian Train](https://commons.wikimedia.org/wiki/File:A_indian_Train.jpg) by Itsjagbir, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Displayed with cropping. The photo remains under its original license.
- [A DEMU passenger train at Srinagar Railway Station Platform](https://commons.wikimedia.org/wiki/File:A_DEMU_passenger_train_at_Srinagar_Railway_Station_Platform.jpg) by PP Yoonus, public domain. Displayed with cropping.
- [Platform 6 of Howrah Junction Railway Station, India](https://commons.wikimedia.org/wiki/File:Platform_6_of_Howrah_Junction_Railway_Station,_India.jpg) by Ravi Dwivedi, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Displayed with cropping. The photo remains under its original license.
- [A passenger train on Platform 3 of Patna Junction](https://commons.wikimedia.org/wiki/File:A_passenger_train_on_Platform_3_of_Patna_Junction.jpg) and [Kathgodam Railway Station Platform](https://commons.wikimedia.org/wiki/File:Kathgodam_Railway_Station_Platform.jpg) by Ravi Dwivedi, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Resized and displayed with cropping.
- [Mumbai CSMT railway station](https://commons.wikimedia.org/wiki/File:Mumbai_CSMT_railway_station.jpg) by Rajendra B. Aklekar and [Chennai Central Railway Station](https://commons.wikimedia.org/wiki/File:Chennai_Central_Railway_Station.jpg) by Ganesh Mohan T, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Resized and displayed with cropping. These photos remain under their original license.

OpenAI Codex assisted with planning, implementation and documentation.


## Winter Hacks submission

[Watch the 2:33 Fog Mode demo on YouTube](https://youtu.be/HGnXXFRjBHM). It shows the connection planner and the local AWS SAM API running with Docker. This project uses AWS SAM locally; it is not presented as a cloud deployment.

See [SUBMISSION.md](SUBMISSION.md) for the project write-up, student background, tools, design decisions and limitations. The [Winter Hacks rules](https://www.wemakedevs.org/aws/winter/rules) require a public repository, a YouTube demo under three minutes, a short write-up and AWS use shown in the demo.

The custom [YouTube thumbnail](Fog-Mode-YouTube-Thumbnail.jpg) uses the credited station photo below. The layout is documented in [make_youtube_thumbnail.ps1](make_youtube_thumbnail.ps1).
