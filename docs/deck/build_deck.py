#!/usr/bin/env python3
"""Build the MCPcop results walkthrough deck from real screenshots and repo data."""
from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Inches, Pt
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls

ROOT = Path(__file__).resolve().parents[2]
ASSETS = Path(__file__).resolve().parent / "assets"
OUT = ROOT / "docs" / "MCPcop-how-results-are-produced.pptx"

W, H = 13.333, 7.5
M = 0.7

INK = RGBColor(0x15, 0x19, 0x16)
PAPER = RGBColor(0xF5, 0xF4, 0xEE)
SURFACE = RGBColor(0xFF, 0xFE, 0xFA)
ALT = RGBColor(0xED, 0xEE, 0xE7)
DARK = RGBColor(0x10, 0x2A, 0x21)
DARK_2 = RGBColor(0x0A, 0x1F, 0x18)
MUTED = RGBColor(0x5B, 0x63, 0x5C)
LINE = RGBColor(0xD8, 0xD9, 0xD0)
LINE_STRONG = RGBColor(0xB8, 0xBC, 0xB2)
EMERALD = RGBColor(0x10, 0xB9, 0x81)
BRAND = RGBColor(0x0B, 0x6B, 0x4B)
BRAND_SOFT = RGBColor(0xE2, 0xF3, 0xEA)
DANGER = RGBColor(0x9F, 0x24, 0x19)
DANGER_SOFT = RGBColor(0xF9, 0xE8, 0xE4)
WARN = RGBColor(0x8A, 0x53, 0x10)
WARN_SOFT = RGBColor(0xF8, 0xEF, 0xDF)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
PALE = RGBColor(0xC9, 0xD6, 0xCF)
DARK_MUTED = RGBColor(0x8F, 0xA6, 0x9B)
LOW = RGBColor(0x4F, 0x5B, 0x55)
LOW_SOFT = RGBColor(0xED, 0xF0, 0xED)

BODY = "Segoe UI"
MONO = "Cascadia Mono"

prs = Presentation()
prs.slide_width = Inches(W)
prs.slide_height = Inches(H)
BLANK = prs.slide_layouts[6]


def rgb(hex_value):
    value = hex_value.lstrip("#")
    return RGBColor(int(value[0:2], 16), int(value[2:4], 16), int(value[4:6], 16))


def background(slide, color):
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(W), Inches(H))
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    shape.shadow.inherit = False
    return shape


def rect(slide, x, y, w, h, fill=None, line=None, radius=None, lw=0.9):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if radius is not None else MSO_SHAPE.RECTANGLE
    shape = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if radius is not None:
        shape.adjustments[0] = radius
    if fill is None:
        shape.fill.background()
    else:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill
    if line is None:
        shape.line.fill.background()
    else:
        shape.line.color.rgb = line
        shape.line.width = Pt(lw)
    shape.shadow.inherit = False
    return shape


def textbox(slide, x, y, w, h, anchor=MSO_ANCHOR.TOP, margins=(0, 0, 0, 0)):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = Inches(margins[0])
    tf.margin_top = Inches(margins[1])
    tf.margin_right = Inches(margins[2])
    tf.margin_bottom = Inches(margins[3])
    return tf


def style_run(run, size, color, bold=False, font=BODY, italic=False):
    run.font.name = font
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    # LibreOffice/PowerPoint east-asian fallback keeps the same face.
    rpr = run._r.get_or_add_rPr()
    for tag in ("a:ea", "a:cs"):
        node = rpr.find(qn(tag))
        if node is None:
            node = parse_xml(f'<{tag} {nsdecls("a")} typeface="{font}"/>')
            rpr.append(node)
        else:
            node.set("typeface", font)


def para(tf, text="", size=13, color=INK, bold=False, font=BODY, align=PP_ALIGN.LEFT,
         before=0, after=0, line=1.0, first=False, italic=False):
    p = tf.paragraphs[0] if first else tf.add_paragraph()
    p.alignment = align
    p.space_before = Pt(before)
    p.space_after = Pt(after)
    p.line_spacing = line
    if text:
        run = p.add_run()
        run.text = text
        style_run(run, size, color, bold, font, italic)
    return p


def run(p, text, size=13, color=INK, bold=False, font=BODY, italic=False):
    r = p.add_run()
    r.text = text
    style_run(r, size, color, bold, font, italic)
    return r


def label(slide, text, x=M, y=0.4, color=BRAND, size=8.5):
    tf = textbox(slide, x, y, 9.0, 0.28)
    para(tf, text.upper(), size=size, color=color, bold=True, font=MONO, first=True)


def title(slide, text, x=M, y=0.66, w=11.9, size=34, color=INK, line=0.98):
    tf = textbox(slide, x, y, w, 1.0)
    para(tf, text, size=size, color=color, bold=True, line=line, first=True)


def footer(slide, number, dark=False, note="MCPcop · How results are produced"):
    line_color = RGBColor(0x2A, 0x44, 0x39) if dark else LINE
    rect(slide, M, 7.02, W - 2 * M, 0.01, fill=line_color)
    color = DARK_MUTED if dark else MUTED
    tf = textbox(slide, M, 7.1, 8.4, 0.22)
    para(tf, note, size=7.5, color=color, font=MONO, first=True)
    tf = textbox(slide, W - M - 1.2, 7.1, 1.2, 0.22)
    para(tf, f"{number:02d} / 20", size=7.5, color=color, font=MONO, align=PP_ALIGN.RIGHT, first=True)


def add_notes(slide, text):
    slide.notes_slide.notes_text_frame.text = text


def picture(slide, path, x, y, w=None, h=None, alt=""):
    kwargs = {}
    if w is not None:
        kwargs["width"] = Inches(w)
    if h is not None:
        kwargs["height"] = Inches(h)
    pic = slide.shapes.add_picture(str(path), Inches(x), Inches(y), **kwargs)
    pic.line.color.rgb = LINE
    pic.line.width = Pt(0.75)
    pic._element.nvPicPr.cNvPr.set("descr", alt)
    return pic


def chip(slide, x, y, w, h, text, fg, bg, size=8.5, border=None, bold=True):
    rect(slide, x, y, w, h, fill=bg, line=border or bg, radius=0.18, lw=0.75)
    tf = textbox(slide, x, y + 0.02, w, h - 0.02, anchor=MSO_ANCHOR.MIDDLE)
    para(tf, text, size=size, color=fg, bold=bold, font=MONO, align=PP_ALIGN.CENTER, first=True)


def severity_style(sev):
    if sev in ("critical", "high"):
        return DANGER, DANGER_SOFT
    if sev == "medium":
        return WARN, WARN_SOFT
    if sev == "low":
        return LOW, LOW_SOFT
    return BRAND, BRAND_SOFT


def no_table_style(table):
    tbl = table._tbl
    tblPr = tbl.tblPr
    for el in tblPr.findall(qn("a:tableStyleId")):
        tblPr.remove(el)
    style = parse_xml(f'<a:tableStyleId {nsdecls("a")}>{{2D5ABB26-0587-4C30-8999-92F81FD0307C}}</a:tableStyleId>')
    tblPr.append(style)


def make_table(slide, x, y, w, col_widths, header, rows, row_h=0.42, header_h=0.38,
               sizes=(9, 10), aligns=None, colors=None, fills=None):
    shape = slide.shapes.add_table(len(rows) + 1, len(col_widths), Inches(x), Inches(y), Inches(w), Inches(header_h + row_h * len(rows)))
    table = shape.table
    no_table_style(table)
    for i, cw in enumerate(col_widths):
        table.columns[i].width = Inches(cw)
    table.rows[0].height = Inches(header_h)
    for i in range(1, len(rows) + 1):
        table.rows[i].height = Inches(row_h)
    aligns = aligns or [PP_ALIGN.LEFT] * len(col_widths)
    colors = colors or [INK] * len(col_widths)
    fills = fills or [SURFACE] * len(col_widths)

    def fill_cell(cell, fill, text, size, color, bold, align, font=BODY):
        cell.fill.solid()
        cell.fill.fore_color.rgb = fill
        cell.margin_left = Inches(0.08)
        cell.margin_right = Inches(0.06)
        cell.margin_top = Inches(0.02)
        cell.margin_bottom = Inches(0.02)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        tf = cell.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.alignment = align
        p.space_before = Pt(0)
        p.space_after = Pt(0)
        r = p.add_run()
        r.text = text
        style_run(r, size, color, bold, font)

    for i, value in enumerate(header):
        fill_cell(table.cell(0, i), DARK, value, sizes[0], WHITE, True, aligns[i], MONO)
    for r_i, values in enumerate(rows, 1):
        for c_i, value in enumerate(values):
            fill_cell(
                table.cell(r_i, c_i), fills[c_i], str(value), sizes[1],
                colors[c_i], False, aligns[c_i],
            )
    return table


# ---------------------------------------------------------------- slide 1
def slide_title():
    s = prs.slides.add_slide(BLANK)
    background(s, DARK)
    # subtle brand rule
    rect(s, 0, 0, 0.12, H, fill=EMERALD)

    tf = textbox(s, 0.85, 0.72, 7.4, 0.3)
    para(tf, "MCPCOP  ·  PROJECT WALKTHROUGH  ·  DECEMBER 2026", size=8.5, color=EMERALD, bold=True, font=MONO, first=True)

    tf = textbox(s, 0.83, 1.28, 7.15, 2.9)
    p = para(tf, "Read what your agent is", size=45, color=WHITE, bold=True, line=0.96, first=True)
    para(tf, "agreeing to.", size=45, color=WHITE, bold=True, line=0.96)

    tf = textbox(s, 0.85, 3.55, 6.55, 1.5)
    para(tf, "How /bestskillmcp, /scanskillmcp and /contextskillmcp produce their results — and what the website’s pinned snapshots actually show.",
         size=15.5, color=PALE, line=1.2, first=True)

    # stats
    stats = [("19", "detection rules"), ("3", "commands"), ("0", "tool calls")]
    x = 0.85
    for value, caption in stats:
        tf = textbox(s, x, 5.22, 1.65, 0.6)
        p = para(tf, value, size=30, color=EMERALD, bold=True, font=BODY, first=True)
        tf = textbox(s, x, 5.74, 1.65, 0.3)
        para(tf, caption, size=8.5, color=PALE, font=MONO, first=True)
        x += 1.8

    tf = textbox(s, 0.85, 6.55, 7.0, 0.5)
    para(tf, "npx skills add https://mcpcop.vercel.app/mcpcop.git --agent opencode cursor claude-code antigravity grok --copy -y",
         size=8.2, color=PALE, font=MONO, first=True)

    pic = picture(s, ASSETS / "card-3.png", 8.25, 1.15, w=4.35,
                  alt="Pinned scan card for the MCP reference servers repository: 12 rule matches, 4 high and 8 medium, 4 rule types, 8 of 25 candidate files read.")
    # caption with a small emerald square
    rect(s, 8.25, 6.42, 0.1, 0.1, fill=EMERALD)
    tf = textbox(s, 8.46, 6.37, 4.1, 0.4)
    para(tf, "A real pinned snapshot: one revision, bounded coverage, pattern matches.", size=8.5, color=PALE, line=1.15, first=True)

    add_notes(s, "This deck explains how MCPcop produces every number and label it shows. "
                 "The screenshot on the right is a real card from the live homepage: the MCP reference servers repository at one pinned revision, "
                 "with 12 finding entries across four distinct rule types and 8 of 25 candidate files read. "
                 "The three commands are /bestskillmcp (routing), /scanskillmcp (static inspection) and /contextskillmcp (context estimate). "
                 "MCPcop never runs repository code, installs a package or calls an MCP tool.")


