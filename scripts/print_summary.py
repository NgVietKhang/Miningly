"""Render the English handout from the Study 1 inputs (ReportLab 4)."""

import argparse
import sys
from pathlib import Path

import reportlab
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, letter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

sys.dont_write_bytecode = True
from study1 import D, PRICE, RATE, read_inputs, search

SOURCE = "https://github.com/NgVietKhang/Miningly"
QUESTION = "Should we mine higher-grade ore first?"
FOREST, COPPER, INK = "#073E34", "#9A3E0B", "#152E2A"


def trials():
    schedule, params = read_inputs(Path(__file__).resolve().parents[1] / "examples")
    plans = {}
    # This handout describes a specific sample. Stop if the narrative needs revision.
    for rate, source in [(0, None), (5, 5), (10, 4)]:
        result, plans[rate] = search(schedule, {**params, RATE: D(rate)})
        best = result["best"]
        if (params[PRICE] != 8000 or best.get("fromYear") != source or
                (source and (best["toYear"] != 1 or best["tonnes"] != 600000))):
            raise ValueError(f"Review the decision at {rate}% before printing")
    return plans


def render(path, size, plans):
    width, height = size
    pdf = Canvas(str(path), pagesize=size, invariant=True, lang="en")
    pdf.setTitle(QUESTION)
    pdf.setAuthor("")
    pdf.setSubject("Miningly | An Son Copper Mine | Synthetic data")
    # Lay out a single 510 x 712 pt column within both paper sizes.
    pdf.translate((width - 510) / 2, (height - 712) / 2)

    def text(y, line, size=11, *, bold=False, x=0, right=False, color=INK):
        font = "VeraBold" if bold else "Vera"
        length = pdf.stringWidth(line, font, size)
        if length > (x if right else 510 - x):
            raise ValueError(f"Line exceeds print area: {line}")
        pdf.setFont(font, size)
        pdf.setFillColor(HexColor(color))
        draw = pdf.drawRightString if right else pdf.drawString
        draw(x, y, line)

    def rule(y):
        pdf.setStrokeColor(HexColor("#849A91"))
        pdf.setLineWidth(0.7)
        pdf.line(0, y, 510, y)

    def gain(year, rate=10):
        return plans[rate][f"{year}-1"]["npvUsd"] - plans[rate]["A"]["npvUsd"]

    project = plans[10]["4-1"]["npvUsd"]
    text(697, "Miningly", 18, bold=True, color=FOREST)
    text(698, "MINE PLANNING   /   STUDY 01", 10, bold=True, right=True, x=510)
    rule(681)
    text(656, "An Son Copper Mine · Synthetic data", 11, bold=True, color=COPPER)
    text(619, QUESTION, 22, bold=True, color=FOREST)
    text(590, "Move 600,000 tonnes of Year 4 ore to Year 1.", 15, bold=True)
    text(567, "At a 10% real discount rate and USD 8,000 per tonne of recovered copper,")
    text(551, f"this move raises pre-tax net present value (NPV) by USD {gain(4):,.2f}.")
    text(535, f"Project NPV reaches USD {project:,.2f}. Total cash flow stays the same.")

    rule(513)
    text(489, "How much does earlier cash add?", 14, bold=True, color=FOREST)
    text(470, "Gain over the original plan at 10% for three transfers of 600,000 t to Year 1", 10)
    text(445, "Source", 10, bold=True)
    text(445, "% Cu", 10, bold=True, x=109, right=True)
    text(445, "Years earlier", 10, bold=True, x=198, right=True)
    text(445, "Gain in NPV (USD)", 10, bold=True, x=510, right=True)
    for y, year in [(421, 2), (396, 4), (371, 5)]:
        grade = plans[10]["A"]["schedule"][year - 1]["cu_grade_pct"]
        top = year == 4
        text(y, f"Year {year}", bold=top)
        text(y, f"{grade:.2f}", x=109, right=True, bold=top)
        text(y, str(year - 1), x=198, right=True, bold=top)
        pdf.setFillColor(HexColor(FOREST if top else "#607B74"))
        pdf.rect(216, y - 1, 172 * float(gain(year) / gain(4)), 10, fill=1, stroke=0)
        text(y, f"{gain(year):,.2f}", x=510, right=True, bold=top)
    text(344, "Year 2 has the richest ore, but its cash arrives just one year sooner. Year 4")
    text(328, "brings USD 19.08 million forward three years at a margin of USD 31.80/t.")
    rule(306)
    text(281, "When does Year 5 win?", 14, bold=True, color=FOREST)
    text(259, f"At 10%, Year 4 beats Year 5 by USD {gain(4) - gain(5):,.2f}. Year 5 brings cash forward")
    text(243, f"four years. At 5%, that extra year gives it a USD {gain(5, 5) - gain(4, 5):,.2f} lead despite a")
    text(227, "lower margin of USD 24.60/t. At 0%, feasible moves tie. Keep the original plan.")
    text(195, "Why stop at 600,000 t?", 14, bold=True, color=FOREST)
    text(173, "Year 1 now moves 1.8 million t of ore and 3.2 million t of waste. That fills")
    text(157, "the mine and leaves 200,000 t of plant capacity. Reject a 700,000 t transfer.")
    text(141, "It exceeds the mine limit by 100,000 t. The model holds waste stripping fixed.")
    text(125, "Crews would still need to check whether they can reach the ore in Year 1.")
    rule(104)
    text(81, "Best single transfer under annual capacity limits.", 11, bold=True, color=FOREST)
    text(63, "The search compares the original plan with 20 ordered year pairs. With immediate", 10)
    text(49, "processing and constant margins, zero or the largest allowed move wins each pair.", 10)
    text(22, "Data, code and independent checks", 10, bold=True)
    text(5, SOURCE, 11, bold=True, color=COPPER)
    pdf.linkURL(SOURCE, (0, 0, pdf.stringWidth(SOURCE, "VeraBold", 11), 17), relative=True)
    pdf.save()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="Destination directory outside the repository")
    folder = parser.parse_args().output.resolve()
    if Path(__file__).resolve().parents[1] in [folder, *folder.parents]:
        parser.error("Keep the generated PDFs outside the repository")
    folder.mkdir(parents=True, exist_ok=True)
    fonts = Path(reportlab.__file__).parent / "fonts"
    for name, file in [("Vera", "Vera.ttf"), ("VeraBold", "VeraBd.ttf")]:
        pdfmetrics.registerFont(TTFont(name, str(fonts / file)))
    data = trials()
    for label, paper in [("A4", A4), ("Letter", letter)]:
        render(folder / f"Miningly-{label}.pdf", paper, data)
