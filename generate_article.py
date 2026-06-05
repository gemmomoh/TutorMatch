from docx import Document
from docx.shared import Pt, RGBColor, Inches, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
import copy

doc = Document()

# ── Page margins ────────────────────────────────────────────────────────────
section = doc.sections[0]
section.top_margin    = Cm(2.5)
section.bottom_margin = Cm(2.5)
section.left_margin   = Cm(3.0)
section.right_margin  = Cm(3.0)

# ── Colour palette ───────────────────────────────────────────────────────────
NAVY       = RGBColor(0x1A, 0x2E, 0x4A)   # deep navy  – headings
TEAL       = RGBColor(0x00, 0x8B, 0x8B)   # dark cyan  – accents / sub-heads
LIGHT_GREY = RGBColor(0xF4, 0xF6, 0xF9)   # box background
TEXT_DARK  = RGBColor(0x1C, 0x1C, 0x2E)   # body text
MID_GREY   = RGBColor(0x55, 0x5F, 0x6E)   # meta/caption

# ── Helper: add a solid horizontal rule ─────────────────────────────────────
def add_rule(doc, color_hex="1A2E4A", thickness=12):
    p = doc.add_paragraph()
    pPr = p._p.get_or_add_pPr()
    pBdr = OxmlElement("w:pBdr")
    bottom = OxmlElement("w:bottom")
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), str(thickness))
    bottom.set(qn("w:space"), "1")
    bottom.set(qn("w:color"), color_hex)
    pBdr.append(bottom)
    pPr.append(pBdr)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.space_before = Pt(0)
    return p

# ── Helper: styled paragraph ─────────────────────────────────────────────────
def add_para(doc, text, size=11, bold=False, italic=False,
             color=TEXT_DARK, align=WD_ALIGN_PARAGRAPH.JUSTIFY,
             space_before=4, space_after=6):
    p = doc.add_paragraph()
    p.alignment = align
    p.paragraph_format.space_before = Pt(space_before)
    p.paragraph_format.space_after  = Pt(space_after)
    run = p.add_run(text)
    run.font.size   = Pt(size)
    run.font.bold   = bold
    run.font.italic = italic
    run.font.color.rgb = color
    run.font.name   = "Calibri"
    return p

# ── Helper: section heading ──────────────────────────────────────────────────
def add_heading(doc, text, level=1):
    if level == 1:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(18)
        p.paragraph_format.space_after  = Pt(4)
        run = p.add_run(text.upper())
        run.font.size   = Pt(15)
        run.font.bold   = True
        run.font.color.rgb = NAVY
        run.font.name   = "Calibri"
        add_rule(doc, "008B8B", 8)
    elif level == 2:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(12)
        p.paragraph_format.space_after  = Pt(3)
        run = p.add_run(text)
        run.font.size   = Pt(12)
        run.font.bold   = True
        run.font.color.rgb = TEAL
        run.font.name   = "Calibri"
    return p

# ── Helper: bullet point ─────────────────────────────────────────────────────
def add_bullet(doc, text, sub=False):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.left_indent   = Cm(1.0 if not sub else 2.0)
    p.paragraph_format.space_before  = Pt(1)
    p.paragraph_format.space_after   = Pt(2)
    run = p.add_run(text)
    run.font.size  = Pt(10.5)
    run.font.name  = "Calibri"
    run.font.color.rgb = TEXT_DARK
    return p

# ── Helper: highlight box (shaded paragraph) ────────────────────────────────
def add_callout(doc, label, body):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent   = Cm(0.5)
    p.paragraph_format.right_indent  = Cm(0.5)
    p.paragraph_format.space_before  = Pt(8)
    p.paragraph_format.space_after   = Pt(8)
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  "E8F4FD")
    pPr.append(shd)
    r1 = p.add_run(label + "  ")
    r1.font.bold       = True
    r1.font.size       = Pt(11)
    r1.font.color.rgb  = NAVY
    r1.font.name       = "Calibri"
    r2 = p.add_run(body)
    r2.font.size       = Pt(10.5)
    r2.font.color.rgb  = TEXT_DARK
    r2.font.name       = "Calibri"
    return p

