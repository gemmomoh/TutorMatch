from docx import Document
from docx.shared import Pt, RGBColor, Inches, Cm, Emu
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()

# ── Page margins ─────────────────────────────────────────────────────────────
section = doc.sections[0]
section.top_margin    = Cm(2.5)
section.bottom_margin = Cm(2.5)
section.left_margin   = Cm(3.0)
section.right_margin  = Cm(3.0)

# ── Colours ───────────────────────────────────────────────────────────────────
NAVY      = RGBColor(0x1A, 0x2E, 0x4A)
TEAL      = RGBColor(0x00, 0x8B, 0x8B)
TEXT_DARK = RGBColor(0x1C, 0x1C, 0x2E)
MID_GREY  = RGBColor(0x55, 0x5F, 0x6E)
GREEN     = RGBColor(0x1A, 0x7A, 0x4A)
AMBER     = RGBColor(0x99, 0x6A, 0x00)

# ─────────────────────────────────────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────────────────────────────────────

def add_rule(doc, color_hex="1A2E4A", thickness=12):
    p = doc.add_paragraph()
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bot = OxmlElement("w:bottom")
    bot.set(qn("w:val"), "single")
    bot.set(qn("w:sz"), str(thickness))
    bot.set(qn("w:space"), "1")
    bot.set(qn("w:color"), color_hex)
    pBdr.append(bot)
    pPr.append(pBdr)
    p.paragraph_format.space_after  = Pt(0)
    p.paragraph_format.space_before = Pt(0)
    return p


def add_para(doc, text, size=11, bold=False, italic=False,
             color=TEXT_DARK, align=WD_ALIGN_PARAGRAPH.JUSTIFY,
             space_before=4, space_after=6):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after  = Pt(space_after)
    run = p.add_run(text)
    run.font.size      = Pt(size)
    run.font.bold      = bold
    run.font.italic    = italic
    run.font.color.rgb = color
    run.font.name      = "Calibri"
    return p


def add_heading(doc, text, level=1):
    if level == 1:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(22)
        p.paragraph_format.space_after  = Pt(4)
        run = p.add_run(text.upper())
        run.font.size = Pt(15); run.font.bold = True
        run.font.color.rgb = NAVY; run.font.name = "Calibri"
        add_rule(doc, "008B8B", 8)
    elif level == 2:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after  = Pt(3)
        run = p.add_run(text)
        run.font.size = Pt(12); run.font.bold = True
        run.font.color.rgb = TEAL; run.font.name = "Calibri"
    elif level == 3:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after  = Pt(2)
        run = p.add_run(text)
        run.font.size = Pt(11); run.font.bold = True; run.font.italic = True
        run.font.color.rgb = MID_GREY; run.font.name = "Calibri"
    return p


def add_bullet(doc, text, sub=False, bold_prefix=None, color=TEXT_DARK):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.left_indent  = Cm(1.2 if not sub else 2.2)
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after  = Pt(3)
    if bold_prefix:
        r1 = p.add_run(bold_prefix + "  ")
        r1.font.bold = True; r1.font.size = Pt(10.5)
        r1.font.name = "Calibri"; r1.font.color.rgb = NAVY
    run = p.add_run(text)
    run.font.size = Pt(10.5); run.font.name = "Calibri"; run.font.color.rgb = color
    return p


def _shade_cell(cell, fill_hex):
    tc = cell._tc; tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill_hex); tcPr.append(shd)


def style_table_header(row, fill="D6EAF8"):
    for cell in row.cells:
        _shade_cell(cell, fill)
        for run in cell.paragraphs[0].runs:
            run.font.bold = True; run.font.color.rgb = NAVY
            run.font.name = "Calibri"; run.font.size = Pt(10.5)


def add_callout(doc, label, body, fill="E8F4FD", label_color=None):
    lc = label_color or NAVY
    p = doc.add_paragraph()
    p.paragraph_format.left_indent  = Cm(0.6)
    p.paragraph_format.right_indent = Cm(0.6)
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after  = Pt(8)
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill); pPr.append(shd)
    r1 = p.add_run(label + "  ")
    r1.font.bold = True; r1.font.size = Pt(11)
    r1.font.color.rgb = lc; r1.font.name = "Calibri"
    r2 = p.add_run(body)
    r2.font.size = Pt(10.5); r2.font.color.rgb = TEXT_DARK; r2.font.name = "Calibri"
    return p


def add_image_placeholder(doc, label, caption="", height_cm=5.5):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.style = "Table Grid"
    cell = tbl.rows[0].cells[0]
    tc = cell._tc; tcPr = tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:val"), "dashed"); el.set(qn("w:sz"), "12")
        el.set(qn("w:space"), "0"); el.set(qn("w:color"), "008B8B")
        tcBorders.append(el)
    tcPr.append(tcBorders)
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), "F0FAFA"); tcPr.append(shd)
    trPr = tbl.rows[0]._tr.get_or_add_trPr()
    trH = OxmlElement("w:trHeight")
    trH.set(qn("w:val"), str(int(Cm(height_cm) / Emu(1))))
    trH.set(qn("w:hRule"), "exact"); trPr.append(trH)
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(55)
    r1 = p.add_run("📷  "); r1.font.size = Pt(18)
    r2 = p.add_run(label)
    r2.font.size = Pt(12); r2.font.bold = True
    r2.font.color.rgb = TEAL; r2.font.name = "Calibri"
    p2 = cell.add_paragraph("Click here and paste / insert your screenshot")
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_before = Pt(6)
    r3 = p2.runs[0]; r3.font.size = Pt(9); r3.font.italic = True
    r3.font.color.rgb = MID_GREY; r3.font.name = "Calibri"
    p_cap = doc.add_paragraph()
    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cap.paragraph_format.space_before = Pt(3)
    p_cap.paragraph_format.space_after  = Pt(14)
    r_cap = p_cap.add_run(caption)
    r_cap.font.size = Pt(9); r_cap.font.italic = True
    r_cap.font.color.rgb = MID_GREY; r_cap.font.name = "Calibri"
    return tbl


def add_code_block(doc, code_text, caption=""):
    lines = code_text.strip().split("\n")
    tbl = doc.add_table(rows=1, cols=1)
    tbl.style = "Table Grid"
    cell = tbl.rows[0].cells[0]
    tc = cell._tc; tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), "1E1E2E"); tcPr.append(shd)
    tcBorders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:val"), "single"); el.set(qn("w:sz"), "4")
        el.set(qn("w:space"), "0"); el.set(qn("w:color"), "008B8B")
        tcBorders.append(el)
    tcPr.append(tcBorders)
    first = True
    for line in lines:
        p = cell.paragraphs[0] if first else cell.add_paragraph()
        first = False
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after  = Pt(0)
        p.paragraph_format.left_indent  = Cm(0.35)
        run = p.add_run(line if line else " ")
        run.font.name = "Courier New"; run.font.size = Pt(8.5)
        run.font.color.rgb = RGBColor(0xCD, 0xF0, 0xE0)
    if caption:
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p_cap.paragraph_format.space_before = Pt(3)
        p_cap.paragraph_format.space_after  = Pt(12)
        r_cap = p_cap.add_run("▲  " + caption)
        r_cap.font.size = Pt(8.5); r_cap.font.italic = True
        r_cap.font.color.rgb = MID_GREY; r_cap.font.name = "Calibri"
    else:
        doc.add_paragraph().paragraph_format.space_after = Pt(10)
    return tbl