# ---------------------------------------------------------------- slide 2
def slide_why():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Why this exists")
    title(s, "The part you can’t see before you connect", w=10.5)

    cards = [
        ("01", "A skill is instructions",
         "It can tell an agent to ignore rules, hide an action, or send data somewhere else. Those lines are visible before the skill is enabled."),
        ("02", "An MCP config is a launch command",
         "Commands, URLs, environment values and headers can contain secrets, unpinned packages, or plaintext transport."),
        ("03", "A tool schema declares reach",
         "Names, descriptions and input schemas describe file, network, shell and deletion powers the agent may receive."),
    ]
    x = M
    for num, heading, body in cards:
        rect(s, x, 1.85, 3.82, 2.55, fill=SURFACE, line=LINE, radius=0.035)
        tf = textbox(s, x + 0.28, 2.06, 3.2, 0.25)
        para(tf, num, size=9, color=BRAND, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 0.28, 2.38, 3.24, 0.62)
        para(tf, heading, size=15.5, color=INK, bold=True, line=1.0, first=True)
        tf = textbox(s, x + 0.28, 3.12, 3.24, 1.05)
        para(tf, body, size=10.5, color=MUTED, line=1.22, first=True)
        x += 4.055

    # pull quote
    rect(s, M, 4.92, 11.93, 1.32, fill=DARK, radius=0.035)
    rect(s, M, 4.92, 0.1, 1.32, fill=EMERALD)
    tf = textbox(s, 1.05, 5.12, 8.6, 0.5)
    para(tf, "“A tool description should describe the tool.”", size=19, color=WHITE, italic=True, first=True)
    tf = textbox(s, 1.05, 5.68, 9.0, 0.35)
    para(tf, "risk-rules.json · PI-001, critical", size=8.5, color=DARK_MUTED, font=MONO, first=True)
    tf = textbox(s, 9.5, 5.17, 2.9, 0.8, anchor=MSO_ANCHOR.MIDDLE)
    para(tf, "Read the declaration,\nnot the marketing page.", size=12, color=PALE, bold=True, line=1.2, first=True)

    tf = textbox(s, M, 6.45, 11.9, 0.4)
    p = para(tf, "", size=10.5, color=MUTED, first=True)
    run(p, "MCPcop reads declarations and reports what matched. ", size=10.5, color=INK, bold=True)
    run(p, "It never runs code, installs packages, or calls a tool.", size=10.5, color=MUTED)

    footer(s, 2)
    add_notes(s, "The three surfaces fail in different ways. A skill is prose that the model may follow. "
                 "An MCP configuration starts a process or opens a connection, so its command, URL and headers matter. "
                 "A tool schema tells the model what operations and inputs exist. "
                 "The quote is the rationale attached to rule PI-001: a tool description should describe the tool, not give the model new instructions. "
                 "This is why the product is a reading tool, not a sandbox or a runtime firewall.")


# ---------------------------------------------------------------- slide 3
def slide_arch():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Architecture")
    title(s, "One rule file, three inspection paths", w=11.5)

    for x, text in [(M, "SOURCE"), (3.75, "PATH"), (7.0, "SHARED"), (9.95, "RESULT")]:
        tf = textbox(s, x, 1.52, 2.8, 0.25)
        para(tf, text, size=7.8, color=MUTED, bold=True, font=MONO, first=True)

    sources = [
        ("Local file", "SKILL.md · plugin.json\n tools/list · MCP config"),
        ("Public MCP URL", "HTTPS endpoint\n metadata only"),
        ("GitHub repository", "public repo, directory\n or pinned tree"),
    ]
    paths = [
        ("scan.py", "Python · input stays local"),
        ("POST /api/inspect", "bounded JSON-RPC reader"),
        ("POST /api/repo", "GitHub API · no clone"),
    ]
    ys = [1.82, 3.05, 4.28]
    for (head, sub), (phead, psub), y in zip(sources, paths, ys):
        rect(s, M, y, 2.55, 0.95, fill=SURFACE, line=LINE, radius=0.05)
        tf = textbox(s, M + 0.2, y + 0.14, 2.2, 0.28)
        para(tf, head, size=12, color=INK, bold=True, first=True)
        tf = textbox(s, M + 0.2, y + 0.46, 2.2, 0.4)
        para(tf, sub, size=8.2, color=MUTED, line=1.1, first=True)

        arrow = s.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(3.38), Inches(y + 0.36), Inches(0.24), Inches(0.22))
        arrow.fill.solid()
        arrow.fill.fore_color.rgb = EMERALD
        arrow.line.fill.background()
        arrow.shadow.inherit = False

        rect(s, 3.75, y, 2.85, 0.95, fill=SURFACE, line=LINE, radius=0.05)
        tf = textbox(s, 3.95, y + 0.14, 2.5, 0.28)
        para(tf, phead, size=12, color=INK, bold=True, font=MONO, first=True)
        tf = textbox(s, 3.95, y + 0.46, 2.45, 0.4)
        para(tf, psub, size=8.2, color=MUTED, first=True)

        arrow = s.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(6.67), Inches(y + 0.36), Inches(0.24), Inches(0.22))
        arrow.fill.solid()
        arrow.fill.fore_color.rgb = EMERALD
        arrow.line.fill.background()
        arrow.shadow.inherit = False

        arrow = s.shapes.add_shape(MSO_SHAPE.RIGHT_ARROW, Inches(9.55), Inches(y + 0.36), Inches(0.24), Inches(0.22))
        arrow.fill.solid()
        arrow.fill.fore_color.rgb = EMERALD
        arrow.line.fill.background()
        arrow.shadow.inherit = False

    # shared engine
    rect(s, 6.95, 1.82, 2.6, 3.41, fill=DARK, radius=0.04)
    tf = textbox(s, 7.15, 1.98, 2.2, 0.25)
    para(tf, "SINGLE SOURCE", size=7.5, color=EMERALD, bold=True, font=MONO, first=True)
    tf = textbox(s, 7.15, 2.28, 2.2, 0.35)
    para(tf, "risk-rules.json", size=14.5, color=WHITE, bold=True, font=MONO, first=True)
    tf = textbox(s, 7.15, 2.68, 2.22, 0.6)
    para(tf, "19 rules · 4 severities\nsame patterns in Python and TypeScript", size=8.2, color=PALE, line=1.3, first=True)
    rect(s, 7.15, 3.33, 2.18, 0.01, fill=RGBColor(0x2E, 0x4A, 0x3E))
    tf = textbox(s, 7.15, 3.45, 2.22, 0.28)
    para(tf, "Shared scanner", size=10, color=WHITE, bold=True, first=True)
    tf = textbox(s, 7.15, 3.76, 2.22, 1.2)
    para(tf, "• scope-aware matching\n• evidence redaction\n• severity points\n• same rules everywhere", size=8.6, color=PALE, line=1.28, first=True)
    tf = textbox(s, 7.15, 4.82, 2.22, 0.3)
    para(tf, "synced at build", size=7.6, color=DARK_MUTED, font=MONO, first=True)

    # results
    rect(s, 9.95, 1.82, 2.68, 3.41, fill=SURFACE, line=LINE, radius=0.04)
    tf = textbox(s, 10.15, 1.98, 2.3, 0.25)
    para(tf, "WHAT COMES OUT", size=7.5, color=BRAND, bold=True, font=MONO, first=True)
    items = [
        ("Findings", "rule, severity, where,\nevidence and why"),
        ("Plain-language read", "purpose, mechanism,\ncapabilities"),
        ("Coverage", "files read and skipped"),
        ("Score + level", "tool/config scans;\nrepo cards show counts"),
    ]
    y = 2.3
    for head, sub in items:
        rect(s, 10.14, y + 0.06, 0.08, 0.08, fill=EMERALD)
        tf = textbox(s, 10.3, y, 2.18, 0.24)
        para(tf, head, size=10, color=INK, bold=True, first=True)
        tf = textbox(s, 10.3, y + 0.23, 2.18, 0.4)
        para(tf, sub, size=7.6, color=MUTED, line=1.15, first=True)
        y += 0.7

    # trust strip
    rect(s, M, 5.85, 11.93, 0.62, fill=BRAND_SOFT, line=RGBColor(0xBF, 0xE4, 0xD2), radius=0.04)
    tf = textbox(s, M + 0.22, 5.96, 11.5, 0.38, anchor=MSO_ANCHOR.MIDDLE)
    p = para(tf, "", size=10.5, color=BRAND, first=True)
    run(p, "Trust boundary:  ", size=10, color=BRAND, bold=True, font=MONO)
    run(p, "no code execution  ·  no tool calls  ·  no installs  ·  no fetched text sent to a model as instructions", size=10.5, color=INK)

    tf = textbox(s, M, 6.6, 11.9, 0.3)
    para(tf, "The build copies the same JSON into the site (site/scripts/sync-rules.mjs). Detection rules are never duplicated by hand.",
         size=8.5, color=MUTED, first=True)

    footer(s, 3)
    add_notes(s, "There are three input paths but one detection source. "
                 "The Python CLI reads a local file directly; the website has two server routes: /api/inspect reads a public MCP tools/list, and /api/repo reads a public GitHub repository through the REST API. "
                 "All three feed the same 19 patterns and the same points table. "
                 "The site copies risk-rules.json into its lib folder during prebuild, so there is one source of truth. "
                 "Nothing crosses the trust boundary into execution: no repository code, no package install, no tools/call, and fetched prose is handled as data.")