# ═══════════════════════════════════════════════════════════════════════════
#  TITLE BLOCK
# ═══════════════════════════════════════════════════════════════════════════

# Large title
p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_title.paragraph_format.space_before = Pt(0)
p_title.paragraph_format.space_after  = Pt(6)
r = p_title.add_run("TutorMatch")
r.font.size   = Pt(36)
r.font.bold   = True
r.font.color.rgb = NAVY
r.font.name   = "Calibri"

# Tagline
p_tag = doc.add_paragraph()
p_tag.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_tag.paragraph_format.space_before = Pt(0)
p_tag.paragraph_format.space_after  = Pt(4)
r2 = p_tag.add_run("Bridging the Gap Between Students and Expert Tutors")
r2.font.size   = Pt(14)
r2.font.italic = True
r2.font.color.rgb = TEAL
r2.font.name   = "Calibri"

add_rule(doc, "1A2E4A", 18)

# Meta line
p_meta = doc.add_paragraph()
p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_meta.paragraph_format.space_before = Pt(4)
p_meta.paragraph_format.space_after  = Pt(16)
r3 = p_meta.add_run("Full-Stack Web Application  |  Marketplace Platform  |  June 2026")
r3.font.size   = Pt(9.5)
r3.font.color.rgb = MID_GREY
r3.font.name   = "Calibri"

# ═══════════════════════════════════════════════════════════════════════════
#  EXECUTIVE SUMMARY
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Executive Summary")
add_para(doc,
    "TutorMatch is a modern, full-stack two-sided marketplace that seamlessly connects "
    "students seeking academic support with qualified tutors offering personalised instruction. "
    "Built with a React 19 front end and an Express 5 / Node.js back end, the platform handles "
    "the entire tutoring lifecycle — from tutor onboarding and lesson creation through secure "
    "booking, in-app payments, real-time messaging, and post-session reviews — in a single "
    "cohesive product experience."
)
add_para(doc,
    "Designed with scalability and trust at its core, TutorMatch incorporates a structured "
    "tutor-verification workflow, a pre-paid wallet payment model that eliminates per-transaction "
    "card processing overhead, and a comprehensive analytics layer that gives both parties clear "
    "visibility into their activity. The result is a polished, production-ready platform that "
    "rivals commercial offerings in the online-tutoring space."
)

# ═══════════════════════════════════════════════════════════════════════════
#  THE PROBLEM
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "The Problem TutorMatch Solves")
add_para(doc,
    "Finding a reliable tutor has historically been a fragmented, high-friction experience. "
    "Students rely on word-of-mouth referrals or generic classifieds, have no way to verify "
    "credentials, and must negotiate prices, schedules, and payment terms over email or text. "
    "Tutors, in turn, spend valuable time on administrative tasks rather than teaching."
)
add_para(doc,
    "TutorMatch addresses each of these pain points with purpose-built features:"
)
add_bullet(doc, "Verified tutor profiles with credential upload and admin approval eliminate unqualified listings.")
add_bullet(doc, "Structured lesson pages with clear pricing, format, and duration reduce pre-booking negotiation.")
add_bullet(doc, "An integrated wallet and instant booking flow remove back-and-forth payment coordination.")
add_bullet(doc, "In-app messaging with custom offer support enables dynamic, context-aware communication.")

# ═══════════════════════════════════════════════════════════════════════════
#  PLATFORM OVERVIEW
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Platform Overview")

add_heading(doc, "For Students", level=2)
add_para(doc,
    "Students create an account, fund an in-app wallet, and immediately gain access to a rich "
    "catalogue of tutoring lessons. The discovery experience includes category browsing across "
    "eight subject areas, a full-text search bar, and paginated results — all designed to surface "
    "the right tutor quickly."
)
add_bullet(doc, "Subjects covered: Mathematics, Sciences, Programming, Languages, Test Preparation, Business, Arts & Music, and History.")
add_bullet(doc, "Book lessons instantly; wallet balance is deducted automatically at confirmation.")
add_bullet(doc, "Track all bookings (pending → confirmed → completed) from a personal dashboard.")
add_bullet(doc, "Message tutors directly, or receive and respond to custom lesson offers.")
add_bullet(doc, "Leave star-rated reviews after each completed session to build community trust.")

