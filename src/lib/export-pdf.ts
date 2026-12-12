import { formatBlockTitle } from "./block-title";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { getMuscleDefinition } from "@/domain/muscle-relations";
import type { WeeklyRoutine } from "@/domain/types";

export function buildRoutineFilename(
  routine: WeeklyRoutine,
  extension: "pdf" | "xlsx"
): string {
  const { routineType, daysCount, durationMinutes } = routine.config;
  return `STRNGKB-${routineType}-${daysCount}d-${durationMinutes}m.${extension}`;
}

export function createRoutinePdfDocument(routine: WeeklyRoutine): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Industrial header strip
  doc.setFillColor(13, 14, 16);
  doc.rect(0, 0, 210, 26, "F");

  doc.setFillColor(230, 46, 45);
  doc.rect(14, 6, 12, 14, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("KB", 20, 15, { align: "center" });

  doc.setFontSize(17);
  doc.text("STRNG:KB — PLAN DE ENTRENAMIENTO", 31, 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(209, 213, 219);
  doc.text(
    `${routine.routineLabel} | ${routine.frequencyLabel} | ${routine.config.daysCount} día(s)/sem | ${routine.config.durationMinutes} min/sesión`,
    31,
    19.5
  );

  let cursorY = 33;

  if (routine.adaptationNote) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(75, 85, 99);
    const wrappedNote = doc.splitTextToSize(
      `Nota de distribución: ${routine.adaptationNote}`,
      182
    );
    doc.text(wrappedNote, 14, cursorY);
    cursorY += wrappedNote.length * 4.5 + 3;
  }

  for (const day of routine.days) {
    if (cursorY > 250) {
      doc.addPage();
      cursorY = 16;
    }

    doc.setFillColor(242, 243, 245);
    doc.rect(14, cursorY, 182, 8, "F");
    doc.setDrawColor(13, 14, 16);
    doc.line(14, cursorY, 14, cursorY + 8);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(13, 14, 16);
    doc.text(
      `${day.label.toUpperCase()} — ${day.focusTitle} (${day.totalMinutes} min)`,
      17,
      cursorY + 5.5
    );

    cursorY += 10;

    const tableRows: string[][] = [];
    for (const block of day.blocks) {
      for (const item of block.exercises) {
        const muscles = item.exercise.primaryMuscles
          .map((m) => getMuscleDefinition(m).name)
          .join(", ");
        tableRows.push([
          `${formatBlockTitle(block)} (${block.allocatedMinutes}m)`,
          item.exercise.name,
          muscles,
          `${item.sets} × ${item.repsOrTime}`,
          `${item.restSeconds}s`,
          item.exercise.cues[0] ?? item.intensityCue,
        ]);
      }
    }

    autoTable(doc, {
      startY: cursorY,
      head: [
        [
          "Bloque",
          "Ejercicio KB",
          "Músculos",
          "Series / Reps",
          "Desc.",
          "Clave Técnica",
        ],
      ],
      body: tableRows,
      theme: "grid",
      margin: { left: 14, right: 14 },
      headStyles: {
        fillColor: [230, 46, 45],
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: "bold",
      },
      bodyStyles: {
        fontSize: 7.5,
        textColor: [13, 14, 16],
        lineColor: [209, 213, 219],
        cellPadding: 2,
      },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 38, fontStyle: "bold" },
        2: { cellWidth: 26 },
        3: { cellWidth: 24 },
        4: { cellWidth: 12 },
        5: { cellWidth: 54 },
      },
    });

    const lastTable = (
      doc as unknown as { lastAutoTable?: { finalY?: number } }
    ).lastAutoTable;
    cursorY = (lastTable?.finalY ?? cursorY + 24) + 7;
  }

  return doc;
}

export function downloadRoutinePdf(routine: WeeklyRoutine): string {
  const filename = buildRoutineFilename(routine, "pdf");
  const doc = createRoutinePdfDocument(routine);
  doc.save(filename);
  return filename;
}
