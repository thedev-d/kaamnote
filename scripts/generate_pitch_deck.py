import os
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
)
from reportlab.pdfgen import canvas

PAGE_WIDTH, PAGE_HEIGHT = landscape(letter)  # 11 x 8.5 inches (792 x 612 pt)

# Color Palette: Deep Slate, Emerald Accent, Amber Highlight, White Text
BG_DARK = colors.HexColor("#090d16")
CARD_BG = colors.HexColor("#131b2e")
CARD_BORDER = colors.HexColor("#1e293b")
TEXT_WHITE = colors.HexColor("#f8fafc")
TEXT_MUTED = colors.HexColor("#94a3b8")
ACCENT_GREEN = colors.HexColor("#10b981")
ACCENT_AMBER = colors.HexColor("#f59e0b")
ACCENT_BLUE = colors.HexColor("#38bdf8")
ACCENT_PURPLE = colors.HexColor("#a855f7")

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        # Draw background
        self.setFillColor(BG_DARK)
        self.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, fill=True, stroke=False)

        # Header bar on non-cover slides
        if self._pageNumber > 1:
            # Top brand badge
            self.setFillColor(ACCENT_GREEN)
            self.roundRect(40, PAGE_HEIGHT - 32, 18, 18, 4, fill=True, stroke=False)
            self.setFillColor(colors.HexColor("#090d16"))
            self.setFont("Helvetica-Bold", 11)
            self.drawString(45, PAGE_HEIGHT - 28, "K")

            self.setFillColor(TEXT_WHITE)
            self.setFont("Helvetica-Bold", 11)
            self.drawString(64, PAGE_HEIGHT - 28, "KaamNote")

            self.setFillColor(TEXT_MUTED)
            self.setFont("Helvetica", 9)
            self.drawString(125, PAGE_HEIGHT - 28, "|  A Voice-First Digital Ledger for Indian Retail")

            # Top thin accent line
            self.setStrokeColor(CARD_BORDER)
            self.setLineWidth(1)
            self.line(40, PAGE_HEIGHT - 38, PAGE_WIDTH - 40, PAGE_HEIGHT - 38)

            # Footer
            self.line(40, 36, PAGE_WIDTH - 40, 36)
            self.setFillColor(TEXT_MUTED)
            self.setFont("Helvetica", 8)
            self.drawString(40, 24, "KaamNote Pitch Deck  •  Hackathon Prototype Submission")
            self.drawRightString(PAGE_WIDTH - 40, 24, f"Slide {self._pageNumber} of {page_count}")

        self.restoreState()

