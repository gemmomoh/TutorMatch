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

# ── Colour palette ────────────────────────────────────────────────────────────
NAVY      = RGBColor(0x1A, 0x2E, 0x4A)
TEAL      = RGBColor(0x00, 0x8B, 0x8B)
TEXT_DARK = RGBColor(0x1C, 0x1C, 0x2E)
MID_GREY  = RGBColor(0x55, 0x5F, 0x6E)
GREEN     = RGBColor(0x1E, 0x7E, 0x4A)
CODE_FG   = RGBColor(0x1A, 0x1A, 0x2E)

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
        p.paragraph_format.space_before = Pt(20)
        p.paragraph_format.space_after  = Pt(4)
        run = p.add_run(text.upper())
        run.font.size      = Pt(15)
        run.font.bold      = True
        run.font.color.rgb = NAVY
        run.font.name      = "Calibri"
        add_rule(doc, "008B8B", 8)
    elif level == 2:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after  = Pt(3)
        run = p.add_run(text)
        run.font.size      = Pt(12)
        run.font.bold      = True
        run.font.color.rgb = TEAL
        run.font.name      = "Calibri"
    elif level == 3:
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(10)
        p.paragraph_format.space_after  = Pt(2)
        run = p.add_run(text)
        run.font.size      = Pt(11)
        run.font.bold      = True
        run.font.italic    = True
        run.font.color.rgb = MID_GREY
        run.font.name      = "Calibri"
    return p


def add_bullet(doc, text, sub=False, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.left_indent  = Cm(1.2 if not sub else 2.2)
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after  = Pt(3)
    if bold_prefix:
        r1 = p.add_run(bold_prefix + " ")
        r1.font.bold      = True
        r1.font.size      = Pt(10.5)
        r1.font.name      = "Calibri"
        r1.font.color.rgb = NAVY
    run = p.add_run(text)
    run.font.size      = Pt(10.5)
    run.font.name      = "Calibri"
    run.font.color.rgb = TEXT_DARK
    return p


def _shade_cell(cell, fill_hex):
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd  = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  fill_hex)
    tcPr.append(shd)


def add_callout(doc, label, body, fill="E8F4FD", label_color=None):
    lc = label_color or NAVY
    p  = doc.add_paragraph()
    p.paragraph_format.left_indent   = Cm(0.6)
    p.paragraph_format.right_indent  = Cm(0.6)
    p.paragraph_format.space_before  = Pt(8)
    p.paragraph_format.space_after   = Pt(8)
    pPr = p._p.get_or_add_pPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  fill)
    pPr.append(shd)
    r1 = p.add_run(label + "  ")
    r1.font.bold      = True
    r1.font.size      = Pt(11)
    r1.font.color.rgb = lc
    r1.font.name      = "Calibri"
    r2 = p.add_run(body)
    r2.font.size      = Pt(10.5)
    r2.font.color.rgb = TEXT_DARK
    r2.font.name      = "Calibri"
    return p


def add_image_placeholder(doc, label, caption=""):
    """Dashed-border box the user can replace with a real screenshot."""
    # outer table = 1 row / 1 cell gives us border control
    tbl = doc.add_table(rows=1, cols=1)
    tbl.style = "Table Grid"
    cell = tbl.rows[0].cells[0]

    # dashed border on all four sides
    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:val"),   "dashed")
        el.set(qn("w:sz"),    "12")
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), "008B8B")
        tcBorders.append(el)
    tcPr.append(tcBorders)

    # light teal fill
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  "F0FAFA")
    tcPr.append(shd)

    # fixed cell height ~ 6 cm
    trPr = tbl.rows[0]._tr.get_or_add_trPr()
    trH  = OxmlElement("w:trHeight")
    trH.set(qn("w:val"),  str(int(Cm(5.5) / Emu(1))))
    trH.set(qn("w:hRule"), "exact")
    trPr.append(trH)

    # centred placeholder text
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(60)
    p.paragraph_format.space_after  = Pt(4)

    r_icon = p.add_run("📷  ")
    r_icon.font.size = Pt(18)

    r_lbl = p.add_run(label)
    r_lbl.font.size      = Pt(12)
    r_lbl.font.bold      = True
    r_lbl.font.color.rgb = TEAL
    r_lbl.font.name      = "Calibri"

    p2 = cell.add_paragraph("Click here and insert your screenshot")
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p2.paragraph_format.space_before = Pt(6)
    r2 = p2.runs[0]
    r2.font.size      = Pt(9)
    r2.font.italic    = True
    r2.font.color.rgb = MID_GREY
    r2.font.name      = "Calibri"

    # caption below the box
    p_cap = doc.add_paragraph()
    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cap.paragraph_format.space_before = Pt(3)
    p_cap.paragraph_format.space_after  = Pt(14)
    r_cap = p_cap.add_run(caption)
    r_cap.font.size      = Pt(9)
    r_cap.font.italic    = True
    r_cap.font.color.rgb = MID_GREY
    r_cap.font.name      = "Calibri"
    return tbl