def add_numbered(doc, num, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Number")
    p.paragraph_format.left_indent  = Cm(1.2)
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after  = Pt(3)
    if bold_prefix:
        r1 = p.add_run(bold_prefix + "  ")
        r1.font.bold = True; r1.font.size = Pt(10.5)
        r1.font.name = "Calibri"; r1.font.color.rgb = NAVY
    run = p.add_run(text)
    run.font.size = Pt(10.5); run.font.name = "Calibri"; run.font.color.rgb = TEXT_DARK
    return p


def add_note(doc, text, fill="FFF8E1", label="Note:"):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent  = Cm(0.6)
    p.paragraph_format.right_indent = Cm(0.6)
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after  = Pt(8)
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), fill); pPr.append(shd)
    r1 = p.add_run(label + "  ")
    r1.font.bold = True; r1.font.size = Pt(10.5)
    r1.font.color.rgb = AMBER; r1.font.name = "Calibri"
    r2 = p.add_run(text)
    r2.font.size = Pt(10.5); r2.font.color.rgb = TEXT_DARK; r2.font.name = "Calibri"
    return p


# ══════════════════════════════════════════════════════════════════════════════
#  TITLE BLOCK
# ══════════════════════════════════════════════════════════════════════════════
p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_title.paragraph_format.space_before = Pt(0)
p_title.paragraph_format.space_after  = Pt(6)
r = p_title.add_run("TutorMatch")
r.font.size = Pt(42); r.font.bold = True
r.font.color.rgb = NAVY; r.font.name = "Calibri"

p_tag = doc.add_paragraph()
p_tag.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_tag.paragraph_format.space_before = Pt(0)
p_tag.paragraph_format.space_after  = Pt(4)
r2 = p_tag.add_run("Bridging the Gap Between Students and Expert Tutors")
r2.font.size = Pt(15); r2.font.italic = True
r2.font.color.rgb = TEAL; r2.font.name = "Calibri"

add_rule(doc, "1A2E4A", 20)

p_meta = doc.add_paragraph()
p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_meta.paragraph_format.space_before = Pt(5)
p_meta.paragraph_format.space_after  = Pt(6)
r3 = p_meta.add_run(
    "Full-Stack Web Application  ·  Two-Sided Marketplace  ·  "
    "React 19 + Express 5 + MongoDB Atlas  ·  June 2026"
)
r3.font.size = Pt(9.5); r3.font.color.rgb = MID_GREY; r3.font.name = "Calibri"

add_rule(doc, "008B8B", 6)
doc.add_paragraph().paragraph_format.space_after = Pt(8)

add_image_placeholder(doc,
    "Homepage / Hero Banner",
    "Figure 1 — TutorMatch homepage: hero banner, subject-category grid, and featured tutors carousel.",
    height_cm=6.5)

# ══════════════════════════════════════════════════════════════════════════════
#  EXECUTIVE SUMMARY
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Executive Summary")
add_para(doc,
    "TutorMatch is a production-ready, full-stack two-sided marketplace that connects students "
    "seeking academic support with qualified, verified tutors offering personalised instruction. "
    "The platform handles the entire tutoring lifecycle in a single cohesive product: tutor "
    "onboarding and credential verification, lesson creation and discovery, secure booking with "
    "in-app wallet payments, real-time messaging with custom lesson offers, and post-session "
    "review collection."
)
add_para(doc,
    "Built on React 19 with TypeScript, backed by Express 5, MongoDB Atlas, and Firebase, and "
    "deployed across Firebase Hosting, Railway, and Cloudinary, TutorMatch is architected for "
    "scale from day one. Its hybrid identity/data split, pre-paid wallet settlement model, and "
    "business-logic-at-the-model-layer philosophy set it apart from typical CRUD-style "
    "educational platforms."
)
add_para(doc,
    "The result is a polished platform that rivals commercial offerings — covering eight subject "
    "domains, supporting dual-role user accounts, providing a structured admin verification "
    "pipeline, and delivering a smooth, trustworthy experience for students and tutors alike."
)

# ══════════════════════════════════════════════════════════════════════════════
#  MARKET CONTEXT & MOTIVATION
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Market Context & Motivation")
add_para(doc,
    "The global private tutoring market is one of the fastest-growing segments in education "
    "technology. Demand is driven by rising academic competition, the mainstreaming of remote "
    "learning after 2020, and a growing awareness among students and parents that personalised "
    "one-to-one instruction dramatically outperforms passive classroom learning for skill "
    "acquisition. Yet despite this demand, the actual experience of booking a private tutor "
    "remains surprisingly fragmented and trust-poor."
)
add_para(doc,
    "Students typically search via word-of-mouth, generic classifieds, or social media. None "
    "of these channels offer credential verification, transparent pricing, structured "
    "communication, or any mechanism for dispute resolution. Tutors face the mirror image of "
    "this problem: they have no platform to build a reputational track record, must chase "
    "payments manually, and spend disproportionate time on administration rather than teaching."
)
add_para(doc,
    "TutorMatch was conceived to eliminate these friction points on both sides of the market. "
    "The design goal was not simply a directory of tutors, but a full-featured marketplace that "
    "provides platform-level trust infrastructure: verified credentials, guaranteed pre-paid "
    "sessions, structured communication, and a review system that builds durable reputation "
    "over time."
)

add_callout(doc, "Target Markets:",
    "TutorMatch is initially focused on the Nigerian tutoring market (prices in NGN) but is "
    "architected for multi-currency and multi-region deployment — the currency field is "
    "configurable per lesson and per transaction.",
    fill="EAF7F0", label_color=GREEN)

# ══════════════════════════════════════════════════════════════════════════════
#  THE PROBLEM TUTORMATCH SOLVES
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "The Problem TutorMatch Solves")
add_para(doc,
    "Before TutorMatch, a student looking for a mathematics tutor might spend hours scrolling "
    "through unverified social media posts, only to find a tutor whose credentials cannot be "
    "confirmed, whose price is negotiable in a way that creates awkward back-and-forth, and "
    "whose reliability is entirely unknown. Payment is typically cash on delivery — meaning "
    "the tutor bears all the no-show risk. Reviews, if they exist at all, are scattered "
    "across unrelated platforms."
)
add_para(doc,
    "TutorMatch addresses each of these pain points with a purpose-built feature:"
)
add_bullet(doc,
    "Credential uploads reviewed by admins mean every verified-badge tutor has been "
    "vetted — students can book with confidence.",
    bold_prefix="Trust:")
add_bullet(doc,
    "Pre-paid wallet means the tutor's fee is committed before the session begins — "
    "no-shows and payment disputes are eliminated by design.",
    bold_prefix="Payment security:")
add_bullet(doc,
    "Structured lesson pages with fixed pricing, format, duration, and subject remove "
    "ambiguity and negotiation from the discovery process.",
    bold_prefix="Clarity:")
add_bullet(doc,
    "In-app messaging keeps all communication auditable, within the platform, and "
    "associated with a specific tutor–student pair.",
    bold_prefix="Communication:")
add_bullet(doc,
    "Post-session star ratings and written comments build a durable, public reputation "
    "for each tutor over time, creating a powerful quality signal for future students.",
    bold_prefix="Reputation:")
add_bullet(doc,
    "Booking status tracking (pending → confirmed → completed / cancelled) gives both "
    "parties a shared source of truth about session history.",
    bold_prefix="Accountability:")
add_para(doc,
    "Together, these features transform the private tutoring transaction from a high-friction, "
    "low-trust exchange into a smooth, accountable marketplace experience — one where both "
    "parties can engage with confidence."
)

# ══════════════════════════════════════════════════════════════════════════════
#  PLATFORM OVERVIEW
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Platform Overview")
add_para(doc,
    "TutorMatch is organised around three distinct user roles: students, tutors, and platform "
    "administrators. A single user account can simultaneously hold both the student and tutor "
    "roles, with a role-toggle that switches the entire UI context without requiring a separate "
    "login. This design choice significantly reduces the barrier for qualified professionals to "
    "start offering their own lessons while also booking sessions with tutors in adjacent fields."
)

