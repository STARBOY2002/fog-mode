// Standalone preview for opening index.html directly from disk.
function calculatePreview(v) {
  const minutes = time => {
    if (!/^\d{2}:\d{2}$/.test(time)) throw new Error("Enter valid train times.");
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };
  const arrival = minutes(v.arrivalTime);
  const gap = (minutes(v.departureTime) - arrival + 1440) % 1440;
  if (gap > 720) throw new Error("Arrival and departure must be within 12 hours of each other.");
  const transfer = Number(v.transferMinutes), delay = Number(v.reportedDelayMinutes);
  const uncertainty = Number(v.uncertaintyMinutes), age = Number(v.updateAgeMinutes);
  const tolerance = Math.max(0, gap - transfer), low = Math.max(0, delay - uncertainty), high = delay + uncertainty;
  const probability = gap < transfer ? 0 : uncertainty === 0 ? Number(delay <= tolerance) : Math.max(0, Math.min(1, (tolerance - low) / (high - low)));
  const buffer = gap - transfer - delay, worst = gap - transfer - high;
  const [status, headline] = probability >= .85 && worst >= 10 ? ["comfortable", "Your connection has room to absorb a delay."] : probability >= .6 ? ["tight", "You may make it, but the margin is narrow."] : probability >= .25 ? ["at-risk", "This connection is at risk under the delay range."] : ["unlikely", "The connection looks unlikely under this scenario."];
  const freshness = age <= 15 ? "fresh" : age <= 45 ? "aging" : "stale";
  const freshnessText = {fresh:"Update is recent (15 minutes or less).", aging:"Update is aging; confirm with the station or railway source.", stale:"Update is stale; do not rely on this estimate without a fresh check."}[freshness];
  const nextAction = freshness === "stale" ? "Get a fresh arrival update from the railway or station before choosing a connection." : ["at-risk", "unlikely"].includes(status) ? "Check the next departure and confirm its availability before changing your plan." : status === "tight" || freshness === "aging" ? "Confirm the arrival platform and refresh the delay update before transferring." : "Keep the connection in your plan and check for updates before arrival.";
  let alternative = null;
  if (v.alternativeTime) {
    const nextGap = (minutes(v.alternativeTime) - arrival + 1440) % 1440;
    if (nextGap <= gap || nextGap > 720) throw new Error("The alternative must leave after the connection and within 12 hours of arrival.");
    alternative = {departureTime:v.alternativeTime, bufferAtReportedDelayMinutes:nextGap-transfer-delay, worstCaseBufferMinutes:nextGap-transfer-high};
  }
  return {status, headline, chancePercent:Math.round(probability*100), scheduledGapMinutes:gap, transferMinutes:transfer, delayToleranceMinutes:tolerance, expectedBufferMinutes:buffer, delayRangeMinutes:[low,high], freshness, freshnessText, nextAction, alternative, method:"Uniform scenario range around the reported delay; this is not a live train prediction.", scenarios:[{label:"Reported delay",bufferMinutes:buffer},{label:"Extra 5 min to change platforms",bufferMinutes:buffer-5},{label:"Delay grows by 10 min",bufferMinutes:buffer-10}]};
}
