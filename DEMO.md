# Fog Mode demo guide

Record a video shorter than three minutes. Use the SAM version for the AWS segment. Keep the Docker preview available as a backup.

## Prepare

From the project folder, start Docker Desktop, then run in PowerShell.

```powershell
sam build
sam local start-api --port 3000
```

In a second PowerShell window, from the same folder, run

```powershell
python -m http.server 8080 -d web
```

Open http://127.0.0.1:8080. The planner sends requests to the SAM API on port 3000. If that port is already in use, stop the other local API first. Keep both terminals visible for the recording.

## Suggested narration

| Time | Show | Say |
| --- | --- | --- |
| 0:00–0:20 | Home and winter theme | A passenger changing trains in winter fog needs to know how much delay their transfer can absorb. Fog Mode helps them reason through that uncertainty. |
| 0:20–0:55 | Tight transfer, then Analyze | I enter the scheduled times, walking time and delay range. The result shows the remaining buffer and the share of the assumed delay range that fits. |
| 0:55–1:25 | Scenario comparison and fallback | I can compare a longer platform walk or a further delay, and check a later departure from my timetable. |
| 1:25–1:50 | Stale update and language selector | An old update prompts me to check with the railway. I can also switch the interface to Hindi or another supported language. |
| 1:50–2:25 | SAM template and terminal, then analyze again | AWS SAM defines the Lambda function and API Gateway route. This local SAM process invokes the function in Docker. The request appears in the terminal as I analyze the journey. |
| 2:25–2:45 | Result and limitations | This is a scenario estimate based on a uniform delay range. It does not track live trains or guarantee a connection. Passengers should confirm the service and platform. |

## Submission checklist

- Check in to Winter Hacks and confirm student verification in AWS Builder Center.
- Confirm the public repository and writeup are accessible.
- Upload the video to YouTube as public or unlisted and test the link while signed out.
- Submit the repository, video and writeup through the event form before midnight IST at the end of December 20, 2026.
