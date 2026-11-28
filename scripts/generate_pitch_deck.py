import os
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
)

PAGE_WIDTH, PAGE_HEIGHT = landscape(letter)  # 792 x 612 pt

# High-contrast Professional Palette (Universally readable across all PDF viewers & print)
BG_PAGE = colors.HexColor("#f8fafc")        # Slate-50 background
CARD_BG = colors.HexColor("#ffffff")        # Pure white card
CARD_BORDER = colors.HexColor("#cbd5e1")    # Slate-300 border
TEXT_MAIN = colors.HexColor("#0f172a")      # Slate-900 (deep black-slate)
TEXT_BODY = colors.HexColor("#1e293b")      # Slate-800
TEXT_MUTED = colors.HexColor("#64748b")     # Slate-500
ACCENT_GREEN = colors.HexColor("#047857")   # Deep Emerald
ACCENT_BLUE = colors.HexColor("#0369a1")    # Deep Sky/Blue
ACCENT_AMBER = colors.HexColor("#b45309")   # Deep Amber
ACCENT_RED = colors.HexColor("#b91c1c")     # Deep Crimson

def draw_header_footer(canvas, doc):
    canvas.saveState()
    # Draw background fill first
    canvas.setFillColor(BG_PAGE)
    canvas.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=True, stroke=False)

    # Top brand bar on slides 2+
    if doc.page > 1:
        # Green icon box
        canvas.setFillColor(ACCENT_GREEN)
        canvas.roundRect(40, PAGE_HEIGHT - 32, 18, 18, 4, fill=True, stroke=False)
        canvas.setFillColor(colors.white)
        canvas.setFont("Helvetica-Bold", 11)
        canvas.drawString(45, PAGE_HEIGHT - 28, "K")

        # Title
        canvas.setFillColor(TEXT_MAIN)
        canvas.setFont("Helvetica-Bold", 11)
        canvas.drawString(64, PAGE_HEIGHT - 28, "KaamNote")

        canvas.setFillColor(TEXT_MUTED)
        canvas.setFont("Helvetica", 9)
        canvas.drawString(128, PAGE_HEIGHT - 28, "•  A Voice-First Digital Ledger for Indian Retail")

        # Top separator
        canvas.setStrokeColor(CARD_BORDER)
        canvas.setLineWidth(1)
        canvas.line(40, PAGE_HEIGHT - 38, PAGE_WIDTH - 40, PAGE_HEIGHT - 38)

        # Bottom separator and footer
        canvas.line(40, 34, PAGE_WIDTH - 40, 34)
        canvas.setFillColor(TEXT_MUTED)
        canvas.setFont("Helvetica", 8.5)
        canvas.drawString(40, 22, "KaamNote Pitch Deck  •  Hackathon Prototype Submission")
        canvas.drawRightString(PAGE_WIDTH - 40, 22, f"Slide {doc.page} of 7")

    canvas.restoreState()