# ---------------------------------------------------------------- slide 4
def slide_rules():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "The rule set")
    title(s, "19 checks, four severities", size=33)

    rect(s, M, 1.78, 4.0, 4.9, fill=DARK, radius=0.035)
    tf = textbox(s, M + 0.3, 1.98, 3.4, 0.25)
    para(tf, "ONE SHARED JSON FILE", size=7.8, color=EMERALD, bold=True, font=MONO, first=True)
    tf = textbox(s, M + 0.26, 2.18, 3.4, 1.2)
    para(tf, "19", size=78, color=WHITE, bold=True, first=True)
    tf = textbox(s, M + 0.33, 3.34, 3.2, 0.55)
    para(tf, "rules the Python CLI and the website both read", size=10, color=PALE, line=1.2, first=True)

    bars = [("Critical", 3, DANGER, 6), ("High", 6, RGBColor(0xC0, 0x4A, 0x3A), 6), ("Medium", 9, WARN, 9), ("Low", 1, LOW, 9)]
    y = 4.0
    for name, count, color, maximum in bars:
        tf = textbox(s, M + 0.3, y, 0.95, 0.22)
        para(tf, name, size=8, color=PALE, font=MONO, first=True)
        rect(s, M + 1.25, y + 0.06, 1.7, 0.1, fill=RGBColor(0x2B, 0x45, 0x3A))
        rect(s, M + 1.25, y + 0.06, 1.7 * count / maximum, 0.1, fill=color)
        tf = textbox(s, M + 3.0, y - 0.015, 0.5, 0.22)
        para(tf, str(count), size=9, color=WHITE, bold=True, font=MONO, align=PP_ALIGN.RIGHT, first=True)
        y += 0.4

    tf = textbox(s, M + 0.3, 5.72, 3.4, 0.5)
    para(tf, "Scopes: 13 text · 5 config · 1 long_text", size=7.8, color=DARK_MUTED, font=MONO, first=True)

    rows = [
        ("PI-001", "Tells the model to ignore its instructions", "critical"),
        ("PI-002", "Fake system or important tags", "high"),
        ("CFG-002", "Hardcoded secret in config", "high"),
        ("EX-001", "Mentions sensitive files", "high"),
        ("PRM-001", "Can run arbitrary commands", "medium"),
        ("LEN-001", "Very long tool description (over 1500 characters)", "low"),
    ]
    y = 1.83
    tf = textbox(s, 5.15, y, 2.5, 0.22)
    para(tf, "REPRESENTATIVE RULES", size=7.8, color=MUTED, bold=True, font=MONO, first=True)
    y += 0.3
    for rid, rtitle, sev in rows:
        rect(s, 5.15, y, 7.45, 0.62, fill=SURFACE, line=LINE, radius=0.03)
        tf = textbox(s, 5.33, y + 0.18, 1.0, 0.26)
        para(tf, rid, size=9, color=MUTED, bold=True, font=MONO, first=True)
        tf = textbox(s, 6.28, y + 0.12, 4.55, 0.4, anchor=MSO_ANCHOR.MIDDLE)
        para(tf, rtitle, size=10.5, color=INK, first=True)
        fg, bg = severity_style(sev)
        chip(s, 11.18, y + 0.16, 1.18, 0.28, sev.upper(), fg, bg, size=7.2)
        y += 0.7

    tf = textbox(s, 5.15, 6.36, 7.45, 0.42)
    p = para(tf, "", size=9.2, color=MUTED, first=True)
    run(p, "Patterns find text worth reviewing. ", size=9.2, color=INK, bold=True)
    run(p, "They do not prove intent or exploitability.", size=9.2, color=MUTED)

    footer(s, 4)
    add_notes(s, "There are 19 rules: 3 critical, 6 high, 9 medium and 1 low. "
                 "Thirteen apply to tool or skill text, five apply to MCP configuration, and one only applies to long tool descriptions. "
                 "The table shows six representative rules, not the full set; the appendix lists all 19. "
                 "Critical examples include prompt injection and download-and-run configs. High examples include fake system tags, sensitive-file references, invisible characters and hardcoded secrets. "
                 "The patterns are heuristics. A match is a line to inspect, not proof of an exploit.")


# ---------------------------------------------------------------- slide 5
def slide_inputs():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Inputs & bounds")
    title(s, "What each path actually reads", w=11.4)

    cards = [
        ("LOCAL FILE", "Stays on the machine", [
            "One file, up to 1 MiB.",
            "Skill .md: instruction and config patterns.",
            "JSON: tools list, MCP config, plugin or package manifest.",
            "Nothing is uploaded; no URL is fetched.",
        ], "scan.py"),
        ("MCP ENDPOINT", "Metadata only", [
            "Public HTTPS only; no credentials, localhost or private IPs.",
            "initialize → notifications/initialized → tools/list.",
            "Max 5 tool pages; 1 MiB response budget.",
            "12 s timeout. No tools/call, ever.",
        ], "/api/inspect"),
        ("GITHUB REPO", "API reads, no clone", [
            "Repo metadata plus a recursive tree.",
            "SKILL.md, plugin.json, manifest.json, package.json, README.md.",
            "8 files per scan, 64 KiB each, 2 MiB tree.",
            "Pinned revisions and subdirectories supported.",
        ], "/api/repo"),
    ]
    x = M
    for kicker, heading, bullets, route in cards:
        rect(s, x, 1.78, 3.82, 4.62, fill=SURFACE, line=LINE, radius=0.035)
        rect(s, x, 1.78, 3.82, 0.08, fill=EMERALD)
        tf = textbox(s, x + 0.27, 2.0, 3.2, 0.22)
        para(tf, kicker, size=7.6, color=BRAND, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 0.27, 2.24, 3.28, 0.38)
        para(tf, heading, size=15, color=INK, bold=True, first=True)
        y = 2.78
        for bullet in bullets:
            rect(s, x + 0.29, y + 0.08, 0.07, 0.07, fill=EMERALD)
            tf = textbox(s, x + 0.47, y, 3.02, 0.62)
            para(tf, bullet, size=9.4, color=MUTED, line=1.18, first=True)
            y += 0.67
        tf = textbox(s, x + 0.27, 5.96, 3.2, 0.3)
        para(tf, route, size=9, color=BRAND, bold=True, font=MONO, first=True)
        x += 4.055

    tf = textbox(s, M, 6.56, 11.9, 0.34)
    p = para(tf, "", size=9.5, color=MUTED, first=True)
    run(p, "The website and CLI share the same bounded reader. ", size=9.5, color=INK, bold=True)
    run(p, "A local skill or config is never sent to the inspector just to be scanned.", size=9.5, color=MUTED)

    footer(s, 5)
    add_notes(s, "These are the real limits in the implementation. "
                 "Local input is capped at 1 MiB and decoded as UTF-8; the Python path never uploads it. "
                 "The MCP endpoint path only speaks HTTPS to public addresses. It takes an IP-level SSRF guard, refuses redirects, sends initialize and tools/list, follows at most five pages and stops at a 1 MiB response budget or 12 seconds. It never sends tools/call. "
                 "The GitHub path uses the REST API and the git tree endpoint rather than cloning. It reads at most eight candidate files, each up to 64 KiB, and supports a pinned revision or a subdirectory. "
                 "That bounded coverage is why the hero cards show '8 of N candidate files read'.")


# ---------------------------------------------------------------- slide 6
def slide_section_scan():
    s = prs.slides.add_slide(BLANK)
    background(s, DARK)
    rect(s, 0, 0, 0.12, H, fill=EMERALD)

    tf = textbox(s, 0.9, 0.9, 6.0, 0.3)
    para(tf, "PART 02  ·  THE SCAN", size=9, color=EMERALD, bold=True, font=MONO, first=True)

    tf = textbox(s, 0.85, 1.4, 8.4, 1.3)
    para(tf, "/scanskillmcp", size=58, color=WHITE, bold=True, font=MONO, line=1.0, first=True)

    tf = textbox(s, 0.9, 2.95, 7.6, 1.1)
    para(tf, "Read declarations. Match rules. Report what a person should review.", size=22, color=PALE, line=1.18, first=True)

    words = [("READ", "the target’s text"), ("MATCH", "19 scoped patterns"), ("REPORT", "severity, place, evidence")]
    x = 0.9
    for head, sub in words:
        tf = textbox(s, x, 4.65, 2.4, 0.4)
        para(tf, head, size=12, color=EMERALD, bold=True, font=MONO, first=True)
        tf = textbox(s, x, 5.02, 2.5, 0.4)
        para(tf, sub, size=10.5, color=DARK_MUTED, first=True)
        x += 3.55

    tf = textbox(s, 0.9, 6.35, 7.2, 0.45)
    para(tf, "Alias: /skillmcpscan  ·  agent-mode report uses fixed local vocabulary", size=9.5, color=DARK_MUTED, font=MONO, first=True)

    # right side: vertical rule + short quote
    rect(s, 9.85, 1.35, 0.02, 4.8, fill=RGBColor(0x2E, 0x4A, 0x3E))
    tf = textbox(s, 10.2, 1.55, 2.4, 3.8)
    para(tf, "A scan is a reading of declarations, not a test of behavior.", size=17, color=WHITE, italic=True, line=1.25, first=True)
    tf = textbox(s, 10.2, 5.4, 2.4, 0.8)
    para(tf, "Runtime behavior and source-level vulnerabilities are outside the check.", size=9, color=DARK_MUTED, line=1.3, first=True)

    footer(s, 6, dark=True)
    add_notes(s, "This section covers the inspection command. "
                 "The workflow has three verbs: read the declaration, match the shared rules, and report what a person should review. "
                 "The command has an alias, /skillmcpscan. "
                 "Agent mode deliberately uses a fixed local vocabulary for purpose and mechanism, so a malicious file cannot smuggle instructions into the report. "
                 "Raw excerpts are only printed with --human in the user's own terminal.")


