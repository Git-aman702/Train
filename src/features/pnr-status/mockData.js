const today = () => new Date().toISOString().slice(0, 10);

export function mockPnrStatus(pnr = "1234567890") {
  return {
    pnr: String(pnr),
    trainNo: "12002",
    trainName: "Bhopal Shatabdi Express",
    doj: today(),
    from: { code: "NDLS", time: "06:00" },
    to: { code: "BPL", time: "14:25" },
    boardingPoint: "New Delhi",
    classType: "CC",
    chartPrepared: false,
    passengers: [
      { number: 1, bookingStatus: "CNF / C2 / 32", currentStatus: "CNF / C2 / 32" },
      { number: 2, bookingStatus: "RAC 12", currentStatus: "RAC 4" }
    ]
  };
}