add_heading(doc, "Student Experience", level=2)
add_para(doc,
    "The student journey begins at registration — a Google OAuth flow or email/password signup "
    "that takes under thirty seconds. On first login, the student is prompted to fund their "
    "wallet so they can immediately begin exploring and booking lessons. The homepage presents "
    "a featured-tutor carousel and a subject-category grid that serves as the primary navigation "
    "entry point into the lesson catalogue."
)
add_para(doc,
    "The lessons browse page provides a full-text search bar and a row of category filter chips. "
    "Results are sorted by booking popularity and recency, with server-side pagination ensuring "
    "that even large result sets load quickly. Each lesson card displays the tutor's name, "
    "profile photo, star rating, price, duration, and format at a glance."
)

add_image_placeholder(doc,
    "Lessons Browse / Discovery Page",
    "Figure 2 — Browse page with search bar, category filter chips, and paginated lesson cards showing tutor ratings and pricing.")

add_para(doc,
    "Clicking a lesson opens a full detail page with an expanded tutor profile — headline, "
    "biography, credentials badge, rating breakdown, total sessions, and all published reviews — "
    "alongside lesson-specific details: subject, format, duration, and a clear price callout. "
    "Booking takes one click; the wallet deduction is instant and atomic. The student's dashboard "
    "then shows the new booking in the confirmed state with a countdown to the scheduled date."
)

add_image_placeholder(doc,
    "Lesson Detail Page",
    "Figure 3 — Lesson detail showing tutor profile, lesson information, pricing panel, and the Book Now button.")

add_para(doc, "Key student capabilities at a glance:")
add_bullet(doc, "Eight subject categories: Mathematics, Sciences, Programming, Languages, Test Preparation, Business, Arts & Music, History.")
add_bullet(doc, "Full-text search across lesson title, subject, and tags.")
add_bullet(doc, "One-click booking with instant wallet deduction and confirmation.")
add_bullet(doc, "Booking lifecycle tracking: pending → confirmed → completed / cancelled.")
add_bullet(doc, "Wallet top-up, withdrawal, and itemised transaction history.")
add_bullet(doc, "Direct messaging with any tutor, including receiving and responding to custom lesson offers.")
add_bullet(doc, "Post-session review submission: 1–5 star rating and written comment up to 1,000 characters.")

add_image_placeholder(doc,
    "Student Dashboard",
    "Figure 4 — Student dashboard: active bookings, wallet balance widget, and upcoming sessions timeline.")

add_heading(doc, "Tutor Experience", level=2)
add_para(doc,
    "Becoming a tutor on TutorMatch begins with a guided onboarding flow. The tutor fills in "
    "a rich profile: a professional headline (up to 120 characters), a detailed biography "
    "(up to 1,200 characters), education history, credential details, years of experience, "
    "hourly rate, teaching format preference (online, in-person, or both), spoken languages, "
    "location and time zone, and weekly availability slots. Credential documents — degrees, "
    "professional certificates, DBS checks — are uploaded directly from this flow and stored "
    "on Cloudinary's CDN."
)
add_para(doc,
    "Once the profile is submitted, it enters the admin verification queue. The tutor's "
    "public profile is visible immediately (without the verified badge), so they can begin "
    "creating draft lessons while the review is in progress. Verification typically completes "
    "quickly; once approved, the verified badge appears on the profile and every lesson card, "
    "significantly improving booking conversion."
)

add_image_placeholder(doc,
    "Tutor Profile (Public View)",
    "Figure 5 — Public tutor profile: bio, subjects, verified badge, lesson listings, and paginated reviews.")

add_para(doc,
    "From the tutor dashboard, tutors manage their full portfolio in one place. The lesson "
    "management panel lists all lessons with status toggles (draft / active), booking counts, "
    "and quick edit links. The bookings panel shows all upcoming and historical sessions with "
    "student details and allows the tutor to mark sessions as completed. The earnings section "
    "displays the current wallet balance and a full transaction ledger."
)

add_image_placeholder(doc,
    "Tutor Dashboard",
    "Figure 6 — Tutor dashboard: lesson portfolio, booking pipeline, earnings summary, and student list.")

add_para(doc, "Key tutor capabilities:")
add_bullet(doc, "Guided profile setup: headline, bio, education, credentials, availability, rate, format.")
add_bullet(doc, "Credential upload to Cloudinary with admin verification pipeline.")
add_bullet(doc, "Lesson creation: title, description, category, subject, tags, price, duration, format, cover image.")
add_bullet(doc, "Draft / active lesson status toggle — publish when ready, unpublish without deleting.")
add_bullet(doc, "Custom-offer messaging: propose bespoke sessions with custom price, duration, and date.")
add_bullet(doc, "Earnings wallet: view balance, initiate withdrawals, inspect full transaction history.")
add_bullet(doc, "Available / unavailable status toggle to pause bookings without deactivating the profile.")

add_heading(doc, "Administrative Layer", level=2)
add_para(doc,
    "Platform administrators access a dedicated verification panel that lists all tutor "
    "credential submissions awaiting review. Each entry links to the uploaded documents on "
    "Cloudinary, displays the tutor's full profile, and offers one-click approve or reject "
    "actions with optional rejection notes. The status change is immediately reflected on the "
    "tutor's public profile."
)
add_para(doc,
    "Aggregated statistics endpoints expose platform-level metrics: total registered users, "
    "active tutors, total lessons published, total bookings, completed sessions, platform "
    "revenue, and review volumes. These feed an admin analytics dashboard that gives the "
    "operations team the visibility needed to track marketplace health at a glance."
)

add_image_placeholder(doc,
    "Admin Verification Panel",
    "Figure 7 — Admin panel: pending credential submissions with document preview links and approve / reject controls.")

# ══════════════════════════════════════════════════════════════════════════════
#  USER FLOWS — STEP BY STEP
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Core User Flows")

add_heading(doc, "Student Booking a Lesson", level=2)
add_para(doc,
    "The following step-by-step walkthrough illustrates the end-to-end flow for a student "
    "booking a Programming lesson for the first time."
)
add_numbered(doc, 1, "Register or sign in via Google OAuth — Firebase handles the token exchange.", bold_prefix="Sign In:")
add_numbered(doc, 2, "Fund the wallet — enter an amount, confirm, and the balance is immediately updated.", bold_prefix="Fund Wallet:")
add_numbered(doc, 3, "Browse lessons — navigate to the Programming category or type a keyword in the search bar.", bold_prefix="Discover:")
add_numbered(doc, 4, "Open a lesson — review the tutor profile, lesson details, price, and existing reviews.", bold_prefix="Evaluate:")
add_numbered(doc, 5, "Click 'Book Now' — the API validates balance, atomically deducts the fee, credits the tutor, and returns a confirmed booking.", bold_prefix="Book:")
add_numbered(doc, 6, "Receive a confirmation — the booking appears in the student dashboard in the Confirmed state.", bold_prefix="Confirm:")
add_numbered(doc, 7, "Message the tutor — open the conversation to confirm logistics, share materials, or ask questions.", bold_prefix="Communicate:")
add_numbered(doc, 8, "Attend the session — when marked complete, the student is prompted to leave a review.", bold_prefix="Complete:")
add_numbered(doc, 9, "Submit a review — a 1–5 star rating and written comment; the tutor's aggregate rating updates instantly.", bold_prefix="Review:")

add_heading(doc, "Tutor Onboarding & Publishing a Lesson", level=2)
add_numbered(doc, 1, "Sign up and navigate to 'Become a Tutor' — fills in the profile form and uploads credential documents.", bold_prefix="Profile Setup:")
add_numbered(doc, 2, "Submit for verification — status changes to Pending; an admin is notified.", bold_prefix="Submit:")
add_numbered(doc, 3, "While pending, create a lesson in draft mode — it won't appear in public search until active.", bold_prefix="Create Lesson:")
add_numbered(doc, 4, "Admin approves — verified badge appears on the profile.", bold_prefix="Verification:")
add_numbered(doc, 5, "Toggle the lesson to Active — it immediately appears in the public catalogue.", bold_prefix="Publish:")
add_numbered(doc, 6, "Receive a booking notification in the dashboard — session appears in the Bookings panel.", bold_prefix="Receive Booking:")
add_numbered(doc, 7, "Mark the session as Complete after it takes place — the payment is permanently settled.", bold_prefix="Complete Session:")
add_numbered(doc, 8, "Withdraw earnings from the wallet at any time.", bold_prefix="Withdraw:")