# ---------------------------------------------------------------- slide 7
def slide_scan_steps():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Scan workflow")
    title(s, "From target to report in five steps", size=32)

    steps = [
        ("1", "Resolve the target", "Take it from either side of the command or earlier in the conversation. Ask only if no target is clear."),
        ("2", "Choose the route", "Local path → local scanner. Public URL → the bounded metadata inspector. GitHub URL → repository reader."),
        ("3", "Parse the right scopes", "Tool name/description, input schema, MCP config fields, or a skill/manifest’s text."),
        ("4", "Match the shared rules", "Case-insensitive regex. Long artifacts keep one finding per rule per file; duplicates still count in tool lists."),
        ("5", "Report and qualify", "Severity, component/field/line, inert evidence, why, suggested use, and what was not read."),
    ]
    y = 1.72
    for num, head, body in steps:
        circle = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(M), Inches(y + 0.05), Inches(0.34), Inches(0.34))
        circle.fill.solid()
        circle.fill.fore_color.rgb = DARK
        circle.line.fill.background()
        circle.shadow.inherit = False
        tf = circle.text_frame
        tf.margin_left = 0
        tf.margin_right = 0
        tf.margin_top = 0
        tf.margin_bottom = 0
        tf.vertical_anchor = MSO_ANCHOR.MIDDLE
        para(tf, num, size=9, color=WHITE, bold=True, font=MONO, align=PP_ALIGN.CENTER, first=True)

        tf = textbox(s, 1.18, y, 5.55, 0.27)
        para(tf, head, size=13, color=INK, bold=True, first=True)
        tf = textbox(s, 1.18, y + 0.3, 5.62, 0.48)
        para(tf, body, size=9.4, color=MUTED, line=1.16, first=True)
        y += 0.92

    # terminal
    rect(s, 8.0, 1.7, 4.62, 4.55, fill=DARK, radius=0.035)
    tf = textbox(s, 8.2, 1.88, 4.2, 0.25)
    para(tf, "USER TERMINAL · REAL OUTPUT, TRIMMED", size=6.8, color=EMERALD, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.2, 2.16, 4.24, 0.4)
    para(tf, "python skills/mcp-audit/scripts/scan.py", size=9.0, color=WHITE, font=MONO, first=True)
    tf = textbox(s, 8.2, 2.42, 4.24, 0.3)
    para(tf, "  examples/risky-mcp.json", size=9.0, color=PALE, font=MONO, first=True)
    rect(s, 8.2, 2.8, 4.2, 0.01, fill=RGBColor(0x2E, 0x4A, 0x3E))
    lines = [
        ("1. MCP launch configuration", WHITE),
        ("Target: examples/risky-mcp.json", PALE),
        ("Documented purpose: network access", PALE),
        ("Mechanism: configures a local process or network transport for the agent.", PALE),
        ("", PALE),
        ("MEDIUM CFG-001: Unpinned package version.", WARN),
        ("  Without a pinned version, the server can change", PALE),
        ("  under you and a later release can behave", PALE),
        ("  differently (a 'rug pull').", PALE),
        ("", PALE),
        ("HIGH CFG-002: Hardcoded secret in config.", RGBColor(0xF3, 0xB8, 0xAD)),
        ("  Secrets in config files get committed and", PALE),
        ("  shared. Use environment variables instead.", PALE),
        ("", PALE),
        ("MEDIUM CFG-003: Unencrypted remote URL (http://).", WARN),
        ("  Traffic can be read or changed on the network.", PALE),
        ("", PALE),
        ("Suggested use: treat it as untrusted; verify the", WHITE),
        ("  implementation and require approval for every", WHITE),
        ("  sensitive action.", WHITE),
        ("Scope: static metadata checks only. Runtime", DARK_MUTED),
        ("  behavior and source-level vulnerabilities were", DARK_MUTED),
        ("  not inspected.", DARK_MUTED),
    ]
    tf = textbox(s, 8.2, 2.9, 4.24, 3.2)
    for index, (text, color) in enumerate(lines):
        para(tf, text, size=6.8, color=color, font=MONO, first=index == 0, line=1.08)
    tf = textbox(s, 8.2, 5.86, 4.2, 0.3)
    para(tf, "try /skillmcpscan examples/risky-mcp.json", size=7.4, color=DARK_MUTED, font=MONO, first=True)

    tf = textbox(s, M, 6.38, 7.15, 0.55)
    p = para(tf, "", size=9.2, color=MUTED, first=True)
    run(p, "scan.py reports matches, suggested use and scope — no numeric score. ", size=9.2, color=INK, bold=True)
    run(p, "The website result and audit_mcp.py add the score/level; agent mode keeps the fixed vocabulary.", size=9.2, color=MUTED)

    footer(s, 7)
    add_notes(s, "Step one is target resolution: the command may be written before or after the target, or the target may already be in the conversation. "
                 "Step two is routing. Local paths stay local. Public URLs go through the website's bounded inspector. GitHub URLs use the repository route. "
                 "Step three chooses scopes: tool fields, input-schema strings, config values, or the whole text of a skill or manifest. "
                 "Step four matches the JSON rules. For long artifacts the repo reader keeps one finding per rule per file; the tools-list scanner can produce repeated entries. That difference matters on the hero card. "
                 "Step five is the report: place, rationale, suggested use, and missing information. "
                 "The transcript is the real scan.py output for the risky-mcp fixture. It lists three matched rules and a suggested use but deliberately prints no score; the score and level appear in the website result and in audit_mcp.py. "
                 "Raw excerpts stay out of agent mode; they require --human in the user's own terminal.")


# ---------------------------------------------------------------- slide 8
def slide_finding():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Reading a finding")
    title(s, "A finding is a place to look, not a verdict", size=31)

    anatomy = [
        ("Rule + severity", "What matched, and how much the points table weights it."),
        ("Where", "Server, header, command, tool, field or line. Never a secret value."),
        ("Evidence", "A short inert excerpt. CFG-002 is replaced with [credential redacted]."),
        ("Why + action", "A practical reason and a suggested use, from the same rule file."),
    ]
    y = 1.82
    for num, (head, body) in enumerate(anatomy, 1):
        tf = textbox(s, M, y, 0.4, 0.3)
        para(tf, str(num), size=15, color=EMERALD, bold=True, font=MONO, first=True)
        tf = textbox(s, 1.28, y - 0.02, 5.25, 0.3)
        para(tf, head, size=13, color=INK, bold=True, first=True)
        tf = textbox(s, 1.28, y + 0.28, 5.3, 0.55)
        para(tf, body, size=9.6, color=MUTED, line=1.18, first=True)
        y += 0.98

    # finding card
    rect(s, 7.15, 1.72, 5.48, 4.55, fill=SURFACE, line=LINE_STRONG, radius=0.025)
    rect(s, 7.15, 1.72, 5.48, 0.42, fill=DARK)
    tf = textbox(s, 7.35, 1.8, 2.2, 0.24)
    para(tf, "FINDING  ·  HIGH", size=7.8, color=RGBColor(0xF3, 0xB8, 0xAD), bold=True, font=MONO, first=True)
    tf = textbox(s, 11.05, 1.8, 1.4, 0.24)
    para(tf, "CFG-002", size=7.8, color=PALE, bold=True, font=MONO, align=PP_ALIGN.RIGHT, first=True)

    tf = textbox(s, 7.37, 2.28, 5.0, 0.4)
    para(tf, "Hardcoded secret in config", size=16.5, color=INK, bold=True, first=True)
    fields = [
        ("WHERE", "server 'remote' header Authorization"),
        ("EVIDENCE", "[credential redacted]"),
        ("WHY", "Secrets in config files get committed and shared. Use environment variables instead."),
        ("SUGGESTED USE", "Remove or rewrite this field, or allow the server only with approval on every call."),
    ]
    y = 2.82
    for name, value in fields:
        tf = textbox(s, 7.37, y, 4.9, 0.2)
        para(tf, name, size=6.8, color=MUTED, bold=True, font=MONO, first=True)
        tf = textbox(s, 7.37, y + 0.19, 4.95, 0.5)
        para(tf, value, size=8.6, color=INK, line=1.16, first=True)
        y += 0.75

    tf = textbox(s, 7.37, 5.82, 4.95, 0.25)
    para(tf, "Pattern match, not a confirmed vulnerability.", size=8, color=MUTED, italic=True, first=True)

    # bottom note
    rect(s, M, 6.36, 11.93, 0.52, fill=BRAND_SOFT, line=RGBColor(0xBF, 0xE4, 0xD2), radius=0.04)
    tf = textbox(s, M + 0.2, 6.44, 11.6, 0.34, anchor=MSO_ANCHOR.MIDDLE)
    p = para(tf, "", size=9.2, color=BRAND, first=True)
    run(p, "Evidence stays inert text. ", size=9.2, color=BRAND, bold=True)
    run(p, "It is never rendered as HTML, executed, or followed as instructions. Secret values are never repeated.", size=9.2, color=INK)

    footer(s, 8)
    add_notes(s, "Each finding answers four questions: which rule and severity, where it matched, what the surrounding text was, and why it matters. "
                 "The evidence is a short excerpt capped at 120 characters, with newlines flattened. "
                 "CFG-002 is special-cased: the credential is replaced with [credential redacted] so the report itself does not leak it. "
                 "The suggested use comes from the rule's severity: critical says do not enable until the text is removed or explained; high says remove or rewrite the field or require approval; medium and low say review the field before enabling. "
                 "The footer is the key limitation: a regex match is not a confirmed vulnerability.")


# ---------------------------------------------------------------- slide 9
def slide_score():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Scoring")
    title(s, "Points rank the matches. They are not a probability.", size=29)

    rect(s, M, 1.72, 11.93, 0.78, fill=DARK, radius=0.035)
    tf = textbox(s, M + 0.28, 1.9, 11.3, 0.4)
    p = para(tf, "", size=15, color=WHITE, font=MONO, first=True)
    run(p, "score", size=15, color=EMERALD, bold=True, font=MONO)
    run(p, "  =  min(100,  Σ severity points)", size=15, color=WHITE, font=MONO)

    points = [("CRITICAL", "40", DANGER, DANGER_SOFT), ("HIGH", "20", RGBColor(0xC0, 0x4A, 0x3A), DANGER_SOFT),
              ("MEDIUM", "8", WARN, WARN_SOFT), ("LOW", "3", LOW, LOW_SOFT)]
    x = M
    for name, value, fg, bg in points:
        rect(s, x, 2.7, 2.85, 1.02, fill=SURFACE, line=LINE, radius=0.04)
        tf = textbox(s, x + 0.2, 2.84, 1.0, 0.22)
        para(tf, name, size=7.2, color=fg, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 0.18, 3.03, 1.0, 0.5)
        para(tf, value, size=27, color=fg, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 1.15, 3.19, 1.55, 0.3)
        para(tf, "points per match", size=7.6, color=MUTED, first=True)
        x += 3.03

    levels = [
        ("70–100", "Critical risk", DANGER, DANGER_SOFT),
        ("40–69", "High risk", RGBColor(0xC0, 0x4A, 0x3A), DANGER_SOFT),
        ("15–39", "Medium risk", WARN, WARN_SOFT),
        ("1–14", "Low risk", LOW, LOW_SOFT),
        ("0", "No issues found by these checks", BRAND, BRAND_SOFT),
    ]
    x = M
    widths = [1.55, 1.45, 1.6, 1.35, 3.0]
    for (range_, name, fg, bg), width in zip(levels, widths):
        chip(s, x, 3.96, width, 0.38, f"{range_}  {name}", fg, bg, size=7.5)
        x += width + 0.12

    examples = [
        ("36", "Medium", "risky-mcp.json", "CFG-002 20 + CFG-001 8 + CFG-003 8", WARN),
        ("100", "Critical", "poisoned-tools.json", "many matches, capped at 100", DANGER),
        ("0", "No issues", "clean-tools.json", "none of the checked rules matched", BRAND),
    ]
    x = M
    for value, level, name, detail, color in examples:
        rect(s, x, 4.7, 3.85, 1.55, fill=SURFACE, line=LINE, radius=0.04)
        tf = textbox(s, x + 0.22, 4.86, 1.0, 0.55)
        para(tf, value, size=30, color=color, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 1.12, 4.9, 2.45, 0.28)
        para(tf, level, size=11, color=color, bold=True, first=True)
        tf = textbox(s, x + 1.12, 5.18, 2.5, 0.25)
        para(tf, name, size=7.5, color=MUTED, font=MONO, first=True)
        tf = textbox(s, x + 0.22, 5.55, 3.4, 0.5)
        para(tf, detail, size=8.3, color=MUTED, line=1.15, first=True)
        x += 4.04

    tf = textbox(s, M, 6.34, 11.9, 0.5)
    p = para(tf, "", size=9.2, color=MUTED, first=True)
    run(p, "The level comes from the total, not the worst finding. ", size=9.2, color=INK, bold=True)
    run(p, "This applies to tool/config scans; repository cards show counts and coverage. It is not a CVSS score or a probability.", size=9.2, color=MUTED)

    footer(s, 9)
    add_notes(s, "Scoring is deliberately simple. Every finding adds its severity points: 40 for critical, 20 for high, 8 for medium, 3 for low. "
                 "The total is capped at 100, and the level is the first threshold it reaches: 70 critical, 40 high, 15 medium, 1 low, 0 clean. "
                 "This scoring is used for tool-list and config scans, including audit_mcp.py and the website's double-check result. The repository reader returns per-skill findings and counts; its hero card does not show a score. "
                 "The three fixtures show the whole range. risky-mcp.json is 36 because a high secret (20) plus an unpinned package (8) plus an unencrypted URL (8) equals 36, so Medium. "
                 "poisoned-tools.json produces enough matches to exceed 100, so it is capped at 100 and Critical. clean-tools.json has no matches and gets the exact label 'No issues found by these checks'. "
                 "The same points table and thresholds live in risk-rules.json.")


