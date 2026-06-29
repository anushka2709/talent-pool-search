import {
  PDFDocument,
  StandardFonts,
  rgb,
  PageSizes,
} from "pdf-lib";
import type { PDFFont } from "pdf-lib";
import type { ResumeData } from "./data";

type LayoutType = "traditional" | "sidebar" | "two-column" | "minimalist" | "ats";

const ACCENT_COLORS = [
  { r: 0.18, g: 0.31, b: 0.59 },
  { r: 0.76, g: 0.27, b: 0.20 },
  { r: 0.13, g: 0.55, b: 0.45 },
  { r: 0.55, g: 0.27, b: 0.68 },
  { r: 0.20, g: 0.40, b: 0.60 },
  { r: 0.80, g: 0.50, b: 0.10 },
  { r: 0.30, g: 0.30, b: 0.30 },
  { r: 0.00, g: 0.45, b: 0.70 },
];

const LAYOUTS: LayoutType[] = [
  "traditional",
  "sidebar",
  "two-column",
  "minimalist",
  "ats",
];

function pickLayout(index: number): LayoutType {
  return LAYOUTS[index % LAYOUTS.length];
}

function pickColor(index: number) {
  return ACCENT_COLORS[index % ACCENT_COLORS.length];
}

function wrapText(text: string, maxWidth: number, fontSize: number, font: PDFFont): string[] {
  const lines: string[] = [];
  const words = text.split(" ");
  let currentLine = "";

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function drawBulletPoint(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  x: number,
  y: number,
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number,
  color: { r: number; g: number; b: number }
): number {
  const bulletX = x;
  page.drawText("•", {
    x: bulletX,
    y: y - 2,
    size: fontSize * 0.8,
    font,
    color: rgb(color.r, color.g, color.b),
  });

  const lines = wrapText(text, maxWidth - 18, fontSize, font);
  let currentY = y;
  for (const line of lines) {
    page.drawText(line, {
      x: bulletX + 14,
      y: currentY - 2,
      size: fontSize,
      font,
      color: rgb(0.15, 0.15, 0.15),
    });
    currentY -= fontSize * 1.5;
  }
  return currentY;
}

function drawSectionHeader(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  x: number,
  y: number,
  title: string,
  font: PDFFont,
  fontSize: number,
  accent: { r: number; g: number; b: number }
): number {
  page.drawText(title.toUpperCase(), {
    x,
    y: y - 3,
    size: fontSize,
    font,
    color: rgb(accent.r, accent.g, accent.b),
  });
  const lineY = y - fontSize - 6;
  page.drawLine({
    start: { x, y: lineY },
    end: { x: x + 480, y: lineY },
    thickness: 1.5,
    color: rgb(accent.r, accent.g, accent.b),
  });
  return lineY - 10;
}

export async function generateResumePDF(
  resume: ResumeData,
  index: number
): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const timesRoman = await doc.embedFont(StandardFonts.TimesRoman);
  const courier = await doc.embedFont(StandardFonts.Courier);

  const layout = pickLayout(index);
  const accent = pickColor(index);

  const pageWidth = PageSizes.A4[0];
  const pageHeight = PageSizes.A4[1];

  const page = doc.addPage(PageSizes.A4);
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;

  switch (layout) {
    case "sidebar":
      await generateSidebarLayout(page, doc, resume, helvetica, helveticaBold, timesRoman, courier, margin, contentWidth, pageHeight, accent);
      break;
    case "two-column":
      await generateTwoColumnLayout(page, doc, resume, helvetica, helveticaBold, timesRoman, courier, margin, contentWidth, pageHeight, accent);
      break;
    case "minimalist":
      await generateMinimalistLayout(page, doc, resume, helvetica, helveticaBold, timesRoman, courier, margin, contentWidth, pageHeight, accent);
      break;
    case "ats":
      await generateATSLayout(page, doc, resume, helvetica, helveticaBold, timesRoman, courier, margin, contentWidth, pageHeight, accent);
      break;
    default:
      await generateTraditionalLayout(page, doc, resume, helvetica, helveticaBold, timesRoman, courier, margin, contentWidth, pageHeight, accent);
  }

  const pdfBytes = await doc.save();
  return Buffer.from(pdfBytes);
}