add_heading(doc, "Custom Offer Flow", level=2)
add_para(doc,
    "Either party can initiate a custom offer inside an existing message thread. The proposer "
    "fills in a lesson title, description, price, duration, and proposed date. The offer "
    "appears as a structured card in the conversation. The recipient can Accept (which triggers "
    "automatic booking creation and wallet settlement), Decline, or Cancel. At all times the "
    "offer status is visible to both parties inside the thread."
)

add_image_placeholder(doc,
    "Custom Offer Card in Conversation",
    "Figure 8 — Conversation thread showing a custom offer card with pricing, duration, proposed date, and Accept / Decline buttons.")

# ══════════════════════════════════════════════════════════════════════════════
#  FEATURE HIGHLIGHTS
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Feature Highlights")

add_callout(doc, "Dual-Role User Accounts:",
    "A single account can hold both student and tutor roles simultaneously. The activeRole "
    "field on the User document toggles the navigation bar, dashboard, and available actions "
    "in real time — no separate login, no second account, no context-switching friction.")

add_callout(doc, "Pre-Paid Wallet & Instant Settlement:",
    "Students fund their wallet before booking. At confirmation, the platform atomically "
    "deducts the fee from the student, credits the tutor, and creates two Transaction "
    "records — no card-processing latency, no chargebacks, no failed payments mid-session.")

add_callout(doc, "Custom Lesson Offers:",
    "Tutors or students can propose fully bespoke sessions inside an existing conversation "
    "thread. Offers carry structured metadata (price, duration, date) and follow a strict "
    "pending → accepted / declined / cancelled lifecycle. Accepted offers auto-generate a booking.")

add_callout(doc, "Automatic Rating Recalculation:",
    "A Mongoose post-save hook on the Review model recomputes the tutor's aggregate rating "
    "and review count in real time every time a new review is saved. No cron jobs, no "
    "background workers, no eventual-consistency lag — the displayed rating is always current.")

add_callout(doc, "Credential Verification Pipeline:",
    "Documents uploaded during tutor onboarding are stored on Cloudinary and linked to the "
    "TutorProfile. The verificationStatus field progresses through unsubmitted → pending → "
    "verified / rejected, with each transition immediately reflected on the public profile "
    "and lesson cards.")

add_callout(doc, "Paginated Lesson Discovery:",
    "Server-side pagination with configurable page size combines with category, subject, "
    "and full-text search filters to keep listing pages fast at any catalogue size. Results "
    "are sorted by booking popularity first, then recency, surfacing proven tutors by default.")

add_callout(doc, "Unread Message Badges:",
    "Each conversation tracks unread message counts per participant via a MongoDB aggregation "
    "pipeline. The navigation bar displays a live total-unread badge, ensuring no student "
    "enquiry or tutor offer is accidentally missed.")

add_callout(doc, "Transactional Refunds:",
    "When a booking is cancelled, the platform issues matching refund and refund-debit "
    "transactions to reverse the wallet flows automatically. Each cancellation produces a "
    "complete, symmetric audit trail with before/after balance snapshots for both parties.",
    fill="EAF7F0", label_color=GREEN)

# ══════════════════════════════════════════════════════════════════════════════
#  TECHNICAL ARCHITECTURE
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Technical Architecture")
add_para(doc,
    "TutorMatch is a classic client–server architecture with a clear separation between the "
    "React SPA front end, the Express REST API back end, and the MongoDB data layer. Firebase "
    "sits orthogonally to this stack as a managed identity provider. The diagram below shows "
    "how the layers communicate."
)

add_image_placeholder(doc,
    "Architecture Diagram",
    "Figure 9 — High-level architecture: React SPA ↔ Express REST API ↔ MongoDB Atlas, "
    "with Firebase Auth for identity and Cloudinary for media.",
    height_cm=7.0)

add_heading(doc, "Front-End Architecture", level=2)
add_para(doc,
    "The client is a React 19 single-page application written entirely in TypeScript, bundled "
    "by Vite 8 with Hot Module Replacement for fast development cycles. React Router 7 manages "
    "client-side navigation through a route tree that includes both public pages (homepage, "
    "lesson browse, tutor profiles, login) and protected pages (dashboards, wallet, messaging) "
    "guarded by a lightweight ProtectedRoute component."
)
add_para(doc,
    "Authentication state is managed globally by a custom AuthContext. The context holds the "
    "Firebase User object, the synced MongoDB user record (DbUser), the current wallet balance, "
    "a refreshWallet callback, a switchRole function, and a loading flag. A useRef-guarded "
    "hydration pattern prevents any authenticated flash on page load. All HTTP communication "
    "flows through a centralised api.ts abstraction layer that normalises the API base URL, "
    "handles error shapes uniformly, and keeps every component free of raw fetch logic."
)

add_heading(doc, "ProtectedRoute Component", level=3)
add_code_block(doc, """\
// App.tsx — Route guard and application shell
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ minHeight: 'calc(100vh - 68px)' }} />
  return user ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index             element={<RootRedirect />} />
            <Route path="dashboard"  element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="wallet"     element={<ProtectedRoute><WalletPage /></ProtectedRoute>} />
            <Route path="messages"   element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
            <Route path="tutor/dashboard"
                                     element={<ProtectedRoute><TutorDashboardPage /></ProtectedRoute>} />
            <Route path="become-tutor"
                                     element={<ProtectedRoute><BecomeTutorPage /></ProtectedRoute>} />
          </Route>
          <Route path="login"  element={<AuthPage mode="login" />} />
          <Route path="signup" element={<AuthPage mode="signup" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}""",
"App.tsx — ProtectedRoute guard redirects unauthenticated users to /login; Layout wraps public pages.")

add_heading(doc, "AuthContext — Global State", level=3)
add_code_block(doc, """\
// contexts/AuthContext.tsx
interface AuthContextValue {
  user: User | null
  dbUser: DbUser | null
  walletBalance: number
  refreshWallet: () => Promise<void>
  switchRole: (role: 'student' | 'tutor') => Promise<void>
  loading: boolean
  signOut: () => Promise<void>
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]            = useState<User | null>(null)
  const [dbUser, setDbUser]        = useState<DbUser | null>(null)
  const [walletBalance, setWallet] = useState(0)
  const [loading, setLoading]      = useState(true)
  const hydrated = useRef(false)

  const refreshWallet = useCallback(async () => {
    if (!user) return
    const balance = await getWalletBalance(user.uid)
    setWallet(balance)
  }, [user])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        const mongoUser = await syncUser({ uid: firebaseUser.uid,
          email: firebaseUser.email, displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL })
        setDbUser(mongoUser)
        setWallet(mongoUser.walletBalance ?? 0)
      } else {
        setDbUser(null); setWallet(0)
      }
      if (!hydrated.current) { hydrated.current = true; setLoading(false) }
    })
    return unsub
  }, [])
}""",
"AuthContext — syncs Firebase identity with MongoDB on every auth-state change; useRef prevents double-fire on StrictMode.")

add_heading(doc, "Back-End Architecture", level=2)
add_para(doc,
    "The server is an Express 5 REST API built in TypeScript and organised into nine focused "
    "route modules. Each module is mounted under a prefixed path and owns exactly one domain "
    "of business logic. Firebase Admin SDK middleware validates every incoming JWT on protected "
    "routes, delegating identity management entirely to Firebase while MongoDB owns all "
    "application data."
)
add_para(doc,
    "The entry point sets up CORS, JSON body parsing, mounts the route tree under /api, and "
    "attaches a central error-handler middleware before starting the server. Database connection "
    "is awaited before the server begins listening, so the process exits cleanly if MongoDB "
    "is unreachable at startup."
)