def add_code_block(doc, code_text, caption=""):
    """Monospace shaded block for code snippets."""
    lines = code_text.strip().split("\n")
    tbl   = doc.add_table(rows=1, cols=1)
    tbl.style = "Table Grid"
    cell  = tbl.rows[0].cells[0]

    tc   = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd  = OxmlElement("w:shd")
    shd.set(qn("w:val"),   "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"),  "1E1E2E")
    tcPr.append(shd)

    # border
    tcBorders = OxmlElement("w:tcBorders")
    for side in ("top", "left", "bottom", "right"):
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:val"),   "single")
        el.set(qn("w:sz"),    "4")
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), "008B8B")
        tcBorders.append(el)
    tcPr.append(tcBorders)

    first = True
    for line in lines:
        if first:
            p = cell.paragraphs[0]
            first = False
        else:
            p = cell.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after  = Pt(0)
        p.paragraph_format.left_indent  = Cm(0.3)
        run = p.add_run(line if line else " ")
        run.font.name      = "Courier New"
        run.font.size      = Pt(8.5)
        run.font.color.rgb = RGBColor(0xCD, 0xF0, 0xE0)

    if caption:
        p_cap = doc.add_paragraph()
        p_cap.alignment = WD_ALIGN_PARAGRAPH.LEFT
        p_cap.paragraph_format.space_before = Pt(3)
        p_cap.paragraph_format.space_after  = Pt(12)
        r_cap = p_cap.add_run("▲  " + caption)
        r_cap.font.size      = Pt(8.5)
        r_cap.font.italic    = True
        r_cap.font.color.rgb = MID_GREY
        r_cap.font.name      = "Calibri"
    else:
        doc.add_paragraph().paragraph_format.space_after = Pt(10)

    return tbl


def style_table_header(row, fill="D6EAF8"):
    for cell in row.cells:
        _shade_cell(cell, fill)
        for run in cell.paragraphs[0].runs:
            run.font.bold      = True
            run.font.color.rgb = NAVY
            run.font.name      = "Calibri"
            run.font.size      = Pt(10.5)


# ═════════════════════════════════════════════════════════════════════════════
#  TITLE BLOCK
# ═════════════════════════════════════════════════════════════════════════════
p_title = doc.add_paragraph()
p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_title.paragraph_format.space_before = Pt(0)
p_title.paragraph_format.space_after  = Pt(6)
r = p_title.add_run("TutorMatch")
r.font.size      = Pt(40)
r.font.bold      = True
r.font.color.rgb = NAVY
r.font.name      = "Calibri"

p_tag = doc.add_paragraph()
p_tag.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_tag.paragraph_format.space_before = Pt(0)
p_tag.paragraph_format.space_after  = Pt(4)
r2 = p_tag.add_run("Bridging the Gap Between Students and Expert Tutors")
r2.font.size      = Pt(14)
r2.font.italic    = True
r2.font.color.rgb = TEAL
r2.font.name      = "Calibri"

add_rule(doc, "1A2E4A", 20)

p_meta = doc.add_paragraph()
p_meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_meta.paragraph_format.space_before = Pt(5)
p_meta.paragraph_format.space_after  = Pt(6)
r3 = p_meta.add_run(
    "Full-Stack Web Application  ·  Two-Sided Marketplace  ·  React 19 + Express 5 + MongoDB  ·  June 2026"
)
r3.font.size      = Pt(9.5)
r3.font.color.rgb = MID_GREY
r3.font.name      = "Calibri"

add_rule(doc, "008B8B", 6)
doc.add_paragraph().paragraph_format.space_after = Pt(6)

# ── Hero screenshot ───────────────────────────────────────────────────────────
add_image_placeholder(doc,
    "Homepage / Hero Banner",
    "Figure 1 — TutorMatch homepage showing the hero banner, featured tutors carousel, and subject category grid.")

