from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from reportlab.lib.colors import HexColor as C
import json

for k, f in [("I", "4"), ("B", "7"), ("T", "title")]:
    fm.registerFont(TTFont(k, "dist/" + f + ".ttf"))
c = canvas.Canvas("dist/review.pdf", pagesize=(595, 842))
c.setTitle("Barça Intelligence X | Portfolio review")
c.setAuthor("Nelsan Meher")
ink = "#10203D"
blue = "#184DC7"
red = "#AE204D"
gray = "#50617D"


def text(x, y, s, n=11, f="I", color=ink):
    c.setFillColor(C(color))
    c.setFont(f, n)
    c.drawString(x, 842 - y, s)


def rect(x, y, w, h, color):
    c.setFillColor(C(color))
    c.rect(x, 842 - y - h, w, h, fill=1, stroke=0)


def para(y, s, n=11, w=495):
    for l in simpleSplit(s, "I", n, w):
        text(46, y, l, n, "I", gray)
        y += n * 1.48
    return y


def page(i, label, t):
    if i > 1:
        c.showPage()
    rect(0, 0, 595, 9, blue)
    rect(435, 0, 160, 9, red)
    text(46, 54, "BARÇA INTELLIGENCE X     /     " + label, 10, "B", blue)
    text(46, 110, t, 32, "T")
    rect(46, 786, 502, 1, "#DAE1F0")
    text(
        46,
        809,
        "Nelsan Meher     /     Independent portfolio     /     Data through 24 May 2026",
        9,
        "I",
        gray,
    )
    text(512, 809, f"0{i} / 04", 9, "B", blue)


page(1, "01     PERFORMANCE", "Six more points hide an away decline")
para(
    145,
    "Barcelona rose from 88 to 94 league points in 2025/26. A perfect 19 home wins offset an eight-point decline on the road. Start the performance review with away games.",
)
c.drawImage("screenshots/executive1440.png", 46, 274, width=502, height=334.7)
text(46, 605, "Where to investigate", 16, "B")
para(
    636,
    "Away goals fell from 50 to 38 and goals conceded rose from 19 to 26. Review both finishing and defensive concessions against comparable opponents. Results alone cannot isolate chance quality, injuries or tactics.",
)
para(
    722,
    "Evidence    /    OpenFootball results in the project workbook. SQL and the two dashboard extracts agree on all 418 Barcelona fixtures.",
    10,
)
page(2, "02     FORECASTS", "What should count as a good forecast?")
para(
    150,
    "Choose a model on rolling validation log loss. Choose a decision rule separately, using the cost of missed draws and false alarms. The two choices answer different questions.",
)
data = json.load(open("dist/evaluation.json"))
m = data["models"][data["best"]]
p = data["policy"]
r = m["test"]
for i, row in enumerate(
    [
        ["Rule", "Accuracy", "Draw recall", "Macro F1", "Log loss"],
        ["Always home", "46.7%", "0.0%", "0.212", "—"],
        ["Forest v1", "52.8%", "2.1%", "0.390", "0.985"],
    ]
    + [
        [
            k,
            f"{v['accuracy']:.1%}",
            f"{v['1']['recall']:.1%}",
            f"{v['macro avg']['f1-score']:.3f}",
            f"{v['loss']:.3f}",
        ]
        for k, v in [("DC · argmax", r), ("DC · draw ×1.45", p)]
    ]
):
    y = 211 + i * 34
    rect(46, y, 502, 33, ink if not i else "#EFF4FC")
    for x, k in zip([56, 201, 294, 394, 478], row):
        text(x, y + 21, k, 10, "B" if not i else "I", "#FFFFFF" if not i else ink)
text(46, 421, "47 true draws, 108 false alarms", 16, "B")
para(
    452,
    "The adjusted policy called 155 draws and found 47 of 190. The standard rule found none. Most draw probabilities sit between 20% and 30%, below the leading result. Multiplying the draw score changes the pick while leaving published probabilities intact.",
)
text(46, 552, "Why validation comes first", 16, "B")
para(
    583,
    "The low-score correction with ρ = −0.10 and temperature 0.85 gave 0.9802 validation loss. XGBoost scored 0.9721 on the test versus 0.9751 for the selected model. Switching now would use the test for selection. The 760 fixtures were previously reported, so no fresh holdout claim is warranted.",
)
para(
    712,
    "The 95% match-resampling interval for standard accuracy is 50.3–57.2%. It ignores dependence between matches. Historical probability metrics are reported from the archive.",
    10,
)
page(3, "03     DECISIONS", "Replay the season from 31 December")
para(
    146,
    "At the end of 2025, 209 league fixtures remained. Simulating all of them 10,000 times with seed 17 gave 92.2 mean points and an 87.6% title frequency for Barcelona.",
)
c.drawImage("screenshots/simulation1440.png", 46, 277, width=502, height=334.7)
text(46, 603, "How to use this scenario", 16, "B")
para(
    635,
    "Stress-test scoring rates and lock one fixture. Compare with the same seed. The replay uses independent Poisson rates, frozen at the cutoff. This can understate uncertainty when teams change form. No full-season probability calibration is implied.",
)
para(
    722,
    "Source    /    OpenFootball snapshot. RFEF Article 29 tie rules with seeded lots if fair-play data would be needed. Historical fixture dates are known retrospectively.",
    10,
)
page(4, "04     KURZFASSUNG", "Die Auswärtsbilanz verdient Aufmerksamkeit")
para(
    150,
    "Die Auswertung umfasst 4.180 Spiele aus elf Spielzeiten der spanischen Liga. Für den FC Barcelona stimmen alle 418 Begegnungen in der SQL-Auswertung, der CSV-Datei und dem Dashboard überein.",
)
for i, (label, value) in enumerate(
    [("Heim", "+14"), ("Auswärts", "−8"), ("Gesamt", "+6")]
):
    x = 46 + i * 169
    rect(x, 226, 161, 89, ink)
    text(x + 15, 253, label, 11, "B", "#FFFFFF")
    text(x + 15, 294, value, 29, "T", "#FFCB51")
text(46, 352, "Punkteveränderung 2025/26 gegenüber 2024/25", 12, "B", blue)
para(
    390,
    "Barcelona erzielte auswärts zwölf Tore weniger und kassierte sieben Gegentore mehr. Für eine belastbare Ursachenanalyse fehlen flächendeckende Ereignisdaten. Die elf ausgewählten Clásicos reichen dafür nicht aus.",
)
text(46, 485, "Prognose und Entscheidung trennen", 16, "B")
para(
    518,
    "Das nach Validierungsverlust ausgewählte Modell erreichte im historischen Test 53,7 % Trefferquote. Eine separate Entscheidungsregel erkannte 47 von 190 Remis. Dabei sank die Gesamtquote auf 52,2 %. Die Testdaten waren bereits bekannt.",
)
text(46, 616, "Empfehlung für das Controlling", 16, "B")
para(
    650,
    "Ablöse und jährliche Abschreibung getrennt ausweisen. Die Budgetplanung zeigt beispielhafte Annahmen. Die Vereine veröffentlichen unterschiedliche Umsatzgrößen. Ein direkter Effizienzvergleich wäre deshalb nicht belastbar.",
)
para(
    751,
    "Quellen    /    OpenFootball, StatsBomb Open Data, FC Barcelona und FC Bayern München.",
    10,
)
c.save()