async function generateTraditionalLayout(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  doc: PDFDocument,
  resume: ResumeData,
  font: PDFFont,
  boldFont: PDFFont,
  titleFont: PDFFont,
  monoFont: PDFFont,
  margin: number,
  _contentWidth: number,
  _pageHeight: number,
  accent: { r: number; g: number; b: number }
): Promise<void> {
  let y = _pageHeight - margin;

  // Name
  page.drawText(resume.fullName.toUpperCase(), {
    x: margin,
    y: y - 5,
    size: 24,
    font: boldFont,
    color: rgb(0.1, 0.1, 0.1),
  });
  y -= 32;

  // Contact
  const contactLine = `${resume.email}  |  ${resume.phone}  |  ${resume.location}`;
  const contactFontSize = 9;
  page.drawText(contactLine, {
    x: margin,
    y: y - 2,
    size: contactFontSize,
    font,
    color: rgb(0.4, 0.4, 0.4),
  });
  y -= 16;

  // LinkedIn / GitHub / Portfolio on next line
  const linksLine = `${resume.linkedIn}  |  ${resume.github}  |  ${resume.portfolio}`;
  page.drawText(linksLine, {
    x: margin,
    y: y - 2,
    size: 8,
    font,
    color: rgb(accent.r, accent.g, accent.b),
  });
  y -= 24;

  // Divider
  page.drawLine({
    start: { x: margin, y },
    end: { x: margin + 500, y },
    thickness: 2,
    color: rgb(accent.r, accent.g, accent.b),
  });
  y -= 16;

  // Summary
  y = drawSectionHeader(page, margin, y, "Professional Summary", boldFont, 11, accent);
  y -= 6;
  for (const line of wrapText(resume.professionalSummary, 480, 9, font)) {
    page.drawText(line, {
      x: margin,
      y: y - 2,
      size: 9,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
    y -= 14;
  }
  y -= 10;

  // Skills
  y = drawSectionHeader(page, margin, y, "Skills", boldFont, 11, accent);
  y -= 6;
  const skillChunks: string[] = [];
  for (let i = 0; i < resume.skills.length; i += 5) {
    skillChunks.push(resume.skills.slice(i, i + 5).join("  •  "));
  }
  for (const chunk of skillChunks) {
    page.drawText(chunk, {
      x: margin,
      y: y - 2,
      size: 9,
      font,
      color: rgb(0.2, 0.2, 0.2),
    });
    y -= 14;
  }
  y -= 10;

  // Experience
  y = drawSectionHeader(page, margin, y, "Experience", boldFont, 11, accent);
  y -= 6;
  for (const exp of resume.experience) {
    if (y < 80) {
      doc.addPage(PageSizes.A4);
      y = _pageHeight - margin;
    }
    page.drawText(exp.title, {
      x: margin,
      y: y - 2,
      size: 10,
      font: boldFont,
      color: rgb(0.15, 0.15, 0.15),
    });
    y -= 14;
    page.drawText(`${exp.company}  |  ${exp.startDate} - ${exp.endDate}`, {
      x: margin,
      y: y - 2,
      size: 9,
      font: titleFont,
      color: rgb(0.35, 0.35, 0.35),
    });
    y -= 16;
    for (const desc of exp.description) {
      if (y < 60) {
        doc.addPage(PageSizes.A4);
        y = _pageHeight - margin;
      }
      y = drawBulletPoint(page, margin + 4, y, desc, font, 9, 480, accent);
      y -= 4;
    }
    y -= 8;
  }
  y -= 6;

  // Education
  if (y < 100) {
    doc.addPage(PageSizes.A4);
    y = _pageHeight - margin;
  }
  y = drawSectionHeader(page, margin, y, "Education", boldFont, 11, accent);
  y -= 6;
  for (const edu of resume.education) {
    page.drawText(`${edu.degree} in ${edu.field}`, {
      x: margin,
      y: y - 2,
      size: 10,
      font: boldFont,
      color: rgb(0.15, 0.15, 0.15),
    });
    y -= 14;
    page.drawText(`${edu.institution}  |  ${edu.year}`, {
      x: margin,
      y: y - 2,
      size: 9,
      font,
      color: rgb(0.35, 0.35, 0.35),
    });
    y -= 18;
  }

  // Certifications
  if (resume.certifications.length > 0) {
    if (y < 80) {
      doc.addPage(PageSizes.A4);
      y = _pageHeight - margin;
    }
    y = drawSectionHeader(page, margin, y, "Certifications", boldFont, 11, accent);
    y -= 6;
    for (const cert of resume.certifications) {
      page.drawText(`${cert.name} - ${cert.issuer} (${cert.year})`, {
        x: margin + 4,
        y: y - 2,
        size: 9,
        font,
        color: rgb(0.2, 0.2, 0.2),
      });
      y -= 14;
    }
    y -= 6;
  }

  // Projects
  if (resume.projects.length > 0) {
    if (y < 100) {
      doc.addPage(PageSizes.A4);
      y = _pageHeight - margin;
    }
    y = drawSectionHeader(page, margin, y, "Projects", boldFont, 11, accent);
    y -= 6;
    for (const proj of resume.projects) {
      page.drawText(proj.name, {
        x: margin,
        y: y - 2,
        size: 10,
        font: boldFont,
        color: rgb(0.15, 0.15, 0.15),
      });
      y -= 14;
      page.drawText(`[${proj.technologies.join(", ")}]`, {
        x: margin,
        y: y - 2,
        size: 8,
        font: monoFont,
        color: rgb(accent.r, accent.g, accent.b),
      });
      y -= 14;
      for (const line of wrapText(proj.description, 470, 9, font)) {
        page.drawText(line, {
          x: margin + 4,
          y: y - 2,
          size: 9,
          font,
          color: rgb(0.2, 0.2, 0.2),
        });
        y -= 13;
      }
      y -= 6;
    }
  }
}

async function generateSidebarLayout(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  doc: PDFDocument,
  resume: ResumeData,
  font: PDFFont,
  boldFont: PDFFont,
  titleFont: PDFFont,
  monoFont: PDFFont,
  margin: number,
  _contentWidth: number,
  _pageHeight: number,
  accent: { r: number; g: number; b: number }
): Promise<void> {
  const sidebarWidth = 160;
  const sidebarColor = rgb(accent.r * 0.85, accent.g * 0.85, accent.b * 0.85);

  // Sidebar background
  page.drawRectangle({
    x: 0,
    y: 0,
    width: sidebarWidth,
    height: _pageHeight,
    color: sidebarColor,
  });

  let sy = _pageHeight - margin;

  // Name in sidebar
  const nameParts = resume.fullName.split(" ");
  page.drawText(nameParts[0], {
    x: 15,
    y: sy - 5,
    size: 18,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  sy -= 22;
  if (nameParts.length > 1) {
    page.drawText(nameParts.slice(1).join(" "), {
      x: 15,
      y: sy - 5,
      size: 18,
      font: boldFont,
      color: rgb(1, 1, 1),
    });
    sy -= 26;
  }

  // Role
  page.drawText(resume.role.replace("-", " ").toUpperCase(), {
    x: 15,
    y: sy - 2,
    size: 9,
    font: titleFont,
    color: rgb(0.9, 0.9, 0.9),
  });
  sy -= 24;

  // Contact in sidebar
  page.drawText("CONTACT", {
    x: 15,
    y: sy,
    size: 10,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  sy -= 18;
  const contactItems = [
    resume.email,
    resume.phone,
    resume.location,
    resume.linkedIn,
    resume.github,
  ];
  for (const item of contactItems) {
    const lines = wrapText(item, sidebarWidth - 30, 7, font);
    for (const line of lines) {
      page.drawText(line, {
        x: 15,
        y: sy - 2,
        size: 7,
        font,
        color: rgb(1, 1, 1),
      });
      sy -= 11;
    }
  }
  sy -= 10;

  // Skills in sidebar
  page.drawText("SKILLS", {
    x: 15,
    y: sy,
    size: 10,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  sy -= 18;
  for (const skill of resume.skills) {
    page.drawText(`• ${skill}`, {
      x: 15,
      y: sy - 2,
      size: 8,
      font,
      color: rgb(1, 1, 1),
    });
    sy -= 13;
    if (sy < 40) break;
  }

  // --- Main content ---
  let my = _pageHeight - margin;
  const mainX = sidebarWidth + 20;

  // Summary
  my = drawSectionHeader(page, mainX, my, "About", boldFont, 12, accent);
  my -= 6;
  for (const line of wrapText(resume.professionalSummary, _contentWidth - sidebarWidth - 40, 9, font)) {
    page.drawText(line, { x: mainX, y: my - 2, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
    my -= 14;
  }
  my -= 10;

  // Experience
  my = drawSectionHeader(page, mainX, my, "Experience", boldFont, 12, accent);
  my -= 6;
  for (const exp of resume.experience) {
    if (my < 80) {
      doc.addPage(PageSizes.A4);
      my = _pageHeight - margin;
    }
    page.drawText(exp.title, { x: mainX, y: my - 2, size: 10, font: boldFont, color: rgb(0.15, 0.15, 0.15) });
    my -= 14;
    page.drawText(`${exp.company} | ${exp.startDate} - ${exp.endDate}`, {
      x: mainX, y: my - 2, size: 9, font: titleFont, color: rgb(0.4, 0.4, 0.4),
    });
    my -= 16;
    for (const desc of exp.description.slice(0, 2)) {
      if (my < 60) {
        doc.addPage(PageSizes.A4);
        my = _pageHeight - margin;
      }
      my = drawBulletPoint(page, mainX, my, desc, font, 9, _contentWidth - sidebarWidth - 60, accent);
      my -= 4;
    }
    my -= 8;
  }

  // Education
  if (my < 100) {
    doc.addPage(PageSizes.A4);
    my = _pageHeight - margin;
  }
  my = drawSectionHeader(page, mainX, my, "Education", boldFont, 12, accent);
  my -= 6;
  for (const edu of resume.education) {
    page.drawText(`${edu.degree} in ${edu.field}`, { x: mainX, y: my - 2, size: 10, font: boldFont, color: rgb(0.15, 0.15, 0.15) });
    my -= 14;
    page.drawText(`${edu.institution} | ${edu.year}`, { x: mainX, y: my - 2, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
    my -= 18;
  }
}

async function generateTwoColumnLayout(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  doc: PDFDocument,
  resume: ResumeData,
  font: PDFFont,
  boldFont: PDFFont,
  titleFont: PDFFont,
  monoFont: PDFFont,
  margin: number,
  _contentWidth: number,
  _pageHeight: number,
  accent: { r: number; g: number; b: number }
): Promise<void> {
  const leftWidth = 240;
  const gap = 30;
  const rightX = margin + leftWidth + gap;

  let ly = _pageHeight - margin;
  let ry = ly;

  // Header across full width
  page.drawText(resume.fullName.toUpperCase(), {
    x: margin, y: ly - 5, size: 22, font: boldFont, color: rgb(0.1, 0.1, 0.1),
  });
  ly -= 28;
  ry = ly;

  page.drawText(`${resume.email} | ${resume.phone} | ${resume.location}`, {
    x: margin, y: ly - 2, size: 8, font, color: rgb(0.4, 0.4, 0.4),
  });
  ly -= 14;

  page.drawLine({
    start: { x: margin, y: ly },
    end: { x: margin + _contentWidth, y: ly },
    thickness: 1.5,
    color: rgb(accent.r, accent.g, accent.b),
  });
  ly -= 16;
  ry = ly;

  // Left column: Summary, Skills, Certifications
  ly = drawSectionHeader(page, margin, ly, "Summary", boldFont, 11, accent);
  ly -= 6;
  for (const line of wrapText(resume.professionalSummary, leftWidth - 10, 8, font)) {
    page.drawText(line, { x: margin, y: ly - 2, size: 8, font, color: rgb(0.2, 0.2, 0.2) });
    ly -= 12;
  }
  ly -= 8;

  ly = drawSectionHeader(page, margin, ly, "Skills", boldFont, 11, accent);
  ly -= 6;
  for (const skill of resume.skills) {
    page.drawText(`• ${skill}`, { x: margin, y: ly - 2, size: 8, font, color: rgb(0.2, 0.2, 0.2) });
    ly -= 13;
  }
  ly -= 6;

  if (resume.certifications.length > 0) {
    ly = drawSectionHeader(page, margin, ly, "Certifications", boldFont, 11, accent);
    ly -= 6;
    for (const cert of resume.certifications) {
      for (const line of wrapText(`${cert.name} (${cert.year})`, leftWidth - 10, 8, font)) {
        page.drawText(`• ${line}`, { x: margin, y: ly - 2, size: 8, font, color: rgb(0.2, 0.2, 0.2) });
        ly -= 12;
      }
    }
    ly -= 6;
  }

  // Right column: Experience
  ry = drawSectionHeader(page, rightX, ry, "Experience", boldFont, 11, accent);
  ry -= 6;
  for (const exp of resume.experience) {
    if (ry < 80) {
      doc.addPage(PageSizes.A4);
      ry = _pageHeight - margin;
    }
    page.drawText(exp.title, { x: rightX, y: ry - 2, size: 9, font: boldFont, color: rgb(0.15, 0.15, 0.15) });
    ry -= 13;
    page.drawText(`${exp.company} | ${exp.startDate} - ${exp.endDate}`, {
      x: rightX, y: ry - 2, size: 8, font: titleFont, color: rgb(0.4, 0.4, 0.4),
    });
    ry -= 14;
    for (const desc of exp.description.slice(0, 2)) {
      if (ry < 60) {
        doc.addPage(PageSizes.A4);
        ry = _pageHeight - margin;
      }
      ry = drawBulletPoint(page, rightX, ry, desc, font, 8, _contentWidth - leftWidth - gap - 20, accent);
      ry -= 3;
    }
    ry -= 6;
  }

  // Education on right if space remains
  ry -= 4;
  ry = drawSectionHeader(page, rightX, ry, "Education", boldFont, 11, accent);
  ry -= 6;
  for (const edu of resume.education) {
    page.drawText(`${edu.degree} in ${edu.field}`, { x: rightX, y: ry - 2, size: 9, font: boldFont, color: rgb(0.15, 0.15, 0.15) });
    ry -= 13;
    page.drawText(`${edu.institution} | ${edu.year}`, { x: rightX, y: ry - 2, size: 8, font, color: rgb(0.4, 0.4, 0.4) });
    ry -= 16;
  }
}

async function generateMinimalistLayout(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  doc: PDFDocument,
  resume: ResumeData,
  font: PDFFont,
  boldFont: PDFFont,
  titleFont: PDFFont,
  monoFont: PDFFont,
  margin: number,
  _contentWidth: number,
  _pageHeight: number,
  accent: { r: number; g: number; b: number }
): Promise<void> {
  let y = _pageHeight - margin - 20;

  // Large name
  page.drawText(resume.fullName, {
    x: margin, y: y - 5, size: 28, font: boldFont, color: rgb(0.08, 0.08, 0.08),
  });
  y -= 34;

  // Subtle contact
  page.drawText(`${resume.email}  /  ${resume.phone}`, {
    x: margin, y: y - 2, size: 9, font, color: rgb(0.5, 0.5, 0.5),
  });
  y -= 14;
  page.drawText(`${resume.location}  /  ${resume.linkedIn}`, {
    x: margin, y: y - 2, size: 9, font, color: rgb(0.5, 0.5, 0.5),
  });
  y -= 22;

  // Thin accent line
  page.drawLine({
    start: { x: margin, y },
    end: { x: margin + 200, y },
    thickness: 1,
    color: rgb(accent.r, accent.g, accent.b),
  });
  y -= 20;

  // Summary in italic-style
  for (const line of wrapText(resume.professionalSummary, 490, 9, font)) {
    page.drawText(line, {
      x: margin, y: y - 2, size: 9, font: titleFont, color: rgb(0.3, 0.3, 0.3),
    });
    y -= 14;
  }
  y -= 12;

  // Compact skills
  page.drawText("SKILLS", {
    x: margin, y: y, size: 8, font: boldFont, color: rgb(accent.r, accent.g, accent.b),
  });
  y -= 14;
  const skillLine = resume.skills.join("  /  ");
  for (const line of wrapText(skillLine, 490, 8, font)) {
    page.drawText(line, { x: margin, y: y - 2, size: 8, font, color: rgb(0.25, 0.25, 0.25) });
    y -= 12;
  }
  y -= 10;

  // Experience
  for (const exp of resume.experience) {
    if (y < 80) {
      doc.addPage(PageSizes.A4);
      y = _pageHeight - margin;
    }
    page.drawText(exp.title, { x: margin, y: y - 2, size: 10, font: boldFont, color: rgb(0.12, 0.12, 0.12) });
    y -= 14;
    page.drawText(`${exp.company}  |  ${exp.startDate} - ${exp.endDate}`, {
      x: margin, y: y - 2, size: 8, font, color: rgb(0.5, 0.5, 0.5),
    });
    y -= 16;
    for (const desc of exp.description.slice(0, 2)) {
      if (y < 60) {
        doc.addPage(PageSizes.A4);
        y = _pageHeight - margin;
      }
      y = drawBulletPoint(page, margin, y, desc, font, 8, 480, accent);
      y -= 3;
    }
    y -= 8;
  }
}

async function generateATSLayout(
  page: ReturnType<typeof PDFDocument.prototype.addPage>,
  doc: PDFDocument,
  resume: ResumeData,
  font: PDFFont,
  boldFont: PDFFont,
  titleFont: PDFFont,
  monoFont: PDFFont,
  margin: number,
  _contentWidth: number,
  _pageHeight: number,
  _accent: { r: number; g: number; b: number }
): Promise<void> {
  void _accent;
  let y = _pageHeight - margin;

  // Clean, single-column, no graphics, standard fonts
  page.drawText(resume.fullName.toUpperCase(), {
    x: margin, y: y - 4, size: 16, font: boldFont, color: rgb(0, 0, 0),
  });
  y -= 22;

  page.drawText(`${resume.email} | ${resume.phone} | ${resume.location}`, {
    x: margin, y: y - 2, size: 9, font, color: rgb(0.2, 0.2, 0.2),
  });
  y -= 14;

  page.drawText(`${resume.linkedIn} | ${resume.github}`, {
    x: margin, y: y - 2, size: 9, font, color: rgb(0.2, 0.2, 0.2),
  });
  y -= 20;

  // Summary
  y = drawSectionHeader(page, margin, y, "Professional Summary", boldFont, 10, { r: 0, g: 0, b: 0 });
  y -= 4;
  for (const line of wrapText(resume.professionalSummary, 490, 10, font)) {
    page.drawText(line, { x: margin, y: y - 1, size: 10, font, color: rgb(0, 0, 0) });
    y -= 14;
  }
  y -= 8;

  // Skills as comma list
  y = drawSectionHeader(page, margin, y, "Skills", boldFont, 10, { r: 0, g: 0, b: 0 });
  y -= 4;
  page.drawText(resume.skills.join(", "), {
    x: margin, y: y - 1, size: 10, font, color: rgb(0, 0, 0),
  });
  y -= 16;

  // Experience
  y = drawSectionHeader(page, margin, y, "Experience", boldFont, 10, { r: 0, g: 0, b: 0 });
  y -= 4;
  for (const exp of resume.experience) {
    if (y < 80) {
      doc.addPage(PageSizes.A4);
      y = _pageHeight - margin;
    }
    page.drawText(exp.title, { x: margin, y: y - 1, size: 11, font: boldFont, color: rgb(0, 0, 0) });
    y -= 14;
    page.drawText(`${exp.company} — ${exp.startDate} to ${exp.endDate}`, {
      x: margin, y: y - 1, size: 10, font: titleFont, color: rgb(0.2, 0.2, 0.2),
    });
    y -= 16;
    for (const desc of exp.description) {
      if (y < 60) {
        doc.addPage(PageSizes.A4);
        y = _pageHeight - margin;
      }
      y = drawBulletPoint(page, margin, y, desc, font, 10, 490, { r: 0, g: 0, b: 0 });
      y -= 3;
    }
    y -= 6;
  }

  // Education
  if (y < 100) {
    doc.addPage(PageSizes.A4);
    y = _pageHeight - margin;
  }
  y = drawSectionHeader(page, margin, y, "Education", boldFont, 10, { r: 0, g: 0, b: 0 });
  y -= 4;
  for (const edu of resume.education) {
    page.drawText(`${edu.degree} in ${edu.field}`, { x: margin, y: y - 1, size: 11, font: boldFont, color: rgb(0, 0, 0) });
    y -= 14;
    page.drawText(`${edu.institution}, ${edu.year}`, { x: margin, y: y - 1, size: 10, font, color: rgb(0.2, 0.2, 0.2) });
    y -= 16;
  }

  // Certifications
  if (resume.certifications.length > 0) {
    y = drawSectionHeader(page, margin, y, "Certifications", boldFont, 10, { r: 0, g: 0, b: 0 });
    y -= 4;
    for (const cert of resume.certifications) {
      page.drawText(`${cert.name} — ${cert.issuer} (${cert.year})`, {
        x: margin, y: y - 1, size: 10, font, color: rgb(0, 0, 0),
      });
      y -= 14;
    }
    y -= 4;
  }
}