# ═════════════════════════════════════════════════════════════════════════════
#  EXECUTIVE SUMMARY
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Executive Summary")
add_para(doc,
    "TutorMatch is a production-ready, full-stack two-sided marketplace that connects students "
    "seeking academic support with qualified, verified tutors. The platform handles the entire "
    "tutoring lifecycle in a single cohesive product: tutor onboarding and credential verification, "
    "lesson creation and discovery, secure booking with in-app wallet payments, real-time messaging "
    "with custom lesson offers, and post-session review collection."
)
add_para(doc,
    "Built on React 19 and Express 5, backed by MongoDB Atlas and Firebase, and deployed across "
    "Firebase Hosting and Railway, TutorMatch is architected for scale from day one. Its hybrid "
    "identity/data split, pre-paid wallet settlement model, and business-logic-at-the-model-layer "
    "philosophy set it apart from typical CRUD-style educational platforms."
)
add_para(doc,
    "The result is a polished platform that rivals commercial offerings — covering eight subject "
    "domains, supporting dual-role user accounts, providing an admin verification pipeline, and "
    "delivering a smooth experience whether a user is a first-time student or a practising "
    "professional tutor building their client base."
)

# ═════════════════════════════════════════════════════════════════════════════
#  THE PROBLEM
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "The Problem TutorMatch Solves")
add_para(doc,
    "The global private tutoring market is large and growing, yet the experience of finding a "
    "reliable tutor remains surprisingly fragmented. Students rely on word-of-mouth referrals, "
    "generic classified boards, or social-media posts — none of which offer credential verification, "
    "transparent pricing, or any mechanism for dispute resolution. Tutors, meanwhile, spend "
    "disproportionate time on administration: chasing payments, manually scheduling sessions, "
    "and managing enquiries across multiple channels."
)
add_para(doc,
    "These pain points create a trust deficit on both sides of the market. Students cannot be "
    "sure a tutor is qualified; tutors cannot be sure a student will show up or pay. TutorMatch "
    "was designed to eliminate that deficit through platform-level guarantees:"
)
add_bullet(doc, "Credential uploads and admin approval give every verified tutor badge genuine meaning.",  bold_prefix="Trust:")
add_bullet(doc, "Pre-paid wallets ensure tutors are always paid before a session begins.",                  bold_prefix="Payment:")
add_bullet(doc, "Structured lesson pages with fixed pricing remove price-negotiation friction.",            bold_prefix="Clarity:")
add_bullet(doc, "In-app messaging keeps all communication auditable and within the platform.",              bold_prefix="Communication:")
add_bullet(doc, "Star ratings and written reviews build reputational signals over time.",                   bold_prefix="Reputation:")
add_para(doc,
    "Together these features transform what was a high-friction, low-trust interaction into a "
    "smooth, accountable marketplace experience."
)

# ═════════════════════════════════════════════════════════════════════════════
#  PLATFORM OVERVIEW
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Platform Overview")

add_heading(doc, "Student Experience", level=2)
add_para(doc,
    "Students register with a Google account or email, fund their in-app wallet, and immediately "
    "gain access to a rich lesson catalogue. The discovery journey is designed to be frictionless: "
    "a category grid on the homepage lets users drill into one of eight subject domains, while a "
    "full-text search bar on the lessons page returns results filtered by title, subject, and tags."
)

add_image_placeholder(doc,
    "Student Dashboard",
    "Figure 2 — Student dashboard showing active bookings, wallet balance, and recommended lessons.")

add_para(doc,
    "Once a student finds a lesson they like, the lesson detail page shows the tutor's public "
    "profile — headline, bio, rating, total sessions, and all published reviews — alongside "
    "lesson-specific details such as format (online or in-person), duration, and price. Booking "
    "takes a single click; the wallet deduction is instant and atomic."
)
add_bullet(doc, "Eight subject categories: Mathematics, Sciences, Programming, Languages, Test Preparation, Business, Arts & Music, History.")
add_bullet(doc, "Full-text search across title, subject, and tags.")
add_bullet(doc, "Booking status lifecycle: pending → confirmed → completed / cancelled.")
add_bullet(doc, "Wallet management: fund, withdraw, and view itemised transaction history.")
add_bullet(doc, "Post-session review submission with 1–5 star rating and written comment.")
add_bullet(doc, "Direct messaging with tutors, including receipt and response to custom offers.")