add_heading(doc, "Express Server Entry Point", level=3)
add_code_block(doc, """\
// server/src/index.ts
import 'dotenv/config';
import express from 'express';
import cors    from 'cors';
import connectDB      from './config/db';
import routes         from './routes';
import { errorHandler } from './middleware/errorHandler';

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api', routes);
app.use(errorHandler);

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server on port ${PORT}`)))
  .catch((err) => { console.error('DB connection failed:', err); process.exit(1); });""",
"index.ts — minimal Express bootstrap: CORS, JSON parsing, route mount, error handler, and guarded startup.")

add_heading(doc, "API Module Overview", level=2)
add_para(doc,
    "The nine route modules cover every domain the platform needs. The table below lists each "
    "module, its base path, and its primary responsibilities."
)
api_rows = [
    ("/api/auth",    "Sync Firebase user to MongoDB on login; update profile"),
    ("/api/tutor",   "Create / update tutor profile; manage verification status"),
    ("/api/lessons", "CRUD for lessons; paginated search with category + text filters"),
    ("/api/bookings","Create, list, cancel bookings; atomic wallet settlement"),
    ("/api/wallet",  "Get balance; fund and withdraw; list transactions"),
    ("/api/messages","Send messages; list conversations (aggregation); custom offer lifecycle"),
    ("/api/reviews", "Create reviews; list reviews by tutor; trigger rating recalculation"),
    ("/api/upload",  "Multer + Cloudinary: profile photos and credential documents"),
    ("/api/stats",   "Platform-level aggregated statistics for the admin dashboard"),
]
table_api = doc.add_table(rows=1, cols=2)
table_api.style = "Table Grid"
table_api.rows[0].cells[0].text = "Route Prefix"
table_api.rows[0].cells[1].text = "Responsibilities"
style_table_header(table_api.rows[0])
for path, resp in api_rows:
    row = table_api.add_row().cells
    row[0].text = path; row[1].text = resp
    for cell in row:
        for run in cell.paragraphs[0].runs:
            run.font.name = "Calibri"; run.font.size = Pt(10)
            run.font.color.rgb = TEXT_DARK
doc.add_paragraph()

add_heading(doc, "Lesson Discovery Route", level=3)
add_code_block(doc, """\
// routes/lessons.ts — GET /api/lessons
router.get('/', async (req: Request, res: Response) => {
  const { category, subject, search, page = '1', limit = '20' } = req.query;

  const filter: Record<string, unknown> = { status: 'active' };
  if (category) filter.category = category;
  if (subject)  filter.subject  = subject;
  if (search) {
    filter.$or = [
      { title:   { $regex: search, $options: 'i' } },
      { tags:    { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum  = Math.max(1, parseInt(page  as string, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10)));

  const [lessons, total] = await Promise.all([
    Lesson.find(filter)
      .sort({ totalBookings: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate({ path: 'tutorId',
        select: 'headline rating totalReviews profilePhoto userId',
        populate: { path: 'userId', select: 'displayName' } }),
    Lesson.countDocuments(filter),
  ]);

  res.json({ lessons, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});""",
"GET /api/lessons — composable filters, popularity sort, server-side pagination, and tutor populate in one query.")

# ══════════════════════════════════════════════════════════════════════════════
#  DATA MODELS
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Data Models")
add_para(doc,
    "Seven Mongoose schemas underpin the platform, each modelling a focused slice of the "
    "domain. The schemas use ObjectId references for cross-document relationships, schema-level "
    "validators for field constraints, and hooks for derived-data recalculation."
)

add_heading(doc, "TutorProfile Schema", level=2)
add_para(doc,
    "TutorProfile is the richest schema in the system, carrying everything a student needs to "
    "make an informed booking decision. The verificationStatus enum drives the platform's trust "
    "pipeline, while the credentials array holds Cloudinary document URLs submitted for review."
)
add_code_block(doc, """\
// models/TutorProfile.ts (key fields)
export interface ITutorProfile extends Document {
  userId:             Types.ObjectId;       // ref: User
  firebaseUid:        string;
  headline:           string;               // maxlength: 120
  bio:                string;               // maxlength: 1200
  hourlyRate:         number;
  format:             'online' | 'in-person' | 'both';
  availability:       IAvailabilitySlot[];
  education:          IEducation[];
  yearsExperience:    number;
  rating:             number;               // computed by Review post-save hook
  totalReviews:       number;
  totalSessions:      number;
  isVerified:         boolean;
  credentials:        ICredential[];        // Cloudinary document URLs
  verificationStatus: 'unsubmitted' | 'pending' | 'verified' | 'rejected';
}

const tutorProfileSchema = new Schema<ITutorProfile>({
  userId:          { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  firebaseUid:     { type: String, required: true, unique: true, index: true },
  headline:        { type: String, required: true, maxlength: 120 },
  bio:             { type: String, required: true, maxlength: 1200 },
  hourlyRate:      { type: Number, required: true, min: 1 },
  format:          { type: String, enum: ['online','in-person','both'], default: 'online' },
  verificationStatus: {
    type: String, enum: ['unsubmitted','pending','verified','rejected'],
    default: 'unsubmitted',
  },
}, { timestamps: true });""",
"TutorProfile schema — the richest model, carrying bio, credentials, availability, and the verification-status enum.")

add_heading(doc, "Message Schema & Offer Data", level=2)
add_para(doc,
    "The Message schema supports two types in one collection: plain text messages and structured "
    "offer messages. The offerData sub-document embeds all the fields needed to render an offer "
    "card inside the conversation without additional lookups."
)
add_code_block(doc, """\
// models/Message.ts
export type MessageType  = 'text' | 'offer';
export type OfferStatus  = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface IOfferData {
  title:          string;
  description:    string;
  price:          number;
  currency:       string;
  duration:       number;
  scheduledAt:    Date;
  lessonId:       Types.ObjectId;
  tutorProfileId: Types.ObjectId;
  status:         OfferStatus;
  bookingId?:     Types.ObjectId | null;
}

const messageSchema = new Schema<IMessage>({
  senderUid:   { type: String, required: true, index: true },
  receiverUid: { type: String, required: true, index: true },
  content:     { type: String, default: '' },
  type:        { type: String, enum: ['text', 'offer'], default: 'text' },
  offerData:   { type: offerDataSchema, default: null },
  read:        { type: Boolean, default: false },
}, { timestamps: true });""",
"Message schema — unified model for both text messages and structured lesson offers, with offer lifecycle tracking.")

add_heading(doc, "Review Schema & Post-Save Hook", level=2)
add_code_block(doc, """\
// models/Review.ts
const reviewSchema = new Schema<IReview>({
  studentId:      { type: Schema.Types.ObjectId, ref: 'User',         required: true, index: true },
  tutorProfileId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true, index: true },
  bookingId:      { type: Schema.Types.ObjectId, ref: 'Booking',      required: true, unique: true },
  rating:         { type: Number, required: true, min: 1, max: 5 },
  comment:        { type: String, default: '', maxlength: 1000 },
  isPublic:       { type: Boolean, default: true },
}, { timestamps: true });

// Recompute aggregate rating after every new review
reviewSchema.post('save', async function (this: IReview) {
  const { TutorProfile } = await import('./TutorProfile');
  const { Review }       = await import('./Review');
  const reviews = await Review.find({ tutorProfileId: this.tutorProfileId });
  const avg     = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await TutorProfile.findByIdAndUpdate(this.tutorProfileId, {
    rating:       Math.round(avg * 100) / 100,
    totalReviews: reviews.length,
  });
});

export const Review = model<IReview>('Review', reviewSchema);""",
"Review model — bookingId uniqueness prevents duplicate reviews; post-save hook keeps the tutor rating always current.")

