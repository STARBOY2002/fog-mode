# Fog Mode

Fog Mode is an uncertainty-aware planner for winter train connections. A traveler enters train times, transfer time, a reported delay, uncertainty around that report, and how old the update is. The app explains the resulting connection estimate and warns when the update is aging or stale. An optional next departure shows the remaining transfer buffer under the same delay scenario.

Fog Mode does not claim to provide live Indian Railways data. It uses traveler-entered updates and clearly labeled scenarios; its estimate is a planning aid, not a guarantee.

## AWS architecture

- **AWS Lambda (Python 3.13)** calculates the connection risk.
- **Amazon API Gateway** exposes the `/risk` endpoint.
- The browser app can run locally while calling the deployed AWS endpoint. This keeps the first cloud deployment small and avoids paying for a separate website host.
- AWS SAM defines the Lambda and API resources in `template.yaml`.

The AWS Free plan lists Lambda and API Gateway as supported services. Account eligibility, plan limits, usage, and credit terms still apply. Do not upgrade the account or enable paid-only services for this project. Check the account plan and billing page before deploying.

## Run locally

Winter Hacks explicitly accepts AWS SAM CLI running locally. Show the SAM API and the working application in the demo. No AWS account is needed for this route.

For development while Docker is being set up, run `python dev_server.py` and open `http://127.0.0.1:3000`. This starts the same Python handler with a local web server. Use the SAM instructions below to demonstrate the AWS tool in the submission.

Prerequisites: Python 3.13, AWS SAM CLI, Docker Desktop with WSL 2, and Git.

From this folder, start the local API:

```powershell
sam build
sam local start-api --port 3000
```

In another PowerShell window, serve the browser app:

```powershell
python -m http.server 8080 -d web
```

Open `http://127.0.0.1:8080`. The local API address is set in `web/config.js`.

## Deploy the AWS API

1. Confirm the AWS account is on the **Free plan**, and review its current credits and service limits. Do not choose Upgrade or activate advanced features.
2. Install and configure AWS SAM CLI, AWS CLI credentials, and Docker Desktop with WSL 2.
3. From this folder, run `sam build`, then `sam deploy --guided`. Choose a region available to the account and accept only the resources shown in the change set: one Lambda function, one API Gateway API, and their supporting logs/permissions.
4. Copy the `RiskApi` output from the deployment. Set `window.FOG_MODE_API_URL` in `web/config.js` to that URL.
5. Serve the `web` folder locally and confirm the browser can call the AWS endpoint. The demo should show the AWS API/Lambda in use.
6. When finished, delete the SAM stack from CloudFormation so the API and its supporting resources are removed.

Never commit AWS credentials, access keys, or account-specific secrets. Keep the AWS account on the Free plan; the project does not require a paid plan. Check the live account plan and estimate before creating resources.

## Winter Hacks submission checklist

- Build and commit only work created during the event window. Keep the Git history consistent with the actual work dates.
- Use an AWS service or AWS open-source tool in the working project and show it in the demo.
- Publish a public repository, write a short explanation of the problem, build, and AWS services, and upload a public or unlisted YouTube demo under three minutes.
- Disclose the AI coding tools used in the write-up and credit any other code, data, or assets with their licenses.
- Submit through the Winter Hacks submission form before its displayed deadline. The deadline is strict.

The rules say the Amazon fast-track checks that student verification was complete before the hackathon. A project submission and fast-track eligibility are separate decisions.