add_heading(doc, "Tutor Experience", level=2)
add_para(doc,
    "Tutors begin with a guided profile-setup flow that collects everything a prospective student "
    "needs to make an informed booking decision: a professional headline, a detailed biography, "
    "education history, credentials, years of experience, hourly rate, and weekly availability "
    "slots. Credential documents are uploaded directly to Cloudinary's CDN and linked to the "
    "tutor record for admin review."
)

add_image_placeholder(doc,
    "Tutor Profile Page",
    "Figure 3 — Public tutor profile showing bio, credentials, lesson listings, and student reviews.")

add_para(doc,
    "Once an admin approves the credential submission, the tutor earns a verified badge visible "
    "on both their profile and every lesson card. From the tutor dashboard, they manage their "
    "lesson portfolio, track incoming bookings, monitor earnings, and communicate with students — "
    "all in one place."
)
add_bullet(doc, "Structured onboarding: headline, bio, education, credentials, availability slots.")
add_bullet(doc, "Credential upload with admin approval pipeline: unsubmitted → pending → verified / rejected.")
add_bullet(doc, "Lesson management: create, edit, toggle draft / active, track per-lesson booking counts.")
add_bullet(doc, "Custom-offer messaging: propose bespoke sessions with tailored pricing and scheduling.")
add_bullet(doc, "Earnings wallet with on-demand withdrawal and full transaction ledger.")

add_heading(doc, "Administrative Layer", level=2)
add_para(doc,
    "Platform administrators access a dedicated verification panel that lists all tutor credential "
    "submissions awaiting review. Each entry links to the uploaded documents on Cloudinary, displays "
    "the tutor's profile details, and offers one-click approve or reject actions. This light-touch "
    "workflow keeps quality control robust without requiring a large ops team."
)
add_para(doc,
    "Aggregated statistics endpoints feed a platform-level dashboard that tracks new registrations, "
    "total bookings, completed sessions, total revenue, and review volumes — providing the visibility "
    "needed to measure marketplace health at a glance."
)

add_image_placeholder(doc,
    "Admin Verification Panel",
    "Figure 4 — Admin panel listing pending tutor credential submissions with approve / reject actions.")

# ═════════════════════════════════════════════════════════════════════════════
#  FEATURE HIGHLIGHTS
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Feature Highlights")

add_callout(doc, "Dual-Role User Accounts:",
    "A single account operates as both student and tutor simultaneously. "
    "An activeRole flag in the User document toggles the entire UI context — "
    "navigation, dashboard, and available actions — without requiring a second login or account.")

add_callout(doc, "Pre-Paid Wallet & Instant Settlement:",
    "Students fund their wallet upfront. At booking confirmation, the platform atomically "
    "deducts the lesson fee from the student, credits the tutor, and creates auditable "
    "Transaction records for both parties — no card-processing latency, no chargebacks, "
    "no reconciliation drift.")

add_callout(doc, "Custom Lesson Offers:",
    "Either party can propose a bespoke session inside the existing conversation thread. "
    "The offer message embeds the proposed title, price, duration, and date, and follows "
    "a pending → accepted / declined / cancelled lifecycle tracked in the Message document.")

add_callout(doc, "Automatic Rating Recalculation:",
    "A Mongoose post-save hook on the Review model recomputes the tutor's average rating "
    "and review count every time a new review is persisted. No background jobs, no cron "
    "schedules, no eventual-consistency lag.")

add_callout(doc, "Credential Verification Pipeline:",
    "Uploaded documents are stored on Cloudinary's CDN and referenced in the TutorProfile. "
    "The verification status progresses through unsubmitted → pending → verified / rejected, "
    "with each state change immediately reflected on the public profile.")

add_callout(doc, "Paginated Lesson Discovery:",
    "Server-side pagination with configurable page size, combined with category, subject, "
    "and full-text search filters, ensures lesson-listing pages remain fast even as the "
    "catalogue grows to thousands of entries.")

add_callout(doc, "Unread Message Counters:",
    "Every conversation tracks an unread-message count per participant. The navigation bar "
    "surfaces the total unread count as a live badge, ensuring no student enquiry or tutor "
    "offer is accidentally ignored.")

# ═════════════════════════════════════════════════════════════════════════════
#  SCREENSHOTS — KEY PAGES
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Key Screens")
add_para(doc,
    "The following placeholders mark where screenshots of the live application should be inserted. "
    "Capture each page at 1440 × 900 px or higher for best print quality."
)

add_image_placeholder(doc,
    "Lesson Discovery / Browse Page",
    "Figure 5 — Lessons browse page with category filter chips, search bar, and paginated lesson cards.")