def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=landscape(letter),
        leftMargin=40,
        rightMargin=40,
        topMargin=48,
        bottomMargin=42
    )

    styles = getSampleStyleSheet()

    cover_title = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=36,
        leading=42,
        textColor=TEXT_MAIN
    )

    cover_tagline = ParagraphStyle(
        'CoverTagline',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=24,
        textColor=ACCENT_GREEN
    )

    slide_title = ParagraphStyle(
        'SlideTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=TEXT_MAIN,
        spaceAfter=3
    )

    slide_subtitle = ParagraphStyle(
        'SlideSub',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=14,
        textColor=ACCENT_BLUE,
        spaceAfter=10
    )

    card_title = ParagraphStyle(
        'CardTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=ACCENT_GREEN,
        spaceAfter=6
    )

    body_text = ParagraphStyle(
        'BodyText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=TEXT_BODY
    )

    metric_val = ParagraphStyle(
        'MetricVal',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=26,
        leading=30,
        textColor=ACCENT_GREEN,
        alignment=1
    )

    metric_lbl = ParagraphStyle(
        'MetricLbl',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9.5,
        leading=13,
        textColor=TEXT_MUTED,
        alignment=1
    )

    tbl_header = ParagraphStyle(
        'TblHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=TEXT_MAIN
    )

    tbl_cell = ParagraphStyle(
        'TblCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=12,
        textColor=TEXT_BODY
    )

    story = []

    # ==========================================
    # SLIDE 1: COVER SLIDE
    # ==========================================
    story.append(Spacer(1, 35))
    story.append(Paragraph("KaamNote", cover_title))
    story.append(Spacer(1, 6))
    story.append(Paragraph("A Voice-First Digital Ledger for Indian Retail", cover_tagline))
    story.append(Spacer(1, 14))

    desc_p = Paragraph(
        '<b>"You run the shop. KaamNote keeps the hisaab."</b><br/><br/>'
        'Eliminating manual paper registers (<i>bahi-khata</i>) and calculation errors with 2-second natural voice bookkeeping.<br/>'
        'Purpose-built for India\'s 13 Million+ kirana store owners, street vendors, and independent merchants.',
        ParagraphStyle('CoverDesc', parent=body_text, fontSize=11, leading=16, textColor=TEXT_BODY)
    )
    story.append(desc_p)
    story.append(Spacer(1, 30))

    meta_boxes = [
        [
            Paragraph("<b>Target Audience</b><br/><font color='#64748b'>13M+ Kirana Stores & Vendors</font>", body_text),
            Paragraph("<b>Zero Secret Keys</b><br/><font color='#047857'>100% Offline IndexedDB Engine</font>", body_text),
            Paragraph("<b>One-Command Run</b><br/><font color='#0369a1'>docker compose up (Port 3000)</font>", body_text),
            Paragraph("<b>Hackathon Scope</b><br/><font color='#b45309'>Prototype Finale Submission</font>", body_text),
        ]
    ]
    meta_tbl = Table(meta_boxes, colWidths=[175, 175, 185, 175])
    meta_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(meta_tbl)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 2: PROBLEM & SOLUTION (REQ #1)
    # ==========================================
    story.append(Paragraph("1. Problem & Solution", slide_title))
    story.append(Paragraph("Who has the problem and how KaamNote solves it without interrupting customer service", slide_subtitle))

    p_col1 = [
        Paragraph("The Retail Reality & Problem", ParagraphStyle('H1', parent=card_title, textColor=ACCENT_RED)),
        Paragraph(
            "• <b>Rapid Micro-Transactions:</b> Small shopkeepers manage 80 to 200+ fast-paced transactions daily across cash, UPI, customer credit (udhaar), repayments (jama), and daily expenses.<br/><br/>"
            "• <b>The Paper & Calculation Burden:</b> Tracking accounts in paper registers (<i>bahi-khata</i>) or memory leads to forgotten transactions, calculation disputes, and delayed credit collections.<br/><br/>"
            "• <b>The Typing Roadblock:</b> Traditional software expects shopkeepers with dusty, wet, or flour-covered hands to stop serving customers, navigate menus, and type figures on small screens.",
            body_text
        )
    ]

    p_col2 = [
        Paragraph("The Voice-First Solution: KaamNote", card_title),
        Paragraph(
            "• <b>Hold, Speak, Release:</b> The shopkeeper presses and holds the microphone button, states the transaction naturally (e.g. <i>'Sale 300 cash'</i> or <i>'Ramesh 500 udhar'</i>), and releases.<br/><br/>"
            "• <b>Autonomous Semantic Extraction:</b> In under 1 second, KaamNote extracts transaction type, payment mode, customer party, and amount—automatically updating ledger totals and khata balances.<br/><br/>"
            "• <b>Zero Service Disruption:</b> Bookkeeping happens on the fly as customers are served, requiring zero screen navigation and zero typing.",
            body_text
        )
    ]

    prob_tbl = Table([[p_col1, p_col2]], colWidths=[350, 350])
    prob_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(prob_tbl)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 3: WHO IT IS FOR & MARKET SIZE (REQ #2)
    # ==========================================
    story.append(Paragraph("2. Who It Is For & Market Size", slide_title))
    story.append(Paragraph("Addressing India's vast retail backbone: from neighborhood kiranas to street vendors", slide_subtitle))

    m_card1 = [Paragraph("63 Million+", metric_val), Paragraph("TAM: Micro & Small Retail", metric_lbl)]
    m_card2 = [Paragraph("25 Million", ParagraphStyle('M2', parent=metric_val, textColor=ACCENT_BLUE)), Paragraph("SAM: Smartphone UPI Merchants", metric_lbl)]
    m_card3 = [Paragraph("500,000", ParagraphStyle('M3', parent=metric_val, textColor=ACCENT_AMBER)), Paragraph("SOM: 24-Month Target Stores", metric_lbl)]

    metric_tbl = Table([[m_card1, m_card2, m_card3]], colWidths=[230, 230, 230])
    metric_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(metric_tbl)
    story.append(Spacer(1, 10))

    user_rows = [
        [
            Paragraph("<b>Primary Segment: Kirana & Grocery Stores (13M+)</b><br/>"
                      "<font color='#64748b'>Neighborhood grocery stores dealing with rapid footfall, mixed cash/UPI payments, and recurring customer credit (udhaar).</font>", body_text),
            Paragraph("<b>Secondary Segment: Micro-Retailers & Vendors (50M+)</b><br/>"
                      "<font color='#64748b'>Tea stalls, fruit/vegetable carts, paan kiosks, local chemists, and hardware vendors who require hands-free bookkeeping.</font>", body_text)
        ],
        [
            Paragraph("<b>User Persona & Behavior</b><br/>"
                      "<font color='#64748b'>Comfortable with voice and UPI soundboxes; vernacular Hindi/Hinglish/regional speakers; intolerant of complex accounting jargon.</font>", body_text),
            Paragraph("<b>Concrete Business ROI</b><br/>"
                      "<font color='#64748b'>Saves 45+ minutes of manual tallying daily, prevents 100% of missed credit entries, and provides instant answers to cash/sales queries.</font>", body_text)
        ]
    ]
    u_tbl = Table(user_rows, colWidths=[350, 350])
    u_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 9),
        ('BOTTOMPADDING', (0,0), (-1,-1), 9),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(u_tbl)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 4: SYSTEM DEPENDENCIES & ZERO-COST RESILIENCE (REQ #3)
    # ==========================================
    story.append(Paragraph("3. System Dependencies & Cost / Failure Resilience", slide_title))
    story.append(Paragraph("Tools used, zero reliance on expensive cloud APIs, and what happens when offline", slide_subtitle))

    dep_col1 = [
        Paragraph("Technology Dependencies", card_title),
        Paragraph(
            "• <b>Client Audio Engine:</b> Browser Web Speech API for real-time speech recognition.<br/><br/>"
            "• <b>Local STT Fallback:</b> Embedded lightweight Whisper model (<code>Xenova/whisper-tiny</code>) running via local Node.js + ffmpeg for environments without native speech.<br/><br/>"
            "• <b>Data Storage:</b> Client-side IndexedDB via Dexie.js for ACID atomic transactions with integer-rupee arithmetic.<br/><br/>"
            "• <b>Zero Cloud Keys:</b> Requires <b>NO paid cloud APIs</b> (OpenAI, Gemini, Anthropic).",
            body_text
        )
    ]

    dep_col2 = [
        Paragraph("Cost & Failure Resilience Strategy", ParagraphStyle('H3', parent=card_title, textColor=ACCENT_AMBER)),
        Paragraph(
            "• <b>Zero Cloud API Bill Risk:</b> Because parsing and transcription operate 100% on-device / local-first, operational cost per user is <b>$0/month</b>. Scalable to millions with zero per-token cost.<br/><br/>"
            "• <b>Network Outage Immunity:</b> Kirana stores in basements or rural areas with zero cellular connectivity continue recording sales, udhaar, and expenses without disruption.<br/><br/>"
            "• <b>Tri-Tier Fallback Matrix:</b><br/>"
            "  1. Native Web Speech (instant)<br/>"
            "  2. Local Whisper STT (zero network)<br/>"
            "  3. Quick Voice Simulation Chips & text input if mic permission fails.",
            body_text
        )
    ]

    dep_tbl = Table([[dep_col1, dep_col2]], colWidths=[350, 350])
    dep_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(dep_tbl)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 5: LAUNCH & GO-TO-MARKET PLAN (REQ #4)
    # ==========================================
    story.append(Paragraph("4. Launch & Go-To-Market Plan", slide_title))
    story.append(Paragraph("How KaamNote reaches its first 10,000 shopkeepers and scales nationwide", slide_subtitle))

    launch_rows = [
        [
            Paragraph("<b>Phase 1: Hyperlocal Wholesale Mandi Seeding (Months 1–3)</b>", ParagraphStyle('L1', parent=card_title, fontSize=10.5, textColor=ACCENT_BLUE)),
            Paragraph(
                "• Onboard major wholesale grain, FMCG, and spice traders in key market hubs (APMC Mumbai, Khari Baoli Delhi).<br/>"
                "• When a wholesale distributor introduces KaamNote to 100 retail kirana buyers to reconcile monthly credit, entire merchant clusters adopt the platform simultaneously.",
                body_text
            )
        ],
        [
            Paragraph("<b>Phase 2: QR Soundbox Co-Branded Positioning (Months 4–8)</b>", ParagraphStyle('L2', parent=card_title, fontSize=10.5, textColor=ACCENT_GREEN)),
            Paragraph(
                "• Merchants already trust audio payment soundboxes (Paytm / PhonePe).<br/>"
                "• Positioning: <i>'Soundbox gives you payment receipts. KaamNote keeps your complete daily hisaab.'</i><br/>"
                "• Zero-friction PWA install shared via WhatsApp merchant groups.",
                body_text
            )
        ],
        [
            Paragraph("<b>Phase 3: Community Referrals & Monetization (Months 9–12)</b>", ParagraphStyle('L3', parent=card_title, fontSize=10.5, textColor=ACCENT_AMBER)),
            Paragraph(
                "• Core voice ledger remains permanently free to maximize network adoption.<br/>"
                "• Premium monetization: Automated WhatsApp payment reminders with UPI payment links, supplier GST invoice exports, and working-capital microcredit scoring based on verified transaction history.",
                body_text
            )
        ]
    ]

    launch_tbl = Table(launch_rows, colWidths=[240, 460])
    launch_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 9),
        ('BOTTOMPADDING', (0,0), (-1,-1), 9),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(launch_tbl)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 6: CORE ARCHITECTURE & VERIFICATION
    # ==========================================
    story.append(Paragraph("5. Technical Architecture & Verification", slide_title))
    story.append(Paragraph("Production-ready, battle-tested prototype compliant with all hackathon evaluation criteria", slide_subtitle))

    feature_table_data = [
        [
            Paragraph("<b>Capability</b>", tbl_header),
            Paragraph("<b>Voice Example</b>", tbl_header),
            Paragraph("<b>System Action & Validation</b>", tbl_header),
        ],
        [
            Paragraph("<b>Cash / UPI Sale</b>", tbl_cell),
            Paragraph("<i>'Sale 300 cash'</i><br/><i>'Dhai sau rupaye upi'</i>", tbl_cell),
            Paragraph("Extracts amounts including vernacular words (<i>dhai sau</i> = ₹250). Increments Daily Sales & payment mode split.", tbl_cell),
        ],
        [
            Paragraph("<b>Customer Udhaar (Credit)</b>", tbl_cell),
            Paragraph("<i>'Ramesh 500 udhar'</i>", tbl_cell),
            Paragraph("Creates or updates 'Ramesh' khata ledger. Adds ₹500 to receivables (Lena).", tbl_cell),
        ],
        [
            Paragraph("<b>Repayment (Jama)</b>", tbl_cell),
            Paragraph("<i>'Ramesh jama 200'</i>", tbl_cell),
            Paragraph("Reduces customer balance by ₹200. Automatically adds ₹200 to Cash in Hand.", tbl_cell),
        ],
        [
            Paragraph("<b>Shop Expenses (Kharcha)</b>", tbl_cell),
            Paragraph("<i>'Chai 40 rupaye kharcha'</i>", tbl_cell),
            Paragraph("Logs ₹40 expense under 'Chai & Snacks'. Deducts ₹40 from net cash in hand.", tbl_cell),
        ],
        [
            Paragraph("<b>Spoken Hisaab Queries</b>", tbl_cell),
            Paragraph("<i>'Aaj ki total sale kitni hui?'</i><br/><i>'Ramesh ka hisaab dikhao'</i>", tbl_cell),
            Paragraph("Computes real-time aggregate totals and displays on-screen answer card.", tbl_cell),
        ],
        [
            Paragraph("<b>8-Sec Undo Safety Net</b>", tbl_cell),
            Paragraph("<i>1-Tap Undo Button</i>", tbl_cell),
            Paragraph("Reversible transaction stack. Reverts ledger state atomically with zero orphaned records.", tbl_cell),
        ],
    ]

    f_tbl = Table(feature_table_data, colWidths=[150, 190, 360])
    f_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
        ('BACKGROUND', (0,1), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(f_tbl)
    story.append(Spacer(1, 8))

    check_p = Paragraph(
        "<b>Verification Status:</b> 17/17 automated test cases passing in <code>scripts/verify-prototype.ts</code>  •  "
        "Starts on <b>Port 3000</b> via <code>docker compose up</code>  •  0 external API keys required",
        ParagraphStyle('Chk', parent=body_text, textColor=ACCENT_GREEN, alignment=1)
    )
    story.append(check_p)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 7: WHY KAAMNOTE WINS & SUBMISSION
    # ==========================================
    story.append(Paragraph("6. Why KaamNote Wins", slide_title))
    story.append(Paragraph("The software that adapts to the shopkeeper, not the other way around", slide_subtitle))

    why_data = [
        [
            Paragraph("<b>1. Zero Typing Barrier</b><br/><font color='#64748b'>Shopkeepers record accounts in 2 seconds while actively weighing flour, packing items, and handing over change.</font>", body_text),
            Paragraph("<b>2. Zero Operating API Cost</b><br/><font color='#64748b'>Eliminating cloud LLM fees allows permanently free core software, ensuring frictionless viral adoption.</font>", body_text),
        ],
        [
            Paragraph("<b>3. Zero Learning Curve</b><br/><font color='#64748b'>Natural Hinglish/Hindi speech matches the way Indian shopkeepers talk to customers every day.</font>", body_text),
            Paragraph("<b>4. Complete Bahi-Khata Suite</b><br/><font color='#64748b'>Unified sales, credit, repayments, expenses, customer balances, and spoken queries in one ledger.</font>", body_text),
        ]
    ]

    why_tbl = Table(why_data, colWidths=[350, 350])
    why_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(why_tbl)
    story.append(Spacer(1, 20))

    footer_card = Table(
        [[
            Paragraph(
                "<b>GitHub Repository:</b> <font color='#0369a1'>https://github.com/thedev-d/kaamnote</font><br/>"
                "<b>One-Command Run:</b> <font color='#047857'>docker compose up</font> (Opens on http://localhost:3000)<br/>"
                "<b>Philosophy:</b> You run the shop. KaamNote keeps the hisaab.",
                body_text
            )
        ]],
        colWidths=[700]
    )
    footer_card.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1.5, ACCENT_GREEN),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 16),
        ('RIGHTPADDING', (0,0), (-1,-1), 16),
    ]))
    story.append(footer_card)

    doc.build(story, onFirstPage=draw_header_footer, onLaterPages=draw_header_footer)
    print(f"Pitch Deck PDF successfully created at: {filename}")

if __name__ == '__main__':
    out_path = '/home/devd/Prototype/KaamNote_Pitch_Deck.pdf'
    build_pdf(out_path)
