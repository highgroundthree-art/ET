import secrets
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_ROW_HEIGHT_RULE, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


# Codes are generated fresh on each run and never stored in this repository.
ALPHABET = "23456789BCDFGHJKMNPQRTVWXYZ"  # no look-alike characters


def new_identifiers(count=36):
    codes = set()
    while len(codes) < count:
        codes.add("ET-" + "".join(secrets.choice(ALPHABET) for _ in range(6)))
    return list(codes)


def set_cell_margins(cell, top=70, start=90, bottom=70, end=90):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for edge, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = qn(f"w:{edge}")
        node = borders.find(tag)
        if node is None:
            node = OxmlElement(f"w:{edge}")
            borders.append(node)
        node.set(qn("w:val"), "dashed")
        node.set(qn("w:sz"), "6")
        node.set(qn("w:space"), "0")
        node.set(qn("w:color"), "777777")


def add_header(doc, page_number):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(1)
    r = p.add_run("ET Anonymous Pilot Identifiers")
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(14)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(5)
    r = p.add_run(f"Print single-sided. Cut along the dashed lines. Page {page_number} of 2.")
    r.font.name = "Times New Roman"
    r.font.size = Pt(9)


def fill_slip(cell, identifier):
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    set_cell_margins(cell)
    cell.text = ""

    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run("YOUR ET TESTING CODE")
    r.bold = True
    r.font.name = "Times New Roman"
    r.font.size = Pt(7.5)
    r.font.color.rgb = RGBColor(70, 70, 70)

    p = cell.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run(identifier)
    r.bold = True
    r.font.name = "Arial"
    r.font.size = Pt(18)

    p = cell.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.0
    r = p.add_run("Keep this code for all testing days. Do not enter personal information.")
    r.font.name = "Times New Roman"
    r.font.size = Pt(7.5)


def add_identifier_page(doc, identifiers, page_number):
    add_header(doc, page_number)
    table = doc.add_table(rows=9, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table)
    for row in table.rows:
        row.height = Inches(0.96)
        row.height_rule = WD_ROW_HEIGHT_RULE.EXACTLY
        for cell in row.cells:
            cell.width = Inches(3.7)

    for index, identifier in enumerate(identifiers):
        row = index // 2
        col = index % 2
        fill_slip(table.cell(row, col), identifier)


def main():
    identifiers = new_identifiers()

    output_dir = Path("output")
    output_dir.mkdir(exist_ok=True)
    output_path = output_dir / "ET_Anonymous_Pilot_Identifiers_36.docx"

    doc = Document()
    section = doc.sections[0]
    section.top_margin = Inches(0.42)
    section.bottom_margin = Inches(0.42)
    section.left_margin = Inches(0.5)
    section.right_margin = Inches(0.5)

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(12)

    add_identifier_page(doc, identifiers[:18], 1)
    doc.add_page_break()
    add_identifier_page(doc, identifiers[18:], 2)

    doc.core_properties.title = "ET Anonymous Pilot Identifiers"
    doc.core_properties.subject = "Thirty-six anonymous student testing codes for the ET classroom pilot"
    doc.core_properties.author = "Mr. Ellis CTE"
    doc.save(output_path)
    csv_path = output_dir / "anonymous_pilot_identifiers.csv"
    csv_path.write_text("identifier\n" + "\n".join(identifiers) + "\n")
    print(output_path.resolve())


if __name__ == "__main__":
    main()