add_image_placeholder(doc,
    "Lesson Detail Page",
    "Figure 6 — Individual lesson page showing tutor summary, lesson details, pricing, and Book Now button.")

add_image_placeholder(doc,
    "Messaging & Custom Offer",
    "Figure 7 — In-app conversation thread with a custom offer card showing proposed price and schedule.")

add_image_placeholder(doc,
    "Wallet & Transaction History",
    "Figure 8 — Student wallet view with balance, fund/withdraw controls, and itemised transaction list.")

# ═════════════════════════════════════════════════════════════════════════════
#  TECHNICAL ARCHITECTURE
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Technical Architecture")

add_heading(doc, "Front End", level=2)
add_para(doc,
    "The client is a React 19 single-page application written entirely in TypeScript and bundled "
    "by Vite 8 with Hot Module Replacement enabled for fast development cycles. React Router 7 "
    "handles client-side navigation, with higher-order ProtectedRoute components that redirect "
    "unauthenticated users and enforce role-specific access to the student and tutor dashboards."
)
add_para(doc,
    "Authentication state — current Firebase user, synced MongoDB profile, wallet balance, and "
    "active role — is managed by a custom AuthContext backed by a useRef-guarded hydration pattern "
    "that prevents flickering on page load. All API calls flow through a centralised api.ts module "
    "that normalises base URLs, handles error shapes consistently, and makes the HTTP layer trivially "
    "mockable in tests."
)