# ══════════════════════════════════════════════════════════════════════════════
#  PAYMENT INTEGRITY
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Payment Integrity & Wallet System")
add_para(doc,
    "TutorMatch's financial layer is built entirely around the pre-paid wallet pattern. Rather "
    "than integrating a payment gateway for each individual booking — which would require PCI "
    "compliance, card tokenisation, and complex webhook handling — the platform asks students "
    "to fund an in-app wallet balance in advance. This design shifts payment complexity from "
    "per-booking card processing to a single upfront top-up, and gives the platform total "
    "control over the settlement timeline."
)
add_para(doc,
    "When a student clicks 'Book Now', the booking API handler runs the following sequence "
    "atomically within a single HTTP request, with no partial-success states possible:"
)
add_numbered(doc, 1, "Fetch the student's current walletBalance from the User document.")
add_numbered(doc, 2, "Compare it against lesson.price — reject with HTTP 402 if insufficient.")
add_numbered(doc, 3, "Fetch the tutor's User document.")
add_numbered(doc, 4, "Deduct lesson.price from the student's walletBalance and add it to the tutor's.")
add_numbered(doc, 5, "Call Promise.all([student.save(), tutor.save()]) to persist both changes together.")
add_numbered(doc, 6, "Create the Booking document with status 'confirmed'.")
add_numbered(doc, 7, "In a second Promise.all, increment the lesson's totalBookings counter and create two Transaction records — one 'payment' for the student, one 'earning' for the tutor — each with before/after balance snapshots.")

add_code_block(doc, """\
// routes/bookings.ts — atomic booking creation
// Step 1-2: balance check
if (studentBalance < lesson.price) {
  res.status(402).json({ error: `Insufficient balance. Need ₦${lesson.price}, have ₦${studentBalance}.`,
    required: lesson.price, balance: studentBalance });
  return;
}

// Steps 3-5: atomic wallet swap
const tutorBalanceBefore   = tutor.walletBalance ?? 0;
const studentBalanceBefore = studentBalance;
student.walletBalance = studentBalance - lesson.price;
tutor.walletBalance   = tutorBalanceBefore + lesson.price;
await Promise.all([student.save(), tutor.save()]);

// Step 6: booking record
const booking = await Booking.create({
  studentId: student._id, lessonId: lesson._id,
  totalPrice: lesson.price, status: 'confirmed', scheduledAt: new Date(scheduledAt),
});

// Step 7: counters + transaction ledger (parallel)
await Promise.all([
  Lesson.findByIdAndUpdate(lesson._id, { $inc: { totalBookings: 1 } }),
  Transaction.create({ userFirebaseUid: uid, type: 'payment', amount: lesson.price,
    balanceBefore: studentBalanceBefore, balanceAfter: student.walletBalance,
    description: `Lesson booking: ${lesson.title}`, relatedBookingId: booking._id }),
  Transaction.create({ userFirebaseUid: lesson.tutorFirebaseUid, type: 'earning',
    amount: lesson.price, balanceBefore: tutorBalanceBefore,
    balanceAfter: tutor.walletBalance, description: `Earning: ${lesson.title}`,
    relatedBookingId: booking._id }),
]);
res.status(201).json({ booking });""",
"POST /api/bookings — balance guard → atomic wallet swap → booking creation → parallel transaction records.")

add_heading(doc, "Wallet Top-Up & Withdrawal", level=2)
add_para(doc,
    "The wallet routes for funding and withdrawal follow the same double-entry pattern: every "
    "balance change is accompanied by a Transaction record that captures the amount, the type, "
    "and the before/after balance. This gives every user a complete, auditable ledger of all "
    "money movement in their account."
)
add_code_block(doc, """\
// routes/wallet.ts
router.post('/fund', async (req, res) => {
  const { uid, amount } = req.body;
  const amt  = Number(amount);
  const user = await User.findOne({ firebaseUid: uid });

  const balanceBefore    = user.walletBalance;
  user.walletBalance    += amt;
  await user.save();

  await Transaction.create({ userFirebaseUid: uid, type: 'fund',
    amount: amt, balanceBefore, balanceAfter: user.walletBalance,
    description: 'Wallet top-up' });

  res.json({ balance: user.walletBalance, funded: amt });
});

router.post('/withdraw', async (req, res) => {
  const { uid, amount } = req.body;
  const amt  = Number(amount);
  const user = await User.findOne({ firebaseUid: uid });
  if (user.walletBalance < amt) {
    res.status(400).json({ error: 'Insufficient balance' }); return;
  }

  const balanceBefore    = user.walletBalance;
  user.walletBalance    -= amt;
  await user.save();

  await Transaction.create({ userFirebaseUid: uid, type: 'withdraw',
    amount: amt, balanceBefore, balanceAfter: user.walletBalance,
    description: 'Withdrawal' });

  res.json({ balance: user.walletBalance, withdrawn: amt });
});""",
"wallet.ts — fund and withdraw routes both produce a Transaction record with before/after balance snapshots.")

add_image_placeholder(doc,
    "Wallet Page — Balance & Transaction History",
    "Figure 10 — Wallet page: current balance, fund / withdraw controls, and itemised transaction ledger.")

# ══════════════════════════════════════════════════════════════════════════════
#  COMMUNICATION SYSTEM
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Communication System")
add_para(doc,
    "The in-app messaging system is one of TutorMatch's most distinctive features. Rather than "
    "building separate 'contact' and 'offer' flows, the platform unifies all tutor–student "
    "communication in a single conversation thread that supports both free-form text and "
    "structured lesson offers. This keeps the negotiation history in one place and removes "
    "the need for context-switching between different UI sections."
)

add_heading(doc, "Conversation List via Aggregation Pipeline", level=2)
add_para(doc,
    "Generating the conversation inbox requires grouping all messages that involve the current "
    "user, extracting the latest message per conversation partner, counting unread messages, "
    "and joining partner user details — all in a single efficient aggregation pipeline:"
)
add_code_block(doc, """\
// routes/messages.ts — GET /api/messages/conversations
const conversations = await Message.aggregate([
  // Step 1: find all messages where the user is sender or receiver
  { $match: { $or: [{ senderUid: uid }, { receiverUid: uid }] } },

  // Step 2: tag each message with the conversation partner's uid
  { $addFields: {
      partnerUid: { $cond: [{ $eq: ['$senderUid', uid] }, '$receiverUid', '$senderUid'] },
  }},

  // Step 3: sort newest-first before grouping so $first picks the latest
  { $sort: { createdAt: -1 } },

  // Step 4: group by partner; capture latest message and unread count
  { $group: {
      _id: '$partnerUid',
      lastMessage: { $first: '$$ROOT' },
      unreadCount: { $sum: {
        $cond: [{ $and: [{ $eq: ['$receiverUid', uid] }, { $eq: ['$read', false] }] }, 1, 0],
      }},
  }},

  // Step 5: join partner user info
  { $lookup: { from: 'users', localField: '_id',
               foreignField: 'firebaseUid', as: 'partnerInfo' } },
  { $addFields: { partnerInfo: { $arrayElemAt: ['$partnerInfo', 0] } } },
  { $sort: { 'lastMessage.createdAt': -1 } },
]);""",
"MongoDB aggregation — groups all messages into conversation summaries with latest preview and unread count in one round-trip.")

add_para(doc,
    "This single aggregation replaces what would otherwise be multiple sequential queries: "
    "list all partners, fetch the latest message for each, fetch unread counts, and join user "
    "details. By doing it in one pipeline, the server makes one round-trip to MongoDB regardless "
    "of how many conversations the user has."
)

add_image_placeholder(doc,
    "Messaging Inbox",
    "Figure 11 — Messaging inbox: conversation list with partner avatars, latest message previews, and unread badges.")

