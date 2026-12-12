export const resolutions = [
  "1S",
  "1",
  "3",
  "5",
  "15",
  "30",
  "60",
  "120",
  "180",
  "240",
  "360",
  "480",
  "720",
  "1D",
  "3D",
  "1W",
  "1M",
];

export function getSecondsFromResolution(
  resolution: (typeof resolutions)[number]
): number {
  if (resolution === "1S") {
    return 1;
  }

  if (resolution === "1D") {
    return 1440 * 60;
  } else if (resolution === "3D") {
    return 4320 * 60;
  } else if (resolution === "1W") {
    return 10080 * 60;
  } else if (resolution === "1M") {
    return 43200 * 60;
  } else {
    return +resolution * 60;
  }
}