add_heading(doc, "For Tutors", level=2)
add_para(doc,
    "Tutors go through a structured onboarding that results in a public profile showcasing their "
    "expertise, credentials, availability, and student reviews. Once verified, they can publish "
    "multiple lesson listings, each independently priced and scoped."
)
add_bullet(doc, "Rich profile: headline, biography, education, credentials, years of experience, and availability slots.")
add_bullet(doc, "Credential upload (degrees, certificates, professional documents) processed via secure cloud storage.")
add_bullet(doc, "Admin verification pipeline: unsubmitted → pending → verified / rejected.")
add_bullet(doc, "Lesson management: create, edit, toggle draft/active, and track booking demand per lesson.")
add_bullet(doc, "Earnings deposited to an in-app wallet; withdraw on demand with full transaction history.")
add_bullet(doc, "Custom-offer messaging lets tutors tailor session terms for individual students.")

add_heading(doc, "For the Platform", level=2)
add_para(doc,
    "An administrative panel provides oversight of tutor verification requests, ensuring quality "
    "control without slowing the onboarding pipeline. Aggregated statistics endpoints power "
    "platform-level dashboards tracking registrations, bookings, revenue, and review volumes."
)

# ═══════════════════════════════════════════════════════════════════════════
#  FEATURE HIGHLIGHTS
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Feature Highlights")

add_callout(doc, "Dual-Role User Accounts:",
    "A single account can operate as both student and tutor simultaneously. "
    "An activeRole flag toggles the UI context, so users never need a second login.")

add_callout(doc, "Pre-Paid Wallet & Instant Settlement:",
    "Students fund wallets in advance; booking creation atomically deducts the fee and "
    "credits the tutor — no card-processing latency, no chargebacks.")

add_callout(doc, "Custom Lesson Offers:",
    "Tutors or students can propose bespoke sessions inside the messaging thread. "
    "Offers carry embedded pricing and scheduling details and follow a "
    "pending → accepted / declined lifecycle.")

add_callout(doc, "Automatic Rating Recalculation:",
    "Every time a review is saved, a database post-hook recomputes the tutor's aggregate "
    "rating in real time — no background jobs or manual refreshes required.")

add_callout(doc, "Credential Verification Workflow:",
    "Uploaded documents are stored on Cloudinary's CDN and linked to the tutor record. "
    "Admins review and approve or reject via a dedicated panel, maintaining marketplace integrity.")

add_callout(doc, "Paginated Lesson Discovery:",
    "Category and text filters combine with server-side pagination to deliver snappy "
    "search results even as the lesson catalogue grows.")

# ═══════════════════════════════════════════════════════════════════════════
#  TECHNICAL ARCHITECTURE
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Technical Architecture")

add_heading(doc, "Front End", level=2)
add_para(doc,
    "The client is a React 19 single-page application written in TypeScript and bundled by "
    "Vite 8. React Router 7 handles client-side navigation with protected-route wrappers that "
    "guard the student and tutor dashboards. Global authentication state — including the active "
    "user, database profile, wallet balance, and current role — is managed via a custom "
    "AuthContext, keeping component trees clean and prop-drilling minimal."
)
add_para(doc,
    "All HTTP communication is centralised in a single api.ts abstraction layer, ensuring "
    "consistent base-URL configuration, error normalisation, and easy mock-ability for tests. "
    "Hugeicons provides a rich, consistent icon vocabulary throughout the interface."
)

add_heading(doc, "Back End", level=2)
add_para(doc,
    "The server is an Express 5 REST API built in TypeScript, organised into nine feature "
    "modules: auth, tutor profiles, lessons, wallet, bookings, reviews, messages, media upload, "
    "and platform statistics. Firebase Admin SDK validates every incoming JWT, delegating "
    "identity management to Firebase Auth while keeping application data in MongoDB."
)
add_para(doc,
    "Mongoose 9 ODM models enforce schema contracts and carry the business logic closest to the "
    "data — the Review post-save hook that triggers tutor-rating recalculation is a prime example. "
    "Strategic database indexes on firebaseUid, tutorProfileId, studentId, and conversation "
    "participants keep query performance predictable at scale. MongoDB aggregation pipelines "
    "power the conversation-grouping and statistics endpoints."
)

