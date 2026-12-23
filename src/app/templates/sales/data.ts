/** Sample data for the Sales CRM template. Replace with your own. */

export const team = ["Shahd Ibrahim", "Omar Haddad", "Lina Farouk", "Youssef Nabil", "Dina Samir", "Karim Adel", "Nour Mansour"];

export const kpis = [
  { label: "Revenue this month", value: 61240, format: "money", delta: 0.112, spark: [41, 44, 43, 47, 52, 55, 61] },
  { label: "Open pipeline", value: 287900, format: "money", delta: 0.064, spark: [240, 251, 248, 262, 270, 281, 288] },
  { label: "Win rate", value: 0.318, format: "pct", delta: -0.021, spark: [0.36, 0.34, 0.35, 0.33, 0.34, 0.32, 0.318] },
  { label: "Avg. deal cycle", value: 23, format: "days", delta: -0.087, spark: [29, 27, 28, 26, 25, 24, 23] },
] as const;

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const revenueLabels = months.flatMap((m) => [`${m} 1`, `${m} 15`]);
export const revenue = [33.4, 36.1, 34.8, 39.6, 42.3, 40.7, 45.9, 48.2, 47.1, 53.6, 57.3, 61.2].map((v) => Math.round(v * 1000));
export const target = [36, 36, 38, 38, 41, 41, 44, 44, 48, 48, 53, 53].map((v) => v * 1000);

export const stages = [
  { id: "lead", title: "Lead", tone: "var(--op-c2)" },
  { id: "qualified", title: "Qualified", tone: "var(--op-sky)" },
  { id: "proposal", title: "Proposal", tone: "var(--op-lemon)" },
  { id: "negotiation", title: "Negotiation", tone: "var(--op-coral)" },
  { id: "won", title: "Won", tone: "var(--op-mint)" },
];

export const pipeline = [
  { id: "c1", column: "lead", title: "Harbor Coffee", subtitle: "Inbound, webinar", value: 4800, owner: "Nour Mansour" },
  { id: "c2", column: "lead", title: "Seaside Gyms", subtitle: "Referral from Kestrel", value: 12600, owner: "Karim Adel" },
  { id: "c3", column: "qualified", title: "Bloom Dental", subtitle: "3 locations, demo Thu", value: 9300, owner: "Lina Farouk" },
  { id: "c4", column: "qualified", title: "Vela Studios", subtitle: "Needs SSO", value: 15750, owner: "Dina Samir" },
  { id: "c5", column: "proposal", title: "Northwind Clinics", subtitle: "Sent Monday", value: 18400, owner: "Shahd Ibrahim" },
  { id: "c6", column: "negotiation", title: "Atlas Freight", subtitle: "Annual terms", value: 42750, owner: "Omar Haddad" },
  { id: "c7", column: "negotiation", title: "Merit Bank", subtitle: "Security review", value: 61200, owner: "Youssef Nabil" },
  { id: "c8", column: "won", title: "Kestrel Labs", subtitle: "Signed Dec 2", value: 27100, owner: "Youssef Nabil" },
];

export const deals = [
  { id: "t1", company: "Merit Bank", owner: "Youssef Nabil", stage: "Negotiation", value: 61200, close: "2026-12-29", score: 72 },
  { id: "t2", company: "Atlas Freight", owner: "Omar Haddad", stage: "Negotiation", value: 42750, close: "2026-12-23", score: 81 },
  { id: "t3", company: "Kestrel Labs", owner: "Youssef Nabil", stage: "Won", value: 27100, close: "2026-12-02", score: 100 },
  { id: "t4", company: "Northwind Clinics", owner: "Shahd Ibrahim", stage: "Proposal", value: 18400, close: "2026-12-19", score: 64 },
  { id: "t5", company: "Vela Studios", owner: "Dina Samir", stage: "Qualified", value: 15750, close: "2027-01-14", score: 47 },
  { id: "t6", company: "Seaside Gyms", owner: "Karim Adel", stage: "Lead", value: 12600, close: "2027-01-30", score: 28 },
];

export const sources = [
  { label: "Referrals", value: 142 },
  { label: "Website", value: 118 },
  { label: "LinkedIn", value: 87 },
  { label: "Events", value: 41 },
  { label: "Cold email", value: 23 },
];

export const leaders = [
  { name: "Youssef Nabil", won: 88300, quota: 0.94 },
  { name: "Omar Haddad", won: 64150, quota: 0.81 },
  { name: "Shahd Ibrahim", won: 51900, quota: 0.73 },
  { name: "Lina Farouk", won: 37420, quota: 0.58 },
];

/** New deals created per day, last 14 days. */
export const dailyDeals = [12, 9, 14, 7, 11, 16, 13, 18, 15, 17, 10, 21, 19, 24].map((v, i) => {
  const day = 25 + i > 30 ? 25 + i - 30 : 25 + i;
  const month = 25 + i > 30 ? "Dec" : "Nov";
  return {
    label: `${day} ${month}`,
    short: String(day),
    value: v,
    details: [
      { label: "Qualified", value: Math.round(v * 0.58) },
      { label: "Won", value: Math.round(v * 0.21) },
    ],
  };
});
