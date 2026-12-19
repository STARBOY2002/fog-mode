// Keep the local endpoint until the AWS API is deployed. Then paste its URL
// from the SAM deployment output, ending in /risk.
window.FOG_MODE_API_URL = ["3000", "3001"].includes(location.port)
  ? "/risk"
  : "http://127.0.0.1:3000/risk";
