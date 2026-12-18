export function minutesFromTime(time) {
  if (!time || time === "--:--") return null;
  const [hours, minutes] = time.split(":").map(Number);
  return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : null;
}

export function minutesUntilServiceTime(time, dayOffset, startDay, now) {
  const serviceMinutes = minutesFromTime(time);
  if (serviceMinutes === null || !now) return null;

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  }).formatToParts(new Date(now));
  const part = (type) => Number(parts.find((item) => item.type === type)?.value);
  const today = new Date(Date.UTC(part("year"), part("month") - 1, part("day")));
  const serviceDate = new Date(today);
  serviceDate.setUTCDate(serviceDate.getUTCDate() - Number(startDay || 0));
  const arrivalDate = new Date(serviceDate);
  arrivalDate.setUTCDate(arrivalDate.getUTCDate() + (dayOffset || 0));
  const dayDifference = Math.round((arrivalDate - today) / 86400000);
  const currentMinutes = part("hour") * 60 + part("minute");
  return dayDifference * 1440 + serviceMinutes - currentMinutes;
}