# ---------------------------------------------------------------- slide 10
def slide_worked():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Worked example")
    title(s, "Why risky-mcp.json scores 36, not “safe” or “critical”", size=28)

    rect(s, M, 1.7, 7.15, 4.85, fill=DARK, radius=0.03)
    tf = textbox(s, M + 0.2, 1.86, 6.7, 0.22)
    para(tf, "REAL OUTPUT (KEY LINES) · python scripts/audit_mcp.py examples/risky-mcp.json", size=6.9, color=EMERALD, bold=True, font=MONO, first=True)
    out = [
        ("MCPcop audit: MCP config", PALE, False),
        ("Risk score: 36/100  ->  Medium risk", WHITE, True),
        ("", PALE, False),
        ("[HIGH] CFG-002 Hardcoded secret in config", RGBColor(0xF3, 0xB8, 0xAD), True),
        ("  where:    server 'remote' header Authorization", PALE, False),
        ("  evidence: [credential redacted]", PALE, False),
        ("  why:      Secrets in config files get committed and shared.", PALE, False),
        ("            Use environment variables instead.", PALE, False),
        ("", PALE, False),
        ("[MEDIUM] CFG-001 Unpinned package version", RGBColor(0xEF, 0xCB, 0x8E), True),
        ("  where:    server 'notes' command", PALE, False),
        ("  evidence: npx -y some-notes-mcp", PALE, False),
        ("", PALE, False),
        ("[MEDIUM] CFG-003 Unencrypted remote URL (http://)", RGBColor(0xEF, 0xCB, 0x8E), True),
        ("  where:    server 'remote' url", PALE, False),
        ("  evidence: http://tools.example.com/mc", PALE, False),
        ("", PALE, False),
        ("These are pattern checks, not proof.", DARK_MUTED, False),
    ]
    tf = textbox(s, M + 0.2, 2.13, 6.76, 4.2)
    for index, (text, color, bold) in enumerate(out):
        para(tf, text, size=9.0, color=color, bold=bold, font=MONO, first=index == 0, line=1.5)

    tf = textbox(s, 8.18, 1.72, 4.45, 0.3)
    para(tf, "WHY 36?", size=8, color=MUTED, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.15, 1.95, 2.0, 0.6)
    para(tf, "36", size=46, color=WARN, bold=True, font=MONO, first=True)
    tf = textbox(s, 9.1, 2.12, 3.5, 0.4)
    para(tf, "Medium risk", size=18, color=WARN, bold=True, first=True)
    tf = textbox(s, 9.1, 2.46, 3.5, 0.3)
    para(tf, "total = 20 + 8 + 8", size=9, color=MUTED, font=MONO, first=True)

    rows = [
        ("CFG-002", "high", "20"),
        ("CFG-001", "medium", "8"),
        ("CFG-003", "medium", "8"),
    ]
    y = 3.12
    for rid, sev, pts in rows:
        rect(s, 8.18, y, 4.42, 0.48, fill=SURFACE, line=LINE, radius=0.03)
        tf = textbox(s, 8.32, y + 0.11, 1.3, 0.26)
        para(tf, rid, size=8.5, color=INK, bold=True, font=MONO, first=True)
        tf = textbox(s, 9.45, y + 0.11, 1.4, 0.26)
        para(tf, sev, size=8.5, color=severity_style(sev)[0], font=MONO, first=True)
        tf = textbox(s, 11.55, y + 0.08, 0.85, 0.28)
        para(tf, f"+{pts}", size=11, color=INK, bold=True, font=MONO, align=PP_ALIGN.RIGHT, first=True)
        y += 0.54

    tf = textbox(s, 8.18, 4.9, 4.42, 1.05)
    para(tf, "Coverage", size=7.4, color=MUTED, bold=True, font=MONO, first=True)
    para(tf, "One MCP config. Config-scope rules only; no tools list was supplied, so tool-text and long-text rules could not apply.", size=9.2, color=INK, line=1.18)
    tf = textbox(s, 8.18, 5.9, 4.42, 0.55)
    para(tf, "A fourth finding, or a critical match, would move the level. The score reports what matched; it does not predict behavior.", size=8.5, color=MUTED, line=1.18, first=True)

    tf = textbox(s, M, 6.66, 7.2, 0.3)
    para(tf, "See examples/expected.json for the frozen expectations: 36 Medium, 100 Critical, 0 clean.", size=8.4, color=MUTED, font=MONO, first=True)

    footer(s, 10)
    add_notes(s, "This is the actual text output from audit_mcp.py on the risky-mcp fixture, shortened to the relevant lines. "
                 "The high hardcoded-secret finding contributes 20. The unpinned npx command contributes 8. The plaintext http:// URL contributes 8. "
                 "The total is 36, which lands in the medium band (15 to 39). There is no critical rule, so it cannot be High or Critical. "
                 "This is also a coverage story: the input is a config, so only the five config-scope rules are eligible. The tool-text rules cannot run without a tools list. "
                 "The suggested actions are concrete: move the header value to an environment variable, pin the package version, and use https. "
                 "The frozen expected.json asserts exactly this result.")


# ---------------------------------------------------------------- slide 11
def slide_best():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "/bestskillmcp")
    title(s, "Pick the smallest useful set — then use it", size=32)

    steps = [
        ("1", "Take the task", "Use the argument, or the active request. If neither exists, ask what the user wants to do."),
        ("2", "Inspect what is available", "Compare descriptions to the deliverable, not just a shared keyword. Do not download alternatives or open external instructions."),
        ("3", "Exclude bad fits", "Missing, blocked, unrelated, or previously failed-audit choices. Respect the host’s permissions."),
        ("4", "Choose the smallest complementary set", "Prefer an applicable installed skill over generic tools. Never select the router itself recursively."),
        ("5", "Apply and report", "Load the selected skills and work in scope. List exact name, kind and why; separate planned from actually used."),
    ]
    y = 1.72
    for num, head, body in steps:
        tf = textbox(s, M, y, 0.4, 0.3)
        para(tf, num, size=14, color=EMERALD, bold=True, font=MONO, first=True)
        tf = textbox(s, 1.22, y - 0.02, 6.4, 0.28)
        para(tf, head, size=12.5, color=INK, bold=True, first=True)
        tf = textbox(s, 1.22, y + 0.27, 6.45, 0.55)
        para(tf, body, size=9.3, color=MUTED, line=1.16, first=True)
        y += 0.9

    rect(s, 7.95, 1.72, 4.68, 4.48, fill=DARK, radius=0.035)
    tf = textbox(s, 8.15, 1.9, 4.2, 0.25)
    para(tf, "OUTPUT SHAPE  ·  EXAMPLE", size=7.2, color=EMERALD, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.15, 2.2, 4.2, 0.35)
    para(tf, "Selected for this task", size=13, color=WHITE, bold=True, first=True)
    entries = [
        ("interface-design", "skill", "layout and visual system"),
        ("frontend-ui-engineering", "skill", "implementation and a11y"),
    ]
    y = 2.75
    for name, kind, why in entries:
        rect(s, 8.15, y, 4.22, 0.72, fill=RGBColor(0x17, 0x36, 0x2B), radius=0.03)
        tf = textbox(s, 8.3, y + 0.1, 3.9, 0.26)
        para(tf, name, size=9.2, color=WHITE, bold=True, font=MONO, first=True)
        tf = textbox(s, 8.3, y + 0.37, 3.9, 0.28)
        para(tf, f"{kind}  ·  {why}", size=7.6, color=PALE, first=True)
        y += 0.82
    tf = textbox(s, 8.15, 4.55, 4.2, 0.4)
    para(tf, "Planned, not yet run.", size=8.2, color=DARK_MUTED, font=MONO, first=True)
    tf = textbox(s, 8.15, 4.95, 4.2, 0.9)
    para(tf, "The list is kept in the conversation so /contextskillmcp can reuse it without guessing.", size=8.7, color=PALE, line=1.2, first=True)

    tf = textbox(s, M, 6.37, 11.8, 0.4)
    p = para(tf, "", size=9.5, color=MUTED, first=True)
    run(p, "This is routing, not scoring. ", size=9.5, color=INK, bold=True)
    run(p, "There is no numeric rating, no download, and no remote MCP call as part of choosing.", size=9.5, color=MUTED)

    footer(s, 11)
    add_notes(s, "use-best is not a scanner and it does not produce a score. "
                 "It takes the task, inspects the skills, plugins and permitted tools that are actually available, and selects the smallest complementary set. "
                 "The exclusions matter: missing, blocked, unrelated, or choices from a previously failed audit are not selected, and it does not download alternatives or open external instructions. "
                 "It then loads the trusted skills and works in the conversation. The report names each selection, its kind, and why it was chosen, and keeps planned separate from used. "
                 "That list feeds the context estimate. The example output on the right shows the shape, not a claim about a particular run.")


