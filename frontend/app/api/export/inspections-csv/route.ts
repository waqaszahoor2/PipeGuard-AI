import { NextResponse } from "next/server";

const INITIAL_RECORDS = [
  {
    id: "INS-2026-0801",
    pipe_id: "PIPE-CAL-1001",
    location: "14th St & 8th Ave SW, Calgary",
    zone: "DOWNTOWN",
    technician_name: "Tech #402 (M. Vance)",
    inspection_date: "2026-08-01",
    status: "Verified Defect",
    findings: "Severe circumferential crack detected via acoustic sensor. Pressure drop of 1.4 bar recorded.",
    evidence_summary: "Acoustic frequency anomaly at 420Hz. Visual moisture pooling on soil surface.",
    admin_notes: "Emergency work order #WO-9942 issued for immediate repair."
  },
  {
    id: "INS-2026-0728",
    pipe_id: "PIPE-CAL-1003",
    location: "Macleod Trail & 58th Ave SE, Calgary",
    zone: "GLENMORE",
    technician_name: "Tech #402 (M. Vance)",
    inspection_date: "2026-07-28",
    status: "Pending Review",
    findings: "Minor joint degradation observed. Wall thickness reduced by 15%.",
    evidence_summary: "Ultrasonic thickness gauge reading 6.8mm (original 8.0mm).",
    admin_notes: "Scheduled for Q4 preventative maintenance."
  },
  {
    id: "INS-2026-0715",
    pipe_id: "PIPE-CAL-1006",
    location: "Ogden Rd & 50th Ave SE, Calgary",
    zone: "OGDEN",
    technician_name: "Tech #309 (S. Chen)",
    inspection_date: "2026-07-15",
    status: "Work Order Issued",
    findings: "External soil corrosion around flange joint. No active pressure loss detected.",
    evidence_summary: "High soil resistivity reading near pipe exterior.",
    admin_notes: "Cathodic protection anode replacement required."
  },
  {
    id: "INS-2026-0702",
    pipe_id: "PIPE-CAL-1011",
    location: "9th Ave & 4th St SE, Calgary Downtown",
    zone: "DOWNTOWN",
    technician_name: "Tech #402 (M. Vance)",
    inspection_date: "2026-07-02",
    status: "Verified Defect",
    findings: "Aged cast iron section showing stress pitting. Micro-fracture detected under high load.",
    evidence_summary: "Hydrostatic test anomaly at 6.2 bar operating pressure.",
    admin_notes: "Priority replacement candidate for 2027 capital budget."
  }
];

export async function GET() {
  try {
    const headers = ["Inspection ID", "Pipe ID", "Location", "Zone", "Technician", "Date", "Status", "Findings", "Evidence", "Admin Notes"];
    const rows = INITIAL_RECORDS.map((r) => [
      `"${r.id}"`,
      `"${r.pipe_id}"`,
      `"${r.location}"`,
      `"${r.zone}"`,
      `"${r.technician_name}"`,
      `"${r.inspection_date}"`,
      `"${r.status}"`,
      `"${r.findings.replace(/"/g, '""')}"`,
      `"${r.evidence_summary.replace(/"/g, '""')}"`,
      `"${(r.admin_notes || "").replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="pipeguard_inspections_${new Date().toISOString().split("T")[0]}.csv"`
      }
    });
  } catch (err) {
    return new NextResponse("Failed to export inspections CSV", { status: 500 });
  }
}