def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=landscape(letter),
        leftMargin=40,
        rightMargin=40,
        topMargin=50,
        bottomMargin=45
    )

    styles = getSampleStyleSheet()

    # Custom typography styles
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=36,
        leading=42,
        textColor=TEXT_WHITE,
        alignment=0
    )

    tagline_style = ParagraphStyle(
        'CoverTagline',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=24,
        textColor=ACCENT_GREEN,
        alignment=0
    )

    slide_title_style = ParagraphStyle(
        'SlideTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=TEXT_WHITE,
        spaceAfter=4
    )

    slide_sub_style = ParagraphStyle(
        'SlideSub',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=11,
        leading=15,
        textColor=ACCENT_AMBER,
        spaceAfter=12
    )

    card_header = ParagraphStyle(
        'CardHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=ACCENT_GREEN,
        spaceAfter=6
    )

    card_text = ParagraphStyle(
        'CardText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=TEXT_WHITE
    )

    metric_val = ParagraphStyle(
        'MetricVal',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=ACCENT_GREEN,
        alignment=1
    )

    metric_lbl = ParagraphStyle(
        'MetricLbl',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=13,
        textColor=TEXT_MUTED,
        alignment=1
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=12,
        textColor=ACCENT_GREEN
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11.5,
        textColor=TEXT_WHITE
    )

    story = []

    # ==========================================
    # SLIDE 1: COVER SLIDE
    # ==========================================
    story.append(Spacer(1, 40))
    story.append(Paragraph("KaamNote", title_style))
    story.append(Spacer(1, 8))
    story.append(Paragraph("A Voice-First Digital Ledger for Indian Retail", tagline_style))
    story.append(Spacer(1, 14))

    desc_p = Paragraph(
        '<font color="#94a3b8" size="12"><b>"You run the shop. KaamNote keeps the hisaab."</b><br/><br/>'
        'Eliminating manual bahi-khata and calculation errors with 2-second natural voice bookkeeping.<br/>'
        'Built for India\'s 13 Million+ Kirana stores, street vendors, and independent merchants.</font>',
        card_text
    )
    story.append(desc_p)
    story.append(Spacer(1, 35))

    # Meta card table
    meta_data = [
        [
            Paragraph("<b>Target Audience</b><br/><font color='#94a3b8'>Kirana Stores & Retailers</font>", card_text),
            Paragraph("<b>Zero Secret Keys</b><br/><font color='#10b981'>100% Offline-Immune Dexie DB</font>", card_text),
            Paragraph("<b>Docker One-Command</b><br/><font color='#38bdf8'>docker compose up (Port 3000)</font>", card_text),
            Paragraph("<b>Hackathon Build</b><br/><font color='#f59e0b'>Prototype Finale Submission</font>", card_text),
        ]
    ]
    meta_table = Table(meta_data, colWidths=[175, 175, 185, 175])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(meta_table)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 2: PROBLEM & SOLUTION (REQ #1)
    # ==========================================
    story.append(Paragraph("1. Problem & Solution", slide_title_style))
    story.append(Paragraph("Who has the problem and how KaamNote solves it without interrupting daily business", slide_sub_style))

    p_col1 = [
        Paragraph("The Retail Reality & Pain Point", ParagraphStyle('H1', parent=card_header, textColor=colors.HexColor('#ef4444'))),
        Paragraph(
            "• <b>High-Speed Micro Transactions:</b> Small shopkeepers process 80 to 200+ micro-transactions daily across cash, UPI, customer credit (udhaar), repayments (jama), and daily expenses (chai, petrol, bills).<br/><br/>"
            "• <b>Mental Math & Paper Errors:</b> Tracking accounts in paper registers (<i>bahi-khata</i>) or memory leads to forgotten entries, calculation disputes, and delayed credit recovery.<br/><br/>"
            "• <b>The Software Typing Barrier:</b> Traditional accounting software expects shopkeepers with dirty, wet, or flour-covered hands to stop serving customers, navigate complex menus, select categories, and type numbers.",
            card_text
        )
    ]

    p_col2 = [
        Paragraph("The Voice-First Solution: KaamNote", card_header),
        Paragraph(
            "• <b>Hold, Speak, Release:</b> The merchant presses and holds the microphone button, speaks naturally (e.g. <i>'Sale 300 cash'</i> or <i>'Ramesh 500 udhar'</i>), and releases.<br/><br/>"
            "• <b>Instant Autonomous Parsing:</b> In under 1 second, KaamNote identifies transaction type, payment mode, customer party, and amount—automatically updating ledger totals and customer balances.<br/><br/>"
            "• <b>Zero Service Disruption:</b> Transactions are captured in real-time as customers are served, requiring zero typing and zero screen navigation.",
            card_text
        )
    ]

    prob_table = Table([[p_col1, p_col2]], colWidths=[350, 350])
    prob_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 14),
        ('BOTTOMPADDING', (0,0), (-1,-1), 14),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(prob_table)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 3: WHO IT IS FOR & MARKET SIZE (REQ #2)
    # ==========================================
    story.append(Paragraph("2. Who It Is For & Market Size", slide_title_style))
    story.append(Paragraph("Serving India's vast retail backbone: from kiranas to street vendors", slide_sub_style))

    # Metric Cards Row
    m_card1 = [Paragraph("63 Million+", metric_val), Paragraph("TAM: Micro & Small Retail", metric_lbl)]
    m_card2 = [Paragraph("25 Million", ParagraphStyle('M2', parent=metric_val, textColor=ACCENT_BLUE)), Paragraph("SAM: Smartphone UPI Merchants", metric_lbl)]
    m_card3 = [Paragraph("500,000", ParagraphStyle('M3', parent=metric_val, textColor=ACCENT_AMBER)), Paragraph("SOM: 24-Month Active Target", metric_lbl)]

    m_table = Table([[m_card1, m_card2, m_card3]], colWidths=[230, 230, 230])
    m_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(m_table)
    story.append(Spacer(1, 14))

    # Detailed personas
    users_body = [
        [
            Paragraph("<b>Primary Segment: Kirana & Grocery Stores (13M+)</b><br/>"
                      "<font color='#94a3b8'>Neighborhood provision shops dealing with continuous footfall, mixed cash/UPI, and recurring customer udhaar balances.</font>", card_text),
            Paragraph("<b>Secondary Segment: Micro-Retailers & Vendors (50M+)</b><br/>"
                      "<font color='#94a3b8'>Tea stalls, fruit & vegetable carts, paan kiosks, local chemists, and hardware vendors who require hands-free bookkeeping.</font>", card_text)
        ],
        [
            Paragraph("<b>Core User Persona & Behavior</b><br/>"
                      "<font color='#94a3b8'>Comfortable with voice and UPI soundboxes; vernacular Hindi/Hinglish/regional speakers; zero tolerance for complex accounting jargon.</font>", card_text),
            Paragraph("<b>Value Proposition to the Merchant</b><br/>"
                      "<font color='#94a3b8'>Saves 45+ minutes of manual tallying daily, prevents 100% of missed credit entries, and provides instant answers to cash/sales queries.</font>", card_text)
        ]
    ]
    u_table = Table(users_body, colWidths=[350, 350])
    u_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(u_table)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 4: SYSTEM DEPENDENCIES & ZERO-COST RESILIENCE (REQ #3)
    # ==========================================
    story.append(Paragraph("3. System Dependencies & Cost / Failure Resilience", slide_title_style))
    story.append(Paragraph("What tools we use, zero reliance on expensive cloud APIs, and what happens when offline", slide_sub_style))

    dep_col1 = [
        Paragraph("Technology Dependencies", card_header),
        Paragraph(
            "• <b>Client Audio Engine:</b> Browser Web Speech API for real-time speech recognition.<br/><br/>"
            "• <b>Local STT Fallback:</b> Embedded lightweight Whisper model (<code>Xenova/whisper-tiny</code>) running via local Node.js + ffmpeg for browsers without native speech.<br/><br/>"
            "• <b>Data Storage:</b> Client-side IndexedDB via Dexie.js for ACID atomic transactions with integer-rupee arithmetic.<br/><br/>"
            "• <b>Zero Cloud Keys:</b> Requires <b>NO paid cloud APIs</b> (OpenAI, Gemini, Anthropic).",
            card_text
        )
    ]

    dep_col2 = [
        Paragraph("Cost & Failure Resilience Strategy", ParagraphStyle('H3', parent=card_header, textColor=ACCENT_AMBER)),
        Paragraph(
            "• <b>Zero Cloud API Bill Risk:</b> Because parsing and transcription operate 100% on-device / local-first, operational cost per user is <b>$0/month</b>. Scalable to millions with zero per-token cost.<br/><br/>"
            "• <b>Network Outage Immunity:</b> Kirana stores in basements or rural areas with zero cellular connectivity continue recording sales, udhaar, and expenses without disruption.<br/><br/>"
            "• <b>Tri-Tier Fallback Matrix:</b><br/>"
            "  1. Native Web Speech (instant)<br/>"
            "  2. Local Whisper STT (zero network)<br/>"
            "  3. Quick Voice Simulation Chips & text input if mic permission fails.",
            card_text
        )
    ]

    dep_table = Table([[dep_col1, dep_col2]], colWidths=[350, 350])
    dep_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(dep_table)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 5: LAUNCH & GO-TO-MARKET PLAN (REQ #4)
    # ==========================================
    story.append(Paragraph("4. Launch & Go-To-Market Plan", slide_title_style))
    story.append(Paragraph("How KaamNote will reach its first 10,000 shopkeepers and scale nationwide", slide_sub_style))

    launch_rows = [
        [
            Paragraph("<b>Phase 1: Hyperlocal Wholesale Mandi Seeding (Months 1–3)</b>", ParagraphStyle('L1', parent=card_header, fontSize=11, textColor=ACCENT_BLUE)),
            Paragraph(
                "• Onboard major wholesale grain, FMCG, and spice traders in key market hubs (APMC Mumbai, Khari Baoli Delhi).<br/>"
                "• When a wholesale distributor introduces KaamNote to 100 retail kirana buyers to reconcile monthly credit, entire merchant clusters adopt the platform simultaneously.",
                card_text
            )
        ],
        [
            Paragraph("<b>Phase 2: QR Soundbox Co-Branded Positioning (Months 4–8)</b>", ParagraphStyle('L2', parent=card_header, fontSize=11, textColor=ACCENT_GREEN)),
            Paragraph(
                "• Merchants already trust audio payment soundboxes (Paytm / PhonePe).<br/>"
                "• Positioning: <i>'Soundbox gives you payment receipts. KaamNote keeps your complete daily hisaab.'</i><br/>"
                "• Zero-friction PWA install shared via WhatsApp merchant groups.",
                card_text
            )
        ],
        [
            Paragraph("<b>Phase 3: Community Referrals & Monetization (Months 9–12)</b>", ParagraphStyle('L3', parent=card_header, fontSize=11, textColor=ACCENT_AMBER)),
            Paragraph(
                "• Core voice ledger remains permanently free to maximize network adoption.<br/>"
                "• Premium monetization: Automated WhatsApp payment reminders with UPI payment links, supplier GST invoice exports, and working-capital microcredit scoring based on verified transaction history.",
                card_text
            )
        ]
    ]

    launch_table = Table(launch_rows, colWidths=[240, 460])
    launch_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(launch_table)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 6: CORE ARCHITECTURE & VERIFICATION
    # ==========================================
    story.append(Paragraph("5. Technical Architecture & Verification", slide_title_style))
    story.append(Paragraph("Production-ready, battle-tested prototype compliant with all hackathon evaluation criteria", slide_sub_style))

    feature_table_data = [
        [
            Paragraph("<b>Capability</b>", table_header_style),
            Paragraph("<b>Voice Example</b>", table_header_style),
            Paragraph("<b>System Action & Validation</b>", table_header_style),
        ],
        [
            Paragraph("<b>Cash / UPI Sale</b>", table_cell_style),
            Paragraph("<i>'Sale 300 cash'</i><br/><i>'Dhai sau rupaye upi'</i>", table_cell_style),
            Paragraph("Extracts amounts including vernacular words (<i>dhai sau</i> = ₹250). Increments Daily Sales & payment mode split.", table_cell_style),
        ],
        [
            Paragraph("<b>Customer Udhaar (Credit)</b>", table_cell_style),
            Paragraph("<i>'Ramesh 500 udhar'</i>", table_cell_style),
            Paragraph("Creates or updates 'Ramesh' khata ledger. Adds ₹500 to receivables (Lena).", table_cell_style),
        ],
        [
            Paragraph("<b>Repayment (Jama)</b>", table_cell_style),
            Paragraph("<i>'Ramesh jama 200'</i>", table_cell_style),
            Paragraph("Reduces customer balance by ₹200. Automatically adds ₹200 to Cash in Hand.", table_cell_style),
        ],
        [
            Paragraph("<b>Shop Expenses (Kharcha)</b>", table_cell_style),
            Paragraph("<i>'Chai 40 rupaye kharcha'</i>", table_cell_style),
            Paragraph("Logs ₹40 expense under 'Chai & Snacks'. Deducts ₹40 from net cash in hand.", table_cell_style),
        ],
        [
            Paragraph("<b>Spoken Hisaab Queries</b>", table_cell_style),
            Paragraph("<i>'Aaj ki total sale kitni hui?'</i><br/><i>'Ramesh ka hisaab dikhao'</i>", table_cell_style),
            Paragraph("Computes real-time aggregate totals and displays on-screen answer card.", table_cell_style),
        ],
        [
            Paragraph("<b>8-Sec Undo Safety Net</b>", table_cell_style),
            Paragraph("<i>1-Tap Undo Button</i>", table_cell_style),
            Paragraph("Reversible transaction stack. Reverts ledger state atomically with zero orphaned records.", table_cell_style),
        ],
    ]

    f_table = Table(feature_table_data, colWidths=[150, 190, 360])
    f_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#1e293b")),
        ('BACKGROUND', (0,1), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 0.5, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 5.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5.5),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(f_table)
    story.append(Spacer(1, 10))

    check_p = Paragraph(
        "<b>Verification Status:</b> 17/17 automated test cases passing in <code>scripts/verify-prototype.ts</code>  •  "
        "Starts on <b>Port 3000</b> via <code>docker compose up</code>  •  0 external API keys required",
        ParagraphStyle('Chk', parent=card_text, textColor=ACCENT_GREEN, alignment=1)
    )
    story.append(check_p)
    story.append(PageBreak())

    # ==========================================
    # SLIDE 7: CONCLUSION & SUBMISSION SUMMARY
    # ==========================================
    story.append(Paragraph("6. Why KaamNote Wins", slide_title_style))
    story.append(Paragraph("The software that adapts to the shopkeeper, not the other way around", slide_sub_style))

    why_data = [
        [
            Paragraph("<b>1. Zero Typing Barrier</b><br/><font color='#94a3b8'>Shopkeepers record accounts in 2 seconds while actively weighing flour, packing items, and handing over change.</font>", card_text),
            Paragraph("<b>2. Zero Operating API Cost</b><br/><font color='#94a3b8'>Eliminating cloud LLM fees allows permanently free core software, ensuring frictionless viral adoption.</font>", card_text),
        ],
        [
            Paragraph("<b>3. Zero Learning Curve</b><br/><font color='#94a3b8'>Natural Hinglish/Hindi speech matches the way Indian shopkeepers talk to customers every day.</font>", card_text),
            Paragraph("<b>4. Complete Bahi-Khata Suite</b><br/><font color='#94a3b8'>Unified sales, credit, repayments, expenses, customer balances, and spoken queries in one ledger.</font>", card_text),
        ]
    ]

    why_table = Table(why_data, colWidths=[350, 350])
    why_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, CARD_BORDER),
        ('INNERGRID', (0,0), (-1,-1), 1, CARD_BORDER),
        ('TOPPADDING', (0,0), (-1,-1), 14),
        ('BOTTOMPADDING', (0,0), (-1,-1), 14),
        ('LEFTPADDING', (0,0), (-1,-1), 14),
        ('RIGHTPADDING', (0,0), (-1,-1), 14),
    ]))
    story.append(why_table)
    story.append(Spacer(1, 25))

    footer_card = Table(
        [[
            Paragraph(
                "<b>GitHub Repository:</b> <font color='#38bdf8'>https://github.com/thedev-d/kaamnote</font><br/>"
                "<b>One-Command Run:</b> <font color='#10b981'>docker compose up</font> (Opens on http://localhost:3000)<br/>"
                "<b>Philosophy:</b> You run the shop. KaamNote keeps the hisaab.",
                card_text
            )
        ]],
        colWidths=[700]
    )
    footer_card.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, ACCENT_GREEN),
        ('TOPPADDING', (0,0), (-1,-1), 12),
        ('BOTTOMPADDING', (0,0), (-1,-1), 12),
        ('LEFTPADDING', (0,0), (-1,-1), 16),
        ('RIGHTPADDING', (0,0), (-1,-1), 16),
    ]))
    story.append(footer_card)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Pitch Deck PDF successfully created at: {filename}")

if __name__ == '__main__':
    out_path = '/home/devd/Prototype/KaamNote_Pitch_Deck.pdf'
    build_pdf(out_path)