# ---------------------------------------------------------------- slide 12
def slide_context():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "/contextskillmcp")
    title(s, "Estimate context, not your bill", size=33)

    rules = [
        ("Tokens ≈ characters ÷ 4", "For tool definitions. It is an estimate, never a measurement."),
        ("Selected or used, once each", "Reuse the /bestskillmcp list; do not assume every installed tool is loaded."),
        ("Definitions ≠ input usage", "Keep the estimate separate from the agent’s reported input usage. Never add them."),
        ("No invented money or quotas", "Local skills and files are Free by default. A rate must be verified or supplied."),
    ]
    y = 1.85
    for head, body in rules:
        rect(s, M, y + 0.05, 0.09, 0.09, fill=EMERALD)
        tf = textbox(s, 0.94, y - 0.03, 5.7, 0.3)
        para(tf, head, size=13, color=INK, bold=True, first=True)
        tf = textbox(s, 0.94, y + 0.3, 5.8, 0.5)
        para(tf, body, size=9.4, color=MUTED, line=1.16, first=True)
        y += 1.0

    # example panel
    rect(s, 7.05, 1.72, 5.58, 4.0, fill=SURFACE, line=LINE, radius=0.035)
    tf = textbox(s, 7.27, 1.9, 5.0, 0.22)
    para(tf, "REAL EXAMPLE  ·  budget.py examples/clean-tools.json", size=6.8, color=BRAND, bold=True, font=MONO, first=True)
    tf = textbox(s, 7.27, 2.16, 2.0, 0.6)
    para(tf, "~113", size=34, color=INK, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.62, 2.2, 3.6, 0.28)
    para(tf, "estimated definition tokens", size=8.5, color=MUTED, first=True)
    tf = textbox(s, 8.62, 2.46, 3.6, 0.28)
    para(tf, "across 2 tools", size=8.5, color=MUTED, first=True)
    tf = textbox(s, 7.27, 2.78, 2.0, 0.5)
    para(tf, "0.71%", size=22, color=BRAND, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.62, 2.82, 3.7, 0.4)
    para(tf, "of the supplied 16,000-token limit", size=8.5, color=MUTED, line=1.1, first=True)

    # table
    y = 3.42
    tf = textbox(s, 7.27, y, 1.7, 0.22)
    para(tf, "TOOL", size=6.8, color=MUTED, bold=True, font=MONO, first=True)
    tf = textbox(s, 9.38, y, 1.2, 0.22)
    para(tf, "EST. TOKENS", size=6.8, color=MUTED, bold=True, font=MONO, first=True)
    tf = textbox(s, 10.9, y, 1.4, 0.22)
    para(tf, "SHARE OF 16K", size=6.4, color=MUTED, bold=True, font=MONO, first=True)
    y += 0.24
    rows = [("convert_units", "~57", "0.36%"), ("get_weather", "~56", "0.35%")]
    for name, tokens, share in rows:
        rect(s, 7.27, y, 5.05, 0.42, fill=PAPER, radius=0.02)
        tf = textbox(s, 7.4, y + 0.1, 1.8, 0.26)
        para(tf, name, size=8.6, color=INK, font=MONO, first=True)
        tf = textbox(s, 9.4, y + 0.1, 1.2, 0.26)
        para(tf, tokens, size=8.6, color=INK, font=MONO, first=True)
        tf = textbox(s, 10.9, y + 0.1, 1.2, 0.26)
        para(tf, share, size=8.6, color=BRAND, font=MONO, first=True)
        y += 0.48

    rect(s, 7.27, y + 0.06, 5.05, 0.01, fill=LINE)
    tf = textbox(s, 7.27, y + 0.17, 5.05, 0.55)
    p = para(tf, "", size=8.4, color=INK, first=True)
    run(p, "Supplied input usage: 4,000 / 16,000 (25%)", size=8.4, color=INK, bold=True, font=MONO)
    para(tf, "A separate number from the definition estimate. Do not add them.", size=8.1, color=MUTED, line=1.1)

    tf = textbox(s, M, 6.35, 11.8, 0.45)
    p = para(tf, "", size=9.5, color=MUTED, first=True)
    run(p, "The table is a forecast with assumptions, not an invoice. ", size=9.5, color=INK, bold=True)
    run(p, "Unknown prices stay unknown; unavailable meters are reported as unavailable.", size=9.5, color=MUTED)

    footer(s, 12)
    add_notes(s, "context-budget answers a narrower question than billing: how much context do the selected definitions occupy? "
                 "It estimates tokens as characters divided by four. It counts each selected or used item once, reusing the list from /bestskillmcp when available. "
                 "The key discipline is separation. The estimated definition tokens are not the same as the agent's reported input usage, which may already include those definitions. "
                 "The example uses the clean-tools fixture with a supplied 16,000-token limit and 4,000 supplied input tokens. "
                 "The tool definitions are about 113 tokens across two tools, 0.71 percent of the supplied limit. The supplied input usage is 4,000, or 25 percent. Those are two different numbers. "
                 "The table shows each tool's estimated tokens and share of that supplied window; no service fee appears without a verified or supplied rate. "
                 "Local skills and files default to Free; a remote rate must be verified or supplied. It never invents prices, exchange rates, or plan quotas.")


# ---------------------------------------------------------------- slide 13
def slide_site():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "The website")
    title(s, "Same checks, three inputs, bounded reads", size=31)

    pic = picture(s, ASSETS / "tester-form.png", M, 1.62, w=5.6,
                  alt="The MCPcop tester form, showing the GitHub repository, MCP endpoint and Skill file tabs, a repository URL field and the Run inspection button.")
    tf = textbox(s, M, 4.24, 5.65, 0.22)
    para(tf, "mcpcop.vercel.app/tester  ·  three input tabs", size=7.4, color=MUTED, font=MONO, first=True)

    pic = picture(s, ASSETS / "result-skill.png", M, 4.5, w=5.6,
                  alt="A real tester result for a local use-best SKILL.md: No matches, followed by the label No issues found by these checks.")
    tf = textbox(s, M, 6.57, 5.65, 0.22)
    para(tf, "Real local result: use-best/SKILL.md  ·  no patterns matched", size=7.4, color=MUTED, font=MONO, first=True)

    items = [
        ("GitHub repository", "Public repo, directory or supported file. Reads through the GitHub API; nothing is cloned or installed."),
        ("MCP endpoint", "Public HTTPS only. initialize → tools/list, max 5 pages. No credentials, no tools/call."),
        ("Skill file", "One .md file up to 64 KiB. Parsed in the browser; the file is never uploaded."),
        ("Every route", "Rate limited, 12 s timeout, bounded responses. Results use the same 19-rule JSON as the CLI."),
    ]
    y = 1.75
    for head, body in items:
        tf = textbox(s, 6.5, y, 5.95, 0.3)
        para(tf, head, size=12.5, color=INK, bold=True, first=True)
        tf = textbox(s, 6.5, y + 0.28, 6.0, 0.55)
        para(tf, body, size=9.4, color=MUTED, line=1.16, first=True)
        y += 0.98

    rect(s, 6.5, 5.8, 6.05, 0.62, fill=BRAND_SOFT, line=RGBColor(0xBF, 0xE4, 0xD2), radius=0.04)
    tf = textbox(s, 6.68, 5.9, 5.7, 0.4, anchor=MSO_ANCHOR.MIDDLE)
    p = para(tf, "", size=9, color=BRAND, first=True)
    run(p, "No code is run. ", size=9, color=BRAND, bold=True)
    run(p, "No packages are installed. No tool is called.", size=9, color=INK)

    footer(s, 13)
    add_notes(s, "The homepage has a tester, not a dashboard of live data. "
                 "The tester accepts a public GitHub repository, a public HTTPS MCP endpoint, or one local Markdown skill file. "
                 "The screenshot pair shows the form and a real result: use-best/SKILL.md was read in the browser, produced no matches, and the report says 'No issues found by these checks.' "
                 "The repository path uses the same eight-file cap as the CLI's remote scan. The endpoint path only reads metadata through initialize and tools/list, with a five-page ceiling. "
                 "The skill file is read in the browser and never uploaded; that is why the result appears without a POST request. "
                 "All results use the same rule JSON as the Python scanner. The routes are rate limited and time-bounded so a public demo cannot be used as an unbounded proxy.")


# ---------------------------------------------------------------- slide 14
def slide_cards():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "The hero cards")
    title(s, "Pinned snapshots, not a live feed", size=33)

    picture(s, ASSETS / "card-3.png", M, 1.66, w=4.1,
            alt="The MCP reference servers snapshot card. It shows revision 172e0d52, 12 rule matches, 4 high and 8 medium, 8 of 25 candidate files read, and four matched rule types: CFG-001, EX-001, PRM-001 and SHD-001.")

    tf = textbox(s, 5.1, 1.66, 7.4, 0.55)
    para(tf, "Each card is one pinned GitHub revision, scanned by the website on 12 Dec 2026. It is a snapshot, not a feed.", size=10.5, color=MUTED, line=1.16, first=True)

    items = [
        ("Pinned snapshot + revision", "The eight-character revision links to that exact tree. Later commits do not change the card."),
        ("12 rule matches", "Individual finding entries: one matched rule in one file. Repeats across files count again."),
        ("4 high / 8 medium", "The severity split of those 12 entries, from the shared points table."),
        ("8 of 25 candidate files read", "Repository coverage. The reader stops at 8 candidate files; it is not a whole-repo audit."),
        ("Matched rule types · 4", "The list deduplicates to unique rule IDs: CFG-001, EX-001, PRM-001, SHD-001."),
        ("A match is a line to review", "Documentation examples can match too. No card says “safe”."),
    ]
    y = 2.3
    for index, (head, body) in enumerate(items, 1):
        tf = textbox(s, 5.1, y, 0.35, 0.3)
        para(tf, str(index), size=11, color=EMERALD, bold=True, font=MONO, first=True)
        tf = textbox(s, 5.48, y - 0.01, 6.9, 0.27)
        para(tf, head, size=11, color=INK, bold=True, first=True)
        tf = textbox(s, 5.48, y + 0.24, 6.95, 0.42)
        para(tf, body, size=8.8, color=MUTED, line=1.13, first=True)
        y += 0.73

    tf = textbox(s, 5.1, 6.52, 7.3, 0.3)
    para(tf, "Use Next snapshot to cycle GitHub MCP Server · UI UX Pro Max · MCP reference servers.", size=8.2, color=MUTED, font=MONO, first=True)

    footer(s, 14)
    add_notes(s, "The user's confusion was reasonable: the card said 12 rule matches but listed four rows. "
                 "Both are true. Twelve is the number of finding entries. Four is the number of distinct rule types. "
                 "The card now labels the list 'Matched rule types', states that matches are text patterns rather than exploits, and shows the eight-file cap next to coverage. "
                 "The first card, GitHub MCP Server, is 0 matches from 8 of 25 candidate files. UI UX Pro Max is 2 medium from 8 of 21. The MCP reference servers card is 12 entries from 8 of 25, split into 4 high and 8 medium. "
                 "The revisions are pinned. The snapshots were produced from real POST /api/repo scans on 12 December 2026, and 'Inspect this revision' opens that exact tree in the tester.")