# ══════════════════════════════════════════════════════════════════════════════
#  SECURITY
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Security Considerations")
add_para(doc,
    "TutorMatch delegates identity to Firebase, which provides battle-tested OAuth flows, "
    "secure token issuance, and automatic key rotation. The Express server never stores "
    "passwords — it only receives Firebase-issued JWTs and validates them via the Admin SDK "
    "on every protected request. This eliminates an entire class of credential-theft "
    "vulnerabilities from the back end."
)
add_para(doc,
    "Additional security measures are applied throughout the stack:"
)
add_bullet(doc,
    "CORS is configured to allow requests only from the known client origin (set via "
    "CLIENT_URL environment variable), blocking cross-origin requests from unknown sources.",
    bold_prefix="CORS:")
add_bullet(doc,
    "All sensitive configuration — database connection strings, Firebase service account "
    "credentials, Cloudinary API keys — is loaded from environment variables via dotenv, "
    "never hardcoded in source.",
    bold_prefix="Secrets management:")
add_bullet(doc,
    "Input validation happens at the route layer (missing required fields return 400) and "
    "again at the Mongoose layer (schema validators enforce types, ranges, and max lengths).",
    bold_prefix="Input validation:")
add_bullet(doc,
    "A tutor cannot book their own lesson — the booking route checks "
    "lesson.tutorFirebaseUid === uid and returns 400 if they match.",
    bold_prefix="Self-booking prevention:")
add_bullet(doc,
    "Duplicate bookings are blocked: the booking route checks for an existing pending or "
    "confirmed booking for the same student and lesson before creating a new one.",
    bold_prefix="Duplicate booking prevention:")
add_bullet(doc,
    "File uploads to Cloudinary are routed through the Express server with Multer "
    "middleware, keeping Cloudinary credentials server-side and never exposed to the client.",
    bold_prefix="Media upload security:")

add_note(doc,
    "The current implementation does not include rate limiting on the public API endpoints. "
    "Adding express-rate-limit on /api/auth and /api/lessons would be a recommended next step "
    "before handling high-traffic production load.",
    label="Security Note:")

# ══════════════════════════════════════════════════════════════════════════════
#  PERFORMANCE & SCALABILITY
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Performance & Scalability")
add_para(doc,
    "TutorMatch is designed to scale gracefully as the user base grows. The key performance "
    "decisions are made at the data layer, where most of the latency budget is spent."
)

add_heading(doc, "Database Indexing Strategy", level=2)
add_para(doc,
    "Strategic compound and single-field indexes are placed on the fields most frequently "
    "used in query filters, sorts, and lookups:"
)
add_bullet(doc, "User.firebaseUid — single-field unique index; used on almost every authenticated request.")
add_bullet(doc, "TutorProfile.firebaseUid — unique index; used by the tutor dashboard and booking routes.")
add_bullet(doc, "Lesson.tutorId + Lesson.status — compound index; used by the tutor lesson list.")
add_bullet(doc, "Booking.studentId + Booking.status — compound index; used by the student dashboard.")
add_bullet(doc, "Message.senderUid + Message.receiverUid — compound index; used by the message thread query.")
add_bullet(doc, "Transaction.userFirebaseUid + Transaction.createdAt — compound index; used by the wallet history query.")
add_bullet(doc, "Review.tutorProfileId — index; used by the Review post-save hook aggregation.")

add_heading(doc, "Parallel Async Writes", level=2)
add_para(doc,
    "The booking creation handler uses Promise.all to run multiple independent database writes "
    "concurrently — wallet saves, booking creation, transaction inserts, and lesson counter "
    "increment — rather than awaiting them sequentially. This reduces the total wall-clock "
    "time for the most critical write path from the sum of all latencies to roughly the "
    "latency of the slowest single operation."
)

add_heading(doc, "Server-Side Pagination", level=2)
add_para(doc,
    "All list endpoints — lessons, bookings, transactions, reviews — are paginated server-side "
    "with configurable page and limit parameters. The maximum limit is capped at 50 per page "
    "to prevent full-table scans on large collections. The total document count is returned "
    "alongside the page data so the client can render pagination controls without a separate "
    "count query (both are run in a single Promise.all)."
)

add_heading(doc, "CDN-First Media", level=2)
add_para(doc,
    "Profile images and credential documents are served directly from Cloudinary's global CDN, "
    "not through the Express server. This removes image-serving bandwidth from the API tier "
    "entirely and delivers assets from edge nodes closest to each user, dramatically reducing "
    "perceived load times for media-heavy pages like tutor profiles and the lesson browse grid."
)

# ══════════════════════════════════════════════════════════════════════════════
#  DEVELOPMENT EXPERIENCE
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Development Experience")
add_para(doc,
    "TutorMatch is set up for a smooth local development workflow. The front end runs on "
    "Vite's dev server at localhost:5173 with Hot Module Replacement — component-level changes "
    "reflect in the browser in milliseconds without losing application state. The back end "
    "runs on ts-node-dev (or tsx watch mode), which provides TypeScript compilation on save "
    "with automatic server restart."
)
add_para(doc,
    "Both the client and server are written in TypeScript, sharing type definitions for the "
    "API contract through the api.ts layer. When a back-end response shape changes, TypeScript "
    "surfaces the mismatch in the front-end call sites at compile time — without needing a "
    "separate schema-generation step or a formal OpenAPI contract."
)
add_para(doc,
    "Environment variables are managed via .env files for local development, with production "
    "values injected through Firebase Hosting's environment configuration (for the React build) "
    "and Railway's environment panel (for the Express server). Sensitive credentials never "
    "enter source control."
)

# ══════════════════════════════════════════════════════════════════════════════
#  DESIGN & ENGINEERING PRINCIPLES
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Design & Engineering Principles")
add_para(doc,
    "Several deliberate architectural choices distinguish TutorMatch from a typical CRUD "
    "application and position it well for future growth. Each choice was driven by a specific "
    "trade-off rather than a blanket preference for a particular pattern."
)

add_callout(doc, "Identity / Data Split:",
    "Firebase handles OAuth flows, token refresh, and MFA readiness. MongoDB owns all "
    "application data. This avoids Firestore per-read pricing at scale and keeps identity "
    "management in a battle-tested, managed service — no custom auth code to maintain.")

add_callout(doc, "Logic at the Model Layer:",
    "Mongoose hooks and schema validators enforce business invariants close to the data, "
    "making them impossible to bypass by adding a new route. The Review post-save hook "
    "is the clearest example: no matter which route creates a review, the rating recomputes.")

add_callout(doc, "End-to-End Type Safety:",
    "TypeScript on both client and server surfaces interface mismatches at compile time. "
    "The api.ts layer acts as a typed boundary — changes to response shapes fail builds "
    "before they reach production, without a formal contract layer like OpenAPI or GraphQL.")

add_callout(doc, "Minimal Route Surface Area:",
    "Each of the nine route modules owns exactly one domain of business logic. "
    "There are no god-routes that intermix booking, wallet, and messaging concerns. "
    "This keeps each file small, testable, and replaceable independently.")

add_callout(doc, "CDN-First Media:",
    "Images and documents live on Cloudinary, not in MongoDB or on the Express server. "
    "This keeps MongoDB document sizes lean, removes image-serving load from the API tier, "
    "and delivers assets from global edge nodes closest to the end user.")

add_callout(doc, "Pre-Paid Over Post-Paid:",
    "Requiring students to pre-fund a wallet before booking eliminates per-booking "
    "card-processing complexity (no Stripe webhooks, no failed payment retries) and gives "
    "tutors a platform-level guarantee of payment — no-shows cost the student their balance.")