add_heading(doc, "Infrastructure & Integrations", level=2)
add_bullet(doc, "Firebase Auth — Google OAuth and email/password sign-in; JWT-based session management.")
add_bullet(doc, "Firebase Hosting — CDN-backed static hosting with automatic HTTPS for the React build.")
add_bullet(doc, "MongoDB Atlas — Managed cloud database with replica-set redundancy.")
add_bullet(doc, "Cloudinary — Media CDN for tutor profile images and credential documents.")
add_bullet(doc, "Railway — Cloud platform for the Express API server in production.")

add_heading(doc, "Data Model Summary", level=2)
add_para(doc,
    "Seven Mongoose schemas underpin the platform, linked by ObjectId references:"
)
rows = [
    ("User",          "Core account, roles, wallet balance, Firebase UID"),
    ("TutorProfile",  "Bio, credentials, availability, verification status, aggregate rating"),
    ("Lesson",        "Title, subject, price, duration, format, category, status"),
    ("Booking",       "Student–tutor lesson booking with schedule, price, and status"),
    ("Review",        "Star rating and comment; triggers rating recalculation on save"),
    ("Transaction",   "Wallet ledger with before/after balance snapshots (double-entry)"),
    ("Message",       "Text messages and custom offers with read status and offer lifecycle"),
]

table = doc.add_table(rows=1, cols=2)
table.style = "Table Grid"
hdr = table.rows[0].cells
hdr[0].text = "Model"
hdr[1].text = "Responsibility"
for cell in hdr:
    for run in cell.paragraphs[0].runs:
        run.font.bold = True
        run.font.color.rgb = NAVY
        run.font.name = "Calibri"
        run.font.size = Pt(10.5)
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  "D6EAF8")
    tcPr.append(shd)

for name, desc in rows:
    row = table.add_row().cells
    row[0].text = name
    row[1].text = desc
    for cell in row:
        for run in cell.paragraphs[0].runs:
            run.font.name = "Calibri"
            run.font.size = Pt(10)
            run.font.color.rgb = TEXT_DARK

doc.add_paragraph()  # spacing after table

# ═══════════════════════════════════════════════════════════════════════════
#  PAYMENT & TRUST SYSTEMS
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Payment Integrity & Trust Mechanisms")
add_para(doc,
    "TutorMatch's financial layer is built around the pre-paid wallet pattern. When a student "
    "confirms a booking, the system performs an atomic sequence: validate sufficient balance, "
    "deduct the lesson fee, credit the tutor's wallet, create a Transaction record for each "
    "party, and confirm the Booking — all within a single request. Every Transaction captures "
    "the balance before and after the operation, creating an auditable, double-entry-style ledger "
    "without the complexity of a dedicated accounting service."
)
add_para(doc,
    "When a booking is cancelled, the platform issues matching refund and refund-debit "
    "transactions to reverse the flow automatically. This deterministic approach eliminates "
    "reconciliation drift and provides students and tutors with an accurate running balance at "
    "all times."
)

# ═══════════════════════════════════════════════════════════════════════════
#  COMMUNICATION SYSTEM
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Communication System")
add_para(doc,
    "The in-app messaging system supports both free-form text and structured custom offers "
    "within the same conversation thread. Custom offers embed lesson metadata — title, price, "
    "duration, and proposed date — directly into the message, giving the recipient all the "
    "context needed to accept or decline without leaving the chat. Unread-message counts are "
    "tracked per conversation and surfaced in the navigation bar, ensuring no inquiry goes "
    "unnoticed. MongoDB aggregation pipelines efficiently group messages into conversation "
    "summaries with latest-message previews."
)

# ═══════════════════════════════════════════════════════════════════════════
#  DESIGN PRINCIPLES
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Design & Engineering Principles")
add_para(doc,
    "Several deliberate architectural choices distinguish TutorMatch from a typical CRUD application:"
)
add_bullet(doc,
    "Separation of identity and data — Firebase handles authentication complexity "
    "(OAuth flows, token refresh, MFA readiness) while MongoDB owns application data, "
    "avoiding Firestore pricing at scale.")
add_bullet(doc,
    "Business logic at the model layer — Mongoose hooks and validators enforce invariants "
    "close to the data, making them harder to bypass from any route.")