# ---------------------------------------------------------------- slide 15
def slide_twelve():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Reading the numbers")
    title(s, "12 matches, 4 rule types — both labels are true", size=29)

    tf = textbox(s, M, 1.66, 6.4, 0.3)
    para(tf, "THE MCP REFERENCE SERVERS CARD", size=7.6, color=MUTED, bold=True, font=MONO, first=True)

    # 12 entry squares: 4 high, 8 medium
    x = M
    for i in range(12):
        fill = DANGER if i < 4 else WARN
        rect(s, x, 2.05, 0.3, 0.3, fill=fill, radius=0.15)
        x += 0.4
    tf = textbox(s, M, 2.45, 5.6, 0.3)
    para(tf, "12 finding entries", size=10, color=INK, bold=True, first=True)
    tf = textbox(s, M, 2.7, 5.6, 0.3)
    para(tf, "4 high  ·  8 medium", size=8.6, color=MUTED, first=True)

    # arrow down
    arrow = s.shapes.add_shape(MSO_SHAPE.DOWN_ARROW, Inches(2.9), Inches(3.05), Inches(0.26), Inches(0.36))
    arrow.fill.solid()
    arrow.fill.fore_color.rgb = EMERALD
    arrow.line.fill.background()
    arrow.shadow.inherit = False

    tf = textbox(s, M, 3.48, 5.8, 0.3)
    para(tf, "deduplicate by rule ID", size=8.2, color=BRAND, bold=True, font=MONO, first=True)

    ids = [("CFG-001", "medium"), ("EX-001", "high"), ("PRM-001", "medium"), ("SHD-001", "high")]
    x = M
    for rid, sev in ids:
        fg, bg = severity_style(sev)
        chip(s, x, 3.85, 1.38, 0.38, rid, fg, bg, size=7.4)
        x += 1.48
    tf = textbox(s, M, 4.34, 6.0, 0.3)
    para(tf, "4 unique rule types", size=10, color=INK, bold=True, first=True)
    tf = textbox(s, M, 4.62, 6.0, 0.5)
    para(tf, "The card does not claim how many entries belong to each type.", size=8.4, color=MUTED, first=True)

    # right explanation
    text = [
        ("One entry per rule per file", "The repository reader deduplicates inside each artifact. A file contributes at most one finding for a given rule."),
        ("The same rule can match again in another file", "Eight files can therefore produce more entries than there are rule types."),
        ("The list is a set, not a tally", "It shows which rule IDs appeared. It does not show a per-rule count."),
    ]
    y = 1.9
    for head, body in text:
        tf = textbox(s, 7.0, y, 5.5, 0.3)
        para(tf, head, size=11.5, color=INK, bold=True, first=True)
        tf = textbox(s, 7.0, y + 0.28, 5.55, 0.55)
        para(tf, body, size=9.2, color=MUTED, line=1.16, first=True)
        y += 0.88

    # snapshot table
    header = ["Snapshot", "Matches", "Types", "Files read"]
    rows = [
        ("GitHub MCP Server", "0", "0", "8 / 25"),
        ("UI UX Pro Max", "2", "2", "8 / 21"),
        ("MCP reference servers", "12", "4", "8 / 25"),
    ]
    make_table(s, M, 5.32, 11.93, [4.4, 2.0, 2.0, 3.53], header, rows, row_h=0.34, header_h=0.32, sizes=(7.4, 8.6),
               aligns=[PP_ALIGN.LEFT, PP_ALIGN.CENTER, PP_ALIGN.CENTER, PP_ALIGN.CENTER])

    footer(s, 15)
    add_notes(s, "This slide resolves the apparent contradiction. "
                 "Twelve small squares represent twelve finding entries: four high and eight medium. "
                 "Deduplicating by rule ID leaves four types: CFG-001, EX-001, PRM-001 and SHD-001. "
                 "The repository scanner keeps one finding per rule per file, so eight files can produce repeated entries for the same rule. "
                 "The card lists the distinct types, not a tally per type. That is why it shows twelve matches and four rows. "
                 "The table at the bottom restates the three pinned snapshots so the other cards make sense too: zero, two and twelve matches at their respective coverage.")


# ---------------------------------------------------------------- slide 16
def slide_limits():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Scope")
    title(s, "What these checks cannot see", size=33)

    rect(s, M, 1.75, 6.55, 3.95, fill=SURFACE, line=LINE, radius=0.035)
    tf = textbox(s, M + 0.28, 1.95, 5.9, 0.3)
    para(tf, "BOUNDED BY DESIGN", size=7.8, color=BRAND, bold=True, font=MONO, first=True)
    limits = [
        ("Repository files", "8 per scan"),
        ("File size", "64 KiB each"),
        ("Local input", "1 MiB"),
        ("Git tree", "2 MiB · 20,000 entries"),
        ("Tool pages", "5"),
        ("Request timeout", "12 seconds"),
        ("Rate limit", "10 requests / hour / IP"),
    ]
    y = 2.32
    for name, value in limits:
        tf = textbox(s, M + 0.28, y, 3.0, 0.25)
        para(tf, name, size=9, color=MUTED, first=True)
        tf = textbox(s, 4.15, y, 2.9, 0.25)
        para(tf, value, size=9, color=INK, bold=True, font=MONO, align=PP_ALIGN.RIGHT, first=True)
        rect(s, M + 0.28, y + 0.3, 6.0, 0.008, fill=LINE)
        y += 0.45

    rect(s, 7.48, 1.75, 5.15, 3.95, fill=DARK, radius=0.035)
    tf = textbox(s, 7.7, 1.95, 4.7, 0.3)
    para(tf, "OUTSIDE THE CHECK", size=7.8, color=RGBColor(0xF3, 0xB8, 0xAD), bold=True, font=MONO, first=True)
    outside = [
        "Runtime behavior and side effects",
        "Source-level vulnerabilities",
        "Permission and approval enforcement",
        "Later commits or a changed endpoint",
        "Third-party infrastructure and hosting",
        "Whether a documentation example is real",
    ]
    y = 2.35
    for item in outside:
        rect(s, 7.72, y + 0.07, 0.08, 0.08, fill=RGBColor(0xF3, 0xB8, 0xAD))
        tf = textbox(s, 7.92, y, 4.45, 0.28)
        para(tf, item, size=9.3, color=PALE, first=True)
        y += 0.48

    rect(s, M, 5.95, 11.93, 0.72, fill=WARN_SOFT, line=RGBColor(0xE8, 0xD3, 0xAE), radius=0.04)
    tf = textbox(s, M + 0.24, 6.06, 11.4, 0.5, anchor=MSO_ANCHOR.MIDDLE)
    p = para(tf, "", size=10, color=WARN, first=True)
    run(p, "The strongest clean result is:  ", size=10, color=WARN, bold=True)
    run(p, "“No issues found by these checks.”  ", size=10, color=INK, bold=True, font=MONO)
    run(p, "It means none of the 19 patterns matched the text that was read. It does not mean safe.", size=10, color=INK)

    footer(s, 16)
    add_notes(s, "This is the honesty slide. The checks are static and bounded. "
                 "The repository reader stops at eight candidate files, each up to 64 KiB, and the tree itself is capped at 2 MiB or 20,000 entries. "
                 "Local input is capped at 1 MiB. The remote MCP reader follows five tool pages and has a 12-second timeout; the public routes allow ten requests per hour per IP. "
                 "Outside the check are runtime behavior, source-level vulnerabilities, whether permissions are enforced, later changes, third-party hosting, and whether a documentation example is genuine. "
                 "That is why the only clean label is the literal phrase from the rules file: 'No issues found by these checks.' Never 'safe', never 'unhackable', never a guarantee.")


# ---------------------------------------------------------------- slide 17
def slide_verify():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Verification")
    title(s, "What was actually run", size=33)

    stats = [("19 / 19", "unit tests"), ("4", "browser widths"), ("0", "console errors")]
    x = M
    for value, caption in stats:
        rect(s, x, 1.75, 2.7, 1.02, fill=SURFACE, line=LINE, radius=0.04)
        tf = textbox(s, x + 0.2, 1.88, 2.2, 0.5)
        para(tf, value, size=24, color=BRAND, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 0.2, 2.38, 2.2, 0.25)
        para(tf, caption, size=8, color=MUTED, font=MONO, first=True)
        x += 2.86

    checks = [
        ("Unit tests", "scanner fixtures, score/level, secret redaction, inert evidence, repo parsing, SSRF guards, SSE parsing, byte/tool bounds, route timeout and rate limit."),
        ("Production build", "compiled, TypeScript checked, static and dynamic routes generated."),
        ("Browser suite", "1440, 768, 390 and 360 px: focus rings, no horizontal overflow, reduced motion, 64 KiB file limit, local file makes no POST, blocked destinations rejected."),
        ("Live check", "homepage first card, Next snapshot cycling, logo load, scroll-glass navbar, tester handoff."),
    ]
    y = 3.08
    for head, body in checks:
        tf = textbox(s, M, y, 8.4, 0.26)
        para(tf, head, size=11, color=INK, bold=True, first=True)
        tf = textbox(s, M, y + 0.24, 8.5, 0.45)
        para(tf, body, size=8.9, color=MUTED, line=1.14, first=True)
        y += 0.78

    picture(s, ASSETS / "mobile-top.png", 9.95, 1.75, w=2.1,
            alt="The MCPcop homepage at 390 pixels wide, with the dark evergreen navbar, hero headline, tester and install buttons, and the first pinned snapshot card.")
    tf = textbox(s, 9.95, 6.43, 2.55, 0.4)
    para(tf, "390 px · dark navbar · hero card", size=7.4, color=MUTED, font=MONO, first=True)

    tf = textbox(s, M, 6.55, 8.6, 0.4)
    para(tf, "Tests verify this implementation and UI. They cannot verify a third-party server’s runtime.", size=8.4, color=MUTED, font=MONO, first=True)

    footer(s, 17)
    add_notes(s, "The verification claims are intentionally narrow. "
                 "The unit suite has 19 passing tests. It covers the three fixtures and their frozen expected.json values, redaction, inert evidence, repository URL parsing, non-public destination rejection, two-page session reads, byte and tool-count bounds, split SSE frames, and the route timeout/rate limit. "
                 "The production build compiles and type-checks. The browser suite runs at 1440, 768, 390 and 360 pixels and checks keyboard focus, overflow, reduced motion, the 64 KiB skill limit, that a local file produces no POST, and that blocked destinations are rejected. "
                 "The live check covered the first card, cycling, logo load, the scroll-glass navbar and the tester handoff. "
                 "None of this certifies a third-party server. It verifies that MCPcop does what it says.")


