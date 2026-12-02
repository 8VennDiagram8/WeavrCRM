import { jsPDF } from 'jspdf'

/** Generate a simple text-based PDF report and trigger a download. */
export function downloadReportPDF(filename: string, title: string, lines: string[]) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 48
  let y = margin

  doc.setFillColor(9, 11, 7)
  doc.rect(0, 0, pageWidth, 90, 'F')
  doc.setTextColor(198, 255, 0)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(20)
  doc.text('WeavrCRM', margin, 44)
  doc.setFontSize(11)
  doc.setTextColor(230, 240, 220)
  doc.text(title, margin, 66)

  doc.setTextColor(30, 30, 30)
  y = 120
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)

  for (const line of lines) {
    const wrapped = doc.splitTextToSize(line, pageWidth - margin * 2) as string[]
    for (const part of wrapped) {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage()
        y = margin
      }
      doc.text(part, margin, y)
      y += 15
    }
    y += 4
  }

  doc.save(filename)
}