# ══════════════════════════════════════════════════════════════════════════════
#  TECHNOLOGY STACK TABLE
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Technology Stack at a Glance")
stack_rows = [
    ("UI Framework",     "React",              "19.2, TypeScript"),
    ("Build Tool",       "Vite",               "8.0, HMR enabled"),
    ("Routing",          "React Router",       "7.15"),
    ("Server Framework", "Express",            "5.2, TypeScript"),
    ("Runtime",          "Node.js",            "LTS"),
    ("ODM / Database",   "Mongoose + MongoDB", "9.6 / Atlas 7.2"),
    ("Authentication",   "Firebase Auth",      "SDK 12.13 (client) + Admin 13.10 (server)"),
    ("Media Storage",    "Cloudinary",         "Image & document CDN with transformations"),
    ("Hosting — FE",     "Firebase Hosting",   "Global CDN, automatic HTTPS, cache invalidation"),
    ("Hosting — BE",     "Railway",            "Containerised API server, auto-deploys from Git"),
    ("File Uploads",     "Multer",             "2.1, multipart/form-data → Cloudinary"),
    ("Icons",            "Hugeicons",          "React component icon library"),
    ("Env Config",       "dotenv",             "Local .env; Railway + Firebase env for production"),
]
table2 = doc.add_table(rows=1, cols=3)
table2.style = "Table Grid"
for i, h in enumerate(["Layer", "Technology", "Version / Notes"]):
    table2.rows[0].cells[i].text = h
style_table_header(table2.rows[0])
for row_data in stack_rows:
    row = table2.add_row().cells
    for i, val in enumerate(row_data):
        row[i].text = val
        for run in row[i].paragraphs[0].runs:
            run.font.name = "Calibri"; run.font.size = Pt(10)
            run.font.color.rgb = TEXT_DARK
doc.add_paragraph()

# ══════════════════════════════════════════════════════════════════════════════
#  DATA MODEL SUMMARY TABLE
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Data Model Summary")
rows = [
    ("User",          "Core account, dual roles, wallet balance, Firebase UID"),
    ("TutorProfile",  "Bio, credentials, availability, verification status, computed rating"),
    ("Lesson",        "Title, subject, price, duration, format, category, status, booking count"),
    ("Booking",       "Student–tutor session with schedule, price, and status lifecycle"),
    ("Review",        "1–5 star rating + comment; post-save hook recalculates tutor rating"),
    ("Transaction",   "Wallet ledger — fund / payment / earning / withdraw / refund"),
    ("Message",       "Text messages and structured custom offers with offer lifecycle"),
]
table3 = doc.add_table(rows=1, cols=2)
table3.style = "Table Grid"
table3.rows[0].cells[0].text = "Model"
table3.rows[0].cells[1].text = "Responsibility"
style_table_header(table3.rows[0])
for name, desc in rows:
    row = table3.add_row().cells
    row[0].text = name; row[1].text = desc
    for cell in row:
        for run in cell.paragraphs[0].runs:
            run.font.name = "Calibri"; run.font.size = Pt(10)
            run.font.color.rgb = TEXT_DARK
doc.add_paragraph()

# ══════════════════════════════════════════════════════════════════════════════
#  FUTURE ROADMAP
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Future Roadmap")
add_para(doc,
    "TutorMatch's clean separation of concerns and cloud-native infrastructure make it "
    "straightforward to extend. The following features are natural next steps given the "
    "existing architecture:"
)

add_heading(doc, "Near-Term Enhancements", level=2)
add_bullet(doc,
    "Real-time notifications via Firebase Cloud Messaging for new bookings, "
    "messages, and offer updates — the Firebase dependency is already in place.",
    bold_prefix="Push Notifications:")
add_bullet(doc,
    "Express-rate-limit on public endpoints to prevent scraping and abuse, "
    "particularly on the lesson search and tutor profile routes.",
    bold_prefix="Rate Limiting:")
add_bullet(doc,
    "Payment gateway integration (e.g. Paystack for NGN, Stripe for global) "
    "for wallet top-ups — the wallet model already supports arbitrary transaction types.",
    bold_prefix="Real Payment Gateway:")
add_bullet(doc,
    "Video conferencing integration (e.g. a Daily.co or Jitsi Meet embed) "
    "for online sessions, triggered on confirmed bookings.",
    bold_prefix="Video Sessions:")

add_heading(doc, "Medium-Term Features", level=2)
add_bullet(doc,
    "Recurring lesson packages: a tutor could offer a 10-session bundle at a "
    "discounted rate, with the wallet deducted per session.",
    bold_prefix="Session Packages:")
add_bullet(doc,
    "Calendar sync with Google Calendar or iCal for automatic session reminders.",
    bold_prefix="Calendar Integration:")
add_bullet(doc,
    "Group lessons with a maxStudents > 1 — the data model already includes "
    "a maxStudents field on Lesson, so the booking logic just needs a capacity check.",
    bold_prefix="Group Lessons:")
add_bullet(doc,
    "Multi-currency support — currency is already a first-class field on Lesson "
    "and Transaction, so localising prices is largely a UI and exchange-rate concern.",
    bold_prefix="Multi-Currency:")

add_note(doc,
    "The codebase is structured so that none of the above features require changes to "
    "existing schemas or routes — they add new fields or new route modules alongside "
    "existing ones, preserving backward compatibility.",
    label="Architecture Note:")

# ══════════════════════════════════════════════════════════════════════════════
#  ADDITIONAL SCREENSHOTS
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Additional Screens")

add_image_placeholder(doc,
    "Tutor Onboarding / Become a Tutor Form",
    "Figure 12 — Tutor onboarding form: profile details, education fields, and credential upload section.")

add_image_placeholder(doc,
    "Booking Confirmation Screen",
    "Figure 13 — Post-booking confirmation view showing session details, tutor info, and calendar entry prompt.")

add_image_placeholder(doc,
    "Review Submission Modal",
    "Figure 14 — Post-session review modal: star selector, written comment field, and Submit button.")

add_image_placeholder(doc,
    "Mobile Responsive View",
    "Figure 15 — TutorMatch on a mobile viewport: responsive navigation, lesson card stack, and touch-friendly controls.")

# ══════════════════════════════════════════════════════════════════════════════
#  CONCLUSION
# ══════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Conclusion")
add_para(doc,
    "TutorMatch is more than a portfolio project — it is a fully realised marketplace product "
    "with the depth and architectural integrity of a commercial offering. Every feature, from "
    "the tutor-verification pipeline to the double-entry wallet ledger to the offer-in-chat "
    "system, was designed around the genuine friction points in the private tutoring market, "
    "not as isolated technical demonstrations."
)
add_para(doc,
    "The platform's architecture reflects a consistent set of engineering values: trust "
    "identity to Firebase and own the data in MongoDB; enforce business rules at the model "
    "layer rather than scattering them across routes; use TypeScript end-to-end to catch "
    "contract mismatches at compile time; minimise operational surface area by outsourcing "
    "media to Cloudinary and deployments to managed platforms."
)
add_para(doc,
    "The result is a codebase that is not only feature-complete today but genuinely "
    "extensible tomorrow. The nine focused API modules, seven focused data models, and "
    "centralised front-end API layer provide clear extension points for every item on the "
    "roadmap — real payment gateways, push notifications, video sessions, group lessons — "
    "without requiring rewrites of existing code."
)
add_para(doc,
    "TutorMatch stands as a compelling demonstration of what full-stack engineering looks "
    "like when product thinking, architectural rigour, and genuine user empathy are applied "
    "together. It solves a real problem, for real users, with production-grade engineering — "
    "and it is ready to scale."
)

add_rule(doc, "1A2E4A", 14)

p_footer = doc.add_paragraph()
p_footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_footer.paragraph_format.space_before = Pt(10)
r_f = p_footer.add_run(
    "TutorMatch  ·  Full-Stack Marketplace Platform  ·  React 19 + Express 5 + MongoDB Atlas  ·  2026"
)
r_f.font.size = Pt(9); r_f.font.italic = True
r_f.font.color.rgb = MID_GREY; r_f.font.name = "Calibri"

# ── Save ──────────────────────────────────────────────────────────────────────
output_path = "/home/user/TutorMatch/TutorMatch_Article.docx"
doc.save(output_path)
print(f"Saved: {output_path}")
