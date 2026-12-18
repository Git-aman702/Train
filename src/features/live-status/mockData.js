export function mockLiveStatus(trainNo = "12001") {
  return {
    trainNo: String(trainNo),
    trainName: "NDLS SHATABDI",
    trainType: "SHATABDI",
    runningDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    totalDistance: 707,
    originCode: "RKMP",
    destinationCode: "NDLS",
    stationCodes: ["RKMP", "BPL", "BINA", "LAR", "VGLJ", "GWL", "MRA", "DHO", "AGC", "MTJ", "NDLS"],
    convertedAt: new Date().toISOString(),
    dataVersion: 2,
    source: "mntes",
    cached: true,
    currentStation: "Agra Cantt Jn",
    currentStationCode: "AGC",
    delayMinutes: 12,
    statusMessage: "Running 12 minutes late",
    lastUpdated: new Date().toISOString(),
    stations: [
      { seq: 1, code: "RKMP", name: "RANI KAMALAPATI", arrival: null, departure: "15:10", std: "15:10", sta: "15:10", etd: "15:10", eta: "15:10", arrivalMin: null, departureMin: 910, dayOffset: 0, arrivalDayOffset: null, haltMinutes: 0, distanceKm: 0, lat: 23.2212714, lng: 77.4383506, platform: "Platform 1", hasDeparted: true, isCurrent: false },
      { seq: 2, code: "BPL", name: "BHOPAL JN.", arrival: "15:22", departure: "15:25", std: "15:25", sta: "15:22", etd: "15:25", eta: "15:22", arrivalMin: 922, departureMin: 925, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 3, distanceKm: 6, lat: 23.2664845, lng: 77.4130845, platform: "Platform 1", hasDeparted: true, isCurrent: false },
      { seq: 3, code: "BINA", name: "BINA JN", arrival: "17:00", departure: "17:02", std: "17:02", sta: "17:00", etd: "17:02", eta: "17:00", arrivalMin: 1020, departureMin: 1022, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 2, distanceKm: 144, lat: 24.1712328, lng: 78.1851809, platform: "Platform 2", hasDeparted: true, isCurrent: false },
      { seq: 4, code: "LAR", name: "LALITPUR", arrival: "17:35", departure: "17:36", std: "17:36", sta: "17:35", etd: "17:36", eta: "17:35", arrivalMin: 1055, departureMin: 1056, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 1, distanceKm: 207, lat: 24.6878726, lng: 78.3957263, platform: "", hasDeparted: true, isCurrent: false },
      { seq: 5, code: "VGLJ", name: "VIRANGANA LAKSHMIBAI JHANSI JN", arrival: "18:40", departure: "18:45", std: "18:45", sta: "18:40", etd: "18:45", eta: "18:40", arrivalMin: 1120, departureMin: 1125, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 5, distanceKm: 296, lat: 25.4443599, lng: 78.55346469999999, platform: "Platform 3", hasDeparted: true, isCurrent: false },
      { seq: 6, code: "GWL", name: "GWALIOR JN.", arrival: "19:40", departure: "19:45", std: "19:45", sta: "19:40", etd: "19:45", eta: "19:40", arrivalMin: 1180, departureMin: 1185, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 5, distanceKm: 394, lat: 26.2162438, lng: 78.1826037, platform: "Platform 1", hasDeparted: true, isCurrent: false },
      { seq: 7, code: "MRA", name: "MORENA", arrival: "20:10", departure: "20:11", std: "20:11", sta: "20:10", etd: "20:11", eta: "20:10", arrivalMin: 1210, departureMin: 1211, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 1, distanceKm: 433, lat: 26.5013204, lng: 78.0028617, platform: "", hasDeparted: true, isCurrent: false },
      { seq: 8, code: "DHO", name: "DHAULPUR", arrival: "20:45", departure: "20:46", std: "20:46", sta: "20:45", etd: "20:46", eta: "20:45", arrivalMin: 1245, departureMin: 1246, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 1, distanceKm: 460, lat: 26.6963543, lng: 77.9059515, platform: "", hasDeparted: true, isCurrent: false },
      { seq: 9, code: "AGC", name: "AGRA CANTT JN", arrival: "21:20", departure: "21:25", std: "21:25", sta: "21:20", etd: "21:25", eta: "21:32", arrivalMin: 1280, departureMin: 1285, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 5, distanceKm: 513, lat: 27.1589527, lng: 77.9900478, platform: "Platform 1", hasDeparted: false, isCurrent: true },
      { seq: 10, code: "MTJ", name: "MATHURA JN.", arrival: "22:00", departure: "22:01", std: "22:01", sta: "22:00", etd: "22:13", eta: "22:12", arrivalMin: 1320, departureMin: 1321, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 1, distanceKm: 566, lat: 27.4801125, lng: 77.6737596, platform: "Platform 4", hasDeparted: false, isCurrent: false },
      { seq: 11, code: "NDLS", name: "NEW DELHI", arrival: "23:50", departure: null, std: "--:--", sta: "23:50", etd: "--:--", eta: "23:57", arrivalMin: 1430, departureMin: null, dayOffset: 0, arrivalDayOffset: 0, haltMinutes: 0, distanceKm: 707, lat: 28.6428915, lng: 77.2190894, platform: "Platform 2", hasDeparted: false, isCurrent: false }
    ]
  };
}