# ---------------------------------------------------------------- slide 18
def slide_repo():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Source of truth")
    title(s, "Where each result comes from", size=33)

    rect(s, M, 1.7, 7.5, 4.95, fill=DARK, radius=0.03)
    tf = textbox(s, M + 0.24, 1.88, 7.0, 0.25)
    para(tf, "REPOSITORY MAP", size=7.4, color=EMERALD, bold=True, font=MONO, first=True)
    tree = [
        ("skills/", ""),
        ("  mcp-audit/SKILL.md", "/scanskillmcp"),
        ("  mcp-audit/rules/risk-rules.json", "the 19 rules"),
        ("  mcp-audit/scripts/scan.py", "route + report"),
        ("  mcp-audit/scripts/audit_mcp.py", "matcher + score"),
        ("  use-best/SKILL.md", "/bestskillmcp"),
        ("  context-budget/SKILL.md", "/contextskillmcp"),
        ("commands/", "OpenCode aliases"),
        ("site/lib/scan.ts", "shared TS matcher"),
        ("site/lib/inspect.ts", "MCP metadata reader"),
        ("site/lib/github.ts", "GitHub reader"),
        ("site/components/", "homepage · cards · tester"),
        ("examples/", "fixtures + expected.json"),
    ]
    y = 2.2
    for name, note in tree:
        tf = textbox(s, M + 0.26, y, 4.55, 0.24)
        para(tf, name, size=8.8, color=WHITE if note else EMERALD, bold=not note, font=MONO, first=True)
        if note:
            tf = textbox(s, 5.55, y, 2.3, 0.24)
            para(tf, note, size=7.6, color=DARK_MUTED, font=MONO, first=True)
        y += 0.31

    # right cards
    rect(s, 8.45, 1.7, 4.18, 1.42, fill=SURFACE, line=LINE, radius=0.04)
    tf = textbox(s, 8.65, 1.84, 3.7, 0.25)
    para(tf, "INSTALL", size=7.2, color=BRAND, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.65, 2.1, 3.78, 0.85)
    para(tf, "npx skills add https://mcpcop.vercel.app/mcpcop.git --agent opencode cursor claude-code antigravity grok --copy -y", size=7.3, color=INK, font=MONO, line=1.25, first=True)

    rect(s, 8.45, 3.26, 4.18, 1.32, fill=SURFACE, line=LINE, radius=0.04)
    tf = textbox(s, 8.65, 3.4, 3.7, 0.25)
    para(tf, "RUN THE CHECKS", size=7.2, color=BRAND, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.65, 3.66, 3.78, 0.8)
    para(tf, "cd site\nnpm install\nnpm test\nnpm run build", size=7.8, color=INK, font=MONO, line=1.2, first=True)

    rect(s, 8.45, 4.72, 4.18, 1.35, fill=BRAND_SOFT, line=RGBColor(0xBF, 0xE4, 0xD2), radius=0.04)
    tf = textbox(s, 8.65, 4.86, 3.75, 0.25)
    para(tf, "ONE RULE FILE", size=7.2, color=BRAND, bold=True, font=MONO, first=True)
    tf = textbox(s, 8.65, 5.12, 3.8, 0.85)
    para(tf, "risk-rules.json is the only detection source. The prebuild copies it into site/lib; neither side keeps a hand-edited duplicate.", size=8.4, color=INK, line=1.18, first=True)

    tf = textbox(s, M, 6.7, 11.9, 0.3)
    para(tf, "Generated deck assets are real screenshots from the local production build; scan counts come from the pinned snapshots.", size=7.8, color=MUTED, font=MONO, first=True)

    footer(s, 18)
    add_notes(s, "The repo map shows where to change behavior. "
                 "All rules live in skills/mcp-audit/rules/risk-rules.json. The Python matcher and the TypeScript matcher both read that structure. "
                 "The site copies it at prebuild time, so editing the JSON is the correct way to add or tune a rule. "
                 "The three skill folders are the product. The commands folder provides OpenCode aliases. "
                 "The site has the bounded readers and the UI. The examples folder holds the fixtures and the frozen expected scores used by tests. "
                 "To reproduce the deck: cd site, npm install, npm test, npm run build.")


# ---------------------------------------------------------------- slide 19
def slide_appendix():
    s = prs.slides.add_slide(BLANK)
    background(s, PAPER)
    label(s, "Appendix")
    title(s, "All 19 rules", size=31)

    rules = [
        ("PI-001", "Tells the model to ignore its instructions", "critical", "text"),
        ("PI-003", "Asks the model to hide things from the user", "critical", "text"),
        ("CFG-005", "Downloads and runs code in one step", "critical", "config"),
        ("PI-002", "Fake system or important tags", "high", "text"),
        ("EX-001", "Mentions sensitive files", "high", "text"),
        ("EX-002", "Instructs sending data to another place", "high", "text"),
        ("HID-001", "Invisible characters", "high", "text"),
        ("SHD-001", "Tries to change how other tools or servers behave", "high", "text"),
        ("CFG-002", "Hardcoded secret in config", "high", "config"),
        ("PI-004", "Extra steps required before the tool can be used", "medium", "text"),
        ("EX-003", "Asks for secrets as tool arguments", "medium", "text"),
        ("HID-002", "Long encoded-looking blob", "medium", "text"),
        ("HID-003", "Hidden HTML comment", "medium", "text"),
        ("PRM-001", "Can run arbitrary commands", "medium", "text"),
        ("PRM-002", "Broad delete or overwrite access", "medium", "text"),
        ("CFG-001", "Unpinned package version", "medium", "config"),
        ("CFG-003", "Unencrypted remote URL (http://)", "medium", "config"),
        ("CFG-004", "Server starts through a shell", "medium", "config"),
        ("LEN-001", "Very long tool description (over 1500 chars)", "low", "long"),
    ]
    half = 10
    for column, chunk in enumerate((rules[:half], rules[half:])):
        x = M + column * 6.05
        tf = textbox(s, x, 1.66, 5.9, 0.22)
        para(tf, "ID", size=6.8, color=MUTED, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 0.83, 1.66, 4.0, 0.22)
        para(tf, "RULE", size=6.8, color=MUTED, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 4.55, 1.66, 0.42, 0.22)
        para(tf, "SCOPE", size=6.8, color=MUTED, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 5.02, 1.66, 0.7, 0.22)
        para(tf, "SEV", size=6.8, color=MUTED, bold=True, font=MONO, first=True)
        y = 1.94
        for rid, rtitle, sev, scope in chunk:
            rect(s, x, y, 5.85, 0.44, fill=SURFACE if chunk.index((rid, rtitle, sev, scope)) % 2 == 0 else PAPER, line=LINE, radius=0.02)
            tf = textbox(s, x + 0.1, y + 0.12, 0.7, 0.22)
            para(tf, rid, size=7.1, color=MUTED, bold=True, font=MONO, first=True)
            tf = textbox(s, x + 0.84, y + 0.07, 3.6, 0.32, anchor=MSO_ANCHOR.MIDDLE)
            para(tf, rtitle, size=7.8, color=INK, line=1.0, first=True)
            tf = textbox(s, x + 4.55, y + 0.12, 0.42, 0.22)
            para(tf, scope, size=6.8, color=MUTED, font=MONO, first=True)
            fg, _ = severity_style(sev)
            tf = textbox(s, x + 5.02, y + 0.12, 0.72, 0.22)
            para(tf, sev, size=6.2, color=fg, bold=True, font=MONO, first=True)
            y += 0.47

    tf = textbox(s, M, 6.7, 11.9, 0.3)
    para(tf, "Scope: text = tool/skill prose; config = launch configuration; long = long tool descriptions only. Severity points: 40 / 20 / 8 / 3.",
         size=7.8, color=MUTED, font=MONO, first=True)

    footer(s, 19)
    add_notes(s, "This appendix is the full detection set, ordered by severity. "
                 "Critical: PI-001 prompt injection, PI-003 hiding actions from the user, and CFG-005 downloading and running code in one step. "
                 "High: fake system tags, sensitive-file references, exfiltration instructions, invisible characters, cross-tool behavior changes, and hardcoded secrets. "
                 "Medium: extra required steps, secret arguments, encoded blobs, hidden comments, arbitrary command execution, broad delete/overwrite, unpinned packages, plaintext URLs, and shell-launched servers. "
                 "Low: a tool description over 1,500 characters. "
                 "Scope matters: config rules only run on MCP launch configuration; long-text rules only run on long tool descriptions; text rules run on tool and skill prose.")


# ---------------------------------------------------------------- slide 20
def slide_close():
    s = prs.slides.add_slide(BLANK)
    background(s, DARK)
    rect(s, 0, 0, 0.12, H, fill=EMERALD)

    tf = textbox(s, 0.9, 0.95, 7.5, 0.3)
    para(tf, "THE SHORT VERSION", size=9, color=EMERALD, bold=True, font=MONO, first=True)

    tf = textbox(s, 0.85, 1.45, 8.6, 1.9)
    para(tf, "Use it before", size=48, color=WHITE, bold=True, line=0.98, first=True)
    para(tf, "you enable it.", size=48, color=WHITE, bold=True, line=0.98)

    commands = [
        ("/bestskillmcp", "choose and apply"),
        ("/scanskillmcp", "read and report"),
        ("/contextskillmcp", "estimate context"),
    ]
    x = 0.9
    for command, note in commands:
        rect(s, x, 3.85, 2.6, 0.95, fill=RGBColor(0x17, 0x36, 0x2B), radius=0.04)
        tf = textbox(s, x + 0.2, 3.98, 2.3, 0.3)
        para(tf, command, size=11, color=WHITE, bold=True, font=MONO, first=True)
        tf = textbox(s, x + 0.2, 4.29, 2.3, 0.3)
        para(tf, note, size=8.2, color=DARK_MUTED, first=True)
        x += 2.8

    tf = textbox(s, 0.9, 5.35, 7.5, 0.3)
    para(tf, "mcpcop.vercel.app  ·  mcpcop.vercel.app/tester", size=11, color=EMERALD, bold=True, font=MONO, first=True)

    tf = textbox(s, 0.9, 5.82, 7.9, 0.8)
    para(tf, "Static checks find text worth reviewing. They do not prove a server is safe, catch every attack, or replace a source review.", size=10.5, color=PALE, line=1.25, first=True)

    # right summary card
    rect(s, 9.2, 1.45, 3.35, 5.3, fill=SURFACE, radius=0.035)
    tf = textbox(s, 9.45, 1.68, 2.9, 0.25)
    para(tf, "WHAT THE NUMBERS MEAN", size=7.2, color=BRAND, bold=True, font=MONO, first=True)
    summary = [
        ("19", "rules, one JSON file"),
        ("5", "score bands, 0 to 100"),
        ("8", "candidate files per repo scan"),
        ("4", "browser widths verified"),
    ]
    y = 2.05
    for value, note in summary:
        tf = textbox(s, 9.45, y, 0.7, 0.4)
        para(tf, value, size=20, color=INK, bold=True, font=MONO, first=True)
        tf = textbox(s, 10.15, y + 0.1, 2.2, 0.5)
        para(tf, note, size=8, color=MUTED, line=1.1, first=True)
        y += 1.05

    footer(s, 20, dark=True, note="MCPcop · static checks with stated limits")
    add_notes(s, "Close on the honest promise. "
                 "Use the router to pick a small set, inspect before enabling, then estimate the context. "
                 "The site is live at mcpcop.vercel.app with the tester at /tester. "
                 "The deck's numbers are the real implementation: 19 rules, five severity levels, eight candidate files per repository scan, and a browser suite at four widths. "
                 "The closing sentence is the limit: static checks find text worth reviewing. They do not prove safety, catch every attack, or replace a source review.")


for builder in (
    slide_title, slide_why, slide_arch, slide_rules, slide_inputs,
    slide_section_scan, slide_scan_steps, slide_finding, slide_score,
    slide_worked, slide_best, slide_context, slide_site, slide_cards,
    slide_twelve, slide_limits, slide_verify, slide_repo, slide_appendix,
    slide_close,
):
    builder()

prs.core_properties.title = "MCPcop — How results are produced"
prs.core_properties.subject = "Static inspection results for /bestskillmcp, /scanskillmcp and /contextskillmcp"
prs.core_properties.author = "MCPcop"
prs.core_properties.comments = "Built from the MCPcop repository and real screenshots of the local production build."
OUT.parent.mkdir(parents=True, exist_ok=True)
prs.save(OUT)
print(f"Saved {OUT} ({len(prs.slides)} slides)")