add_bullet(doc,
    "Minimal surface area — each API route module is focused on a single domain; "
    "there are no god-routes that span unrelated concerns.")
add_bullet(doc,
    "Type safety end-to-end — TypeScript on both client and server catches interface "
    "mismatches at compile time rather than runtime.")
add_bullet(doc,
    "CDN-first media — outsourcing images and documents to Cloudinary keeps MongoDB "
    "lean and delivers assets from edge nodes closest to the user.")

# ═══════════════════════════════════════════════════════════════════════════
#  TECH STACK SUMMARY TABLE
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Technology Stack at a Glance")

stack_rows = [
    ("Layer",            "Technology",         "Version / Notes"),
    ("UI Framework",     "React",              "19.2 + TypeScript"),
    ("Build Tool",       "Vite",               "8.0, HMR enabled"),
    ("Routing",          "React Router",       "7.15"),
    ("Server Framework", "Express",            "5.2 + TypeScript"),
    ("Runtime",          "Node.js",            "LTS"),
    ("ODM / Database",   "Mongoose + MongoDB", "9.6 / 7.2"),
    ("Authentication",   "Firebase Auth",      "SDK 12.13 (client) + Admin 13.10 (server)"),
    ("Media Storage",    "Cloudinary",         "Image & document CDN"),
    ("Hosting — FE",     "Firebase Hosting",   "Automatic HTTPS"),
    ("Hosting — BE",     "Railway",            "Containerised API server"),
    ("File Uploads",     "Multer",             "2.1, multipart/form-data"),
    ("Icons",            "Hugeicons",          "React component library"),
]

table2 = doc.add_table(rows=1, cols=3)
table2.style = "Table Grid"
hdr2 = table2.rows[0].cells
for i, h in enumerate(["Layer", "Technology", "Version / Notes"]):
    hdr2[i].text = h
    for run in hdr2[i].paragraphs[0].runs:
        run.font.bold = True
        run.font.color.rgb = NAVY
        run.font.name = "Calibri"
        run.font.size = Pt(10.5)
    tc = hdr2[i]._tc
    tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  "D6EAF8")
    tcPr.append(shd)

for _, row_data in enumerate(stack_rows[1:]):
    row = table2.add_row().cells
    for i, val in enumerate(row_data):
        row[i].text = val
        for run in row[i].paragraphs[0].runs:
            run.font.name  = "Calibri"
            run.font.size  = Pt(10)
            run.font.color.rgb = TEXT_DARK

doc.add_paragraph()

# ═══════════════════════════════════════════════════════════════════════════
#  CONCLUSION
# ═══════════════════════════════════════════════════════════════════════════
add_heading(doc, "Conclusion")
add_para(doc,
    "TutorMatch demonstrates what a thoughtfully engineered marketplace looks like when "
    "product thinking and sound software architecture are applied together. Every feature — "
    "from the tutor-verification pipeline to the double-entry wallet ledger to the "
    "offer-in-chat system — was designed to reduce friction for real users while maintaining "
    "the integrity and trust that a two-sided marketplace depends on."
)
add_para(doc,
    "The platform's hybrid Firebase + MongoDB approach, combined with a fully typed TypeScript "
    "codebase, positions TutorMatch to scale confidently as its user base grows. With its clean "
    "separation of concerns, production deployment on modern cloud infrastructure, and attention "
    "to the nuanced needs of both students and tutors, TutorMatch stands as a compelling "
    "example of full-stack engineering applied to a meaningful real-world problem."
)

add_rule(doc, "1A2E4A", 12)

# Footer note
p_footer = doc.add_paragraph()
p_footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_footer.paragraph_format.space_before = Pt(10)
r_f = p_footer.add_run("TutorMatch  ·  Full-Stack Marketplace Platform  ·  2026")
r_f.font.size   = Pt(9)
r_f.font.italic = True
r_f.font.color.rgb = MID_GREY
r_f.font.name   = "Calibri"

# ── Save ─────────────────────────────────────────────────────────────────────
output_path = "/home/user/TutorMatch/TutorMatch_Article.docx"
doc.save(output_path)
print(f"Saved: {output_path}")