add_heading(doc, "AuthContext — Global State Provider", level=3)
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
  const [user, setUser]               = useState<User | null>(null)
  const [dbUser, setDbUser]           = useState<DbUser | null>(null)
  const [walletBalance, setWallet]    = useState(0)
  const [loading, setLoading]         = useState(true)
  const hydrated = useRef(false)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        const mongoUser = await syncUser({ uid: firebaseUser.uid, ... })
        setDbUser(mongoUser)
        setWallet(mongoUser.walletBalance ?? 0)
      } else {
        setDbUser(null)
        setWallet(0)
      }
      if (!hydrated.current) { hydrated.current = true; setLoading(false) }
    })
    return unsub
  }, [])
}""",
"AuthContext — syncs Firebase identity with the MongoDB user record on every auth-state change.")

add_heading(doc, "API Abstraction Layer", level=3)
add_code_block(doc, """\
// lib/api.ts
const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function syncUser(user: { uid: string; email: string | null;
  displayName: string | null; photoURL: string | null }): Promise<DbUser> {
  const res = await fetch(`${API_BASE}/auth/sync`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Sync failed: ${res.status}`);
  }
  return (await res.json()).user as DbUser;
}

export async function fundWallet(uid: string, amount: number): Promise<number> {
  const res = await fetch(`${API_BASE}/wallet/fund`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, amount }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Failed');
  return (await res.json()).balance as number;
}""",
"api.ts — centralised HTTP layer with consistent error normalisation across all endpoints.")

add_heading(doc, "Back End", level=2)
add_para(doc,
    "The server is an Express 5 REST API written in TypeScript, organised into nine focused route "
    "modules: auth, tutor profiles, lessons, wallet, bookings, reviews, messages, media upload, "
    "and platform statistics. Firebase Admin SDK validates every incoming JWT on protected routes, "
    "delegating identity management to Firebase while keeping all application data in MongoDB."
)
add_para(doc,
    "Mongoose 9 ODM models carry business logic as close to the data as possible. Schema-level "
    "validators enforce field constraints; post-save hooks trigger downstream recalculations; "
    "strategic compound indexes on firebaseUid, tutorProfileId, and studentId keep query "
    "performance predictable under load."
)

add_heading(doc, "Lesson Discovery — Express Route", level=3)
add_code_block(doc, """\
// routes/lessons.ts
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

  const pageNum  = Math.max(1, parseInt(page as string, 10));
  const limitNum = Math.min(50, Math.max(1, parseInt(limit as string, 10)));

  const [lessons, total] = await Promise.all([
    Lesson.find(filter)
      .sort({ totalBookings: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate({ path: 'tutorId', select: 'headline rating totalReviews profilePhoto userId',
                  populate: { path: 'userId', select: 'displayName' } }),
    Lesson.countDocuments(filter),
  ]);

  res.json({ lessons, total, page: pageNum, pages: Math.ceil(total / limitNum) });
});""",
"GET /api/lessons — category + text filters, popularity sort, and server-side pagination with tutor populate.")

add_heading(doc, "Payment Integrity & Trust Mechanisms", level=2)
add_para(doc,
    "TutorMatch's financial layer is built around the pre-paid wallet pattern. When a student "
    "confirms a booking, the API route executes an atomic sequence within a single request: "
    "it validates the student's balance, deducts the lesson fee, credits the tutor, persists "
    "a Booking document, increments the lesson's booking counter, and creates two Transaction "
    "records (one payment, one earning) — all in a single awaited Promise.all. Every Transaction "
    "captures the balance before and after the operation, creating a double-entry-style ledger "
    "without a dedicated accounting service."
)

add_heading(doc, "Atomic Booking & Wallet Settlement", level=3)
add_code_block(doc, """\
// routes/bookings.ts — POST /api/bookings
// 1. Validate balance
const studentBalance = student.walletBalance ?? 0;
if (studentBalance < lesson.price) {
  res.status(402).json({
    error: `Insufficient balance. Need ₦${lesson.price} but have ₦${studentBalance}.`,
    required: lesson.price, balance: studentBalance,
  });
  return;
}

// 2. Atomically deduct / credit wallets
const studentBalanceBefore = studentBalance;
const tutorBalanceBefore   = tutor.walletBalance ?? 0;
student.walletBalance = studentBalance - lesson.price;
tutor.walletBalance   = tutorBalanceBefore + lesson.price;
await Promise.all([student.save(), tutor.save()]);

// 3. Create booking + transaction records in parallel
const booking = await Booking.create({ studentId: student._id, lessonId: lesson._id,
  totalPrice: lesson.price, status: 'confirmed', ... });

await Promise.all([
  Lesson.findByIdAndUpdate(lesson._id, { $inc: { totalBookings: 1 } }),
  Transaction.create({ userFirebaseUid: uid, type: 'payment',
    amount: lesson.price, balanceBefore: studentBalanceBefore,
    balanceAfter: student.walletBalance, relatedBookingId: booking._id }),
  Transaction.create({ userFirebaseUid: lesson.tutorFirebaseUid, type: 'earning',
    amount: lesson.price, balanceBefore: tutorBalanceBefore,
    balanceAfter: tutor.walletBalance, relatedBookingId: booking._id }),
]);
res.status(201).json({ booking });""",
"POST /api/bookings — balance check, atomic wallet swap, and parallel Transaction record creation.")

add_heading(doc, "Review Model & Auto Rating Hook", level=3)
add_para(doc,
    "The Review Mongoose schema carries a post-save hook that automatically recomputes the "
    "tutor's aggregate rating every time a new review is written. This approach keeps the "
    "rating always current with zero additional infrastructure."
)
add_code_block(doc, """\
// models/Review.ts
const reviewSchema = new Schema<IReview>(
  {
    studentId:      { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    tutorProfileId: { type: Schema.Types.ObjectId, ref: 'TutorProfile', required: true, index: true },
    bookingId:      { type: Schema.Types.ObjectId, ref: 'Booking', required: true, unique: true },
    rating:         { type: Number, required: true, min: 1, max: 5 },
    comment:        { type: String, default: '', maxlength: 1000 },
    isPublic:       { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Post-save: recompute tutor aggregate rating in real time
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
"Review model — post-save hook triggers tutor rating recalculation on every new review.")

# ═════════════════════════════════════════════════════════════════════════════
#  COMMUNICATION SYSTEM
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Communication System")
add_para(doc,
    "The in-app messaging system is designed to handle two distinct types of communication within "
    "a single conversation thread: free-form text messages and structured custom lesson offers. "
    "This avoids the need for a separate 'offer flow' UI and keeps the entire negotiation "
    "history in one place."
)
add_para(doc,
    "Custom offer messages embed the proposed lesson title, price, duration, and date as "
    "structured fields on the Message document. The recipient sees a rich offer card inside "
    "the chat with Accept, Decline, and Cancel actions — all updating the offer status without "
    "leaving the conversation. Accepted offers automatically generate a booking."
)
add_para(doc,
    "Conversation summaries are produced via a MongoDB aggregation pipeline that groups messages "
    "by the participant pair, retrieves the latest message preview, and counts unread messages "
    "per conversation — all in a single round-trip. The navigation bar reflects the total unread "
    "count as a live badge."
)

add_image_placeholder(doc,
    "Messaging Inbox",
    "Figure 9 — Messaging inbox listing active conversations with latest message previews and unread badges.")

# ═════════════════════════════════════════════════════════════════════════════
#  INFRASTRUCTURE & DEPLOYMENT
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Infrastructure & Deployment")
add_para(doc,
    "TutorMatch is deployed across a modern, cloud-native stack chosen for developer ergonomics "
    "and production reliability. Each layer is independently scalable and managed, reducing "
    "operational overhead while maintaining high availability."
)

add_heading(doc, "Firebase Auth + Hosting", level=2)
add_para(doc,
    "Firebase Authentication handles all identity concerns — Google OAuth flows, email/password "
    "sign-in, token refresh, and JWT issuance — without any custom identity code on the server. "
    "The Express backend validates tokens via Firebase Admin SDK on every protected request. "
    "The React build is deployed to Firebase Hosting, which provides automatic HTTPS, a global "
    "CDN, and zero-configuration cache invalidation on each deploy."
)

add_heading(doc, "MongoDB Atlas", level=2)
add_para(doc,
    "All application data lives in MongoDB Atlas, a fully managed cloud database with replica-set "
    "redundancy and automated backups. Mongoose schemas define the data contracts and carry "
    "validation and hook logic that would otherwise be scattered across route handlers. Strategic "
    "indexes on frequently queried fields — firebaseUid, tutorProfileId, studentId, and "
    "conversation participants — keep query plans efficient as the collection grows."
)

add_heading(doc, "Cloudinary", level=2)
add_para(doc,
    "Profile images and credential documents are uploaded to Cloudinary via Multer middleware on "
    "the Express server. Cloudinary handles format optimisation, CDN delivery, and transformation "
    "pipelines (e.g. auto-resizing profile photos), keeping MongoDB lean and asset delivery fast "
    "from edge nodes closest to the user."
)

add_heading(doc, "Railway", level=2)
add_para(doc,
    "The Express API server is deployed to Railway, a container-based cloud platform with "
    "GitHub-connected deployments and managed environment variables. Railway's automatic "
    "HTTPS provisioning and zero-downtime deploys make iterating on the back end as frictionless "
    "as pushing to the main branch."
)

# ═════════════════════════════════════════════════════════════════════════════
#  DATA MODEL TABLE
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Data Model Summary")
add_para(doc,
    "Seven Mongoose schemas underpin the platform, linked by ObjectId references. "
    "Each model owns a focused slice of domain logic."
)
rows = [
    ("User",          "Core account, roles (student/tutor), wallet balance, Firebase UID"),
    ("TutorProfile",  "Bio, credentials, availability, verification status, aggregate rating"),
    ("Lesson",        "Title, subject, price, duration, format, category, status, booking count"),
    ("Booking",       "Student–tutor session with schedule, price, and status lifecycle"),
    ("Review",        "1–5 star rating + comment; post-save hook recalculates tutor rating"),
    ("Transaction",   "Wallet ledger with before/after balance snapshots (double-entry style)"),
    ("Message",       "Text messages and custom offers with offer lifecycle and read status"),
]
table = doc.add_table(rows=1, cols=2)
table.style = "Table Grid"
hdr = table.rows[0].cells
hdr[0].text = "Model"
hdr[1].text = "Responsibility"
style_table_header(table.rows[0])
for name, desc in rows:
    row = table.add_row().cells
    row[0].text = name
    row[1].text = desc
    for cell in row:
        for run in cell.paragraphs[0].runs:
            run.font.name      = "Calibri"
            run.font.size      = Pt(10)
            run.font.color.rgb = TEXT_DARK
doc.add_paragraph()

# ═════════════════════════════════════════════════════════════════════════════
#  TECH STACK TABLE
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Technology Stack at a Glance")
stack_rows = [
    ("UI Framework",     "React",              "19.2, TypeScript"),
    ("Build Tool",       "Vite",               "8.0, HMR enabled"),
    ("Routing",          "React Router",       "7.15"),
    ("Server Framework", "Express",            "5.2, TypeScript"),
    ("Runtime",          "Node.js",            "LTS"),
    ("ODM / Database",   "Mongoose + MongoDB", "9.6 / Atlas 7.2"),
    ("Authentication",   "Firebase Auth",      "SDK 12.13 (client) + Admin 13.10 (server)"),
    ("Media Storage",    "Cloudinary",         "Image & document CDN"),
    ("Hosting — FE",     "Firebase Hosting",   "Global CDN, automatic HTTPS"),
    ("Hosting — BE",     "Railway",            "Containerised API, auto-deploys"),
    ("File Uploads",     "Multer",             "2.1, multipart/form-data"),
    ("Icons",            "Hugeicons",          "React component icon library"),
]
table2 = doc.add_table(rows=1, cols=3)
table2.style = "Table Grid"
hdr2 = table2.rows[0].cells
for i, h in enumerate(["Layer", "Technology", "Version / Notes"]):
    hdr2[i].text = h
style_table_header(table2.rows[0])
for row_data in stack_rows:
    row = table2.add_row().cells
    for i, val in enumerate(row_data):
        row[i].text = val
        for run in row[i].paragraphs[0].runs:
            run.font.name      = "Calibri"
            run.font.size      = Pt(10)
            run.font.color.rgb = TEXT_DARK
doc.add_paragraph()

# ═════════════════════════════════════════════════════════════════════════════
#  DESIGN & ENGINEERING PRINCIPLES
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Design & Engineering Principles")
add_para(doc,
    "Several deliberate architectural choices distinguish TutorMatch from a standard CRUD "
    "marketplace and position it well for future growth:"
)
add_bullet(doc,
    "Firebase handles OAuth flows, token refresh, and MFA readiness — none of which needed to "
    "be re-implemented. MongoDB owns all application data, avoiding Firestore per-read pricing "
    "at scale.",
    bold_prefix="Identity / data split:")
add_bullet(doc,
    "Mongoose hooks and schema validators enforce business invariants at the data layer, making "
    "them impossible to bypass by adding a new route without also touching the model.",
    bold_prefix="Logic at the model layer:")
add_bullet(doc,
    "TypeScript on both client and server surfaces interface mismatches at compile time — a "
    "shared understanding of API shapes without a formal contract layer.",
    bold_prefix="End-to-end type safety:")
add_bullet(doc,
    "Each of the nine route modules owns exactly one domain. There are no god-routes that "
    "intermix booking logic with wallet logic or messaging logic.",
    bold_prefix="Minimal surface area:")
add_bullet(doc,
    "Images and credential documents live on Cloudinary, keeping MongoDB document sizes small "
    "and asset delivery fast via edge CDN nodes.",
    bold_prefix="CDN-first media:")
add_bullet(doc,
    "Promise.all for independent database writes (wallet save + booking create + transaction "
    "records) minimises round-trip latency on the critical booking path.",
    bold_prefix="Parallel async writes:")

# ═════════════════════════════════════════════════════════════════════════════
#  CONCLUSION
# ═════════════════════════════════════════════════════════════════════════════
add_heading(doc, "Conclusion")
add_para(doc,
    "TutorMatch is more than a portfolio project — it is a fully realised marketplace product. "
    "Every feature, from the tutor-verification pipeline to the double-entry wallet ledger to "
    "the offer-in-chat system, was designed around the genuine friction points in the private "
    "tutoring market. The platform does not simply connect two parties; it provides the trust "
    "infrastructure, payment guarantees, and communication tools needed to make those connections "
    "reliable and repeatable."
)
add_para(doc,
    "Architecturally, TutorMatch demonstrates how a small team can deliver a production-grade "
    "platform by making principled technology choices: a hybrid Firebase + MongoDB identity/data "
    "split, business logic embedded at the model layer, end-to-end TypeScript, and cloud-native "
    "deployment on Firebase Hosting, MongoDB Atlas, Railway, and Cloudinary. Each choice reduces "
    "operational surface area while preserving flexibility for future growth."
)
add_para(doc,
    "As the platform scales, its clean separation of concerns — nine focused API modules, seven "
    "focused data models, and a centralised front-end API layer — means new features can be added "
    "without rewriting existing ones. TutorMatch stands as a compelling example of full-stack "
    "engineering applied with both technical rigour and genuine product empathy."
)

add_rule(doc, "1A2E4A", 14)

p_footer = doc.add_paragraph()
p_footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
p_footer.paragraph_format.space_before = Pt(10)
r_f = p_footer.add_run("TutorMatch  ·  Full-Stack Marketplace Platform  ·  React 19 + Express 5 + MongoDB  ·  2026")
r_f.font.size      = Pt(9)
r_f.font.italic    = True
r_f.font.color.rgb = MID_GREY
r_f.font.name      = "Calibri"

# ── Save ──────────────────────────────────────────────────────────────────────
output_path = "/home/user/TutorMatch/TutorMatch_Article.docx"
doc.save(output_path)
print(f"Saved: {output_path}")
