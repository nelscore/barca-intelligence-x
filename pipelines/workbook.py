import pandas as pd
import xlsxwriter

d = pd.read_csv("dist/barca.csv")
w = xlsxwriter.Workbook("dist/management.xlsx")
navy = "#0D1D3A"


def fmt(bg, fg, size=11, **kw):
    return w.add_format(
        dict(
            bg_color=bg,
            font_color=fg,
            font_size=size,
            font_name="Calibri",
            valign="vcenter",
            **kw,
        )
    )


head = fmt(navy, "white", 16, bold=True)
sub = fmt("#2552AD", "white", bold=True)
num = fmt("#EFF4FC", navy, num_format="#,##0;[Red](#,##0);–")
entry = fmt("#E4EDFF", "#154DDD", bold=True, num_format="0")


def sheet(k, title, n):
    s = w.add_worksheet(k)
    s.hide_gridlines(2)
    s.set_column(0, n, 17)
    s.merge_range(0, 0, 0, n, title, head)
    s.set_row(0, 38)
    s.freeze_panes(3, 1)
    s.set_landscape()
    s.fit_to_pages(1, 1)
    s.set_default_row(21)
    return s


s = sheet(
    "Management", "BARÇA   /   League performance     •     OpenFootball   2015–26", 7
)
f = sheet("Fixtures", "BARÇA   /   Match ledger     •     1 = home, 0 = away", 8)
b = sheet("Budget", "PLANNING   /   Illustrative transaction     •     € million", 5)
f.set_column(2, 2, 29)
cols = "season played opponent venue gf ga points wins match_id".split()
f.write_row(2, 0, cols, sub)
for i, r in enumerate(d[cols].values.tolist(), 3):
    f.write_row(i, 0, r)
f.autofilter(2, 0, 420, 8)
s.write_row(
    2,
    0,
    [
        "Start year",
        "Played",
        "Wins",
        "Goals for",
        "Against",
        "Home pts",
        "Away pts",
        "Total",
    ],
    sub,
)
for i, (y, g) in enumerate(d.groupby("season"), 4):
    s.write(i - 1, 0, int(y), sub)
    for j, (key, col) in enumerate(
        zip(["wins", "wins", "gf", "ga", "points", "points", "points"], "HHEFGGG"), 1
    ):
        criteria = f"Fixtures!$A$4:$A$421,$A{i}"
        q = g
        if j in (5, 6):
            criteria += f",Fixtures!$D$4:$D$421,{6-j}"
            q = g[g.venue == 6 - j]
        formula = (
            f"=SUMIFS(Fixtures!${col}$4:${col}$421,{criteria})"
            if j > 1
            else f"=COUNTIF({criteria})"
        )
        s.write_formula(i - 1, j, formula, num, len(q) if j == 1 else int(q[key].sum()))
s.merge_range(
    "A16:H16",
    "2025/26 vs 2024/25    •    Home +14 points    /    Away −8 points    /    Net +6 points    •    archived finding",
    sub,
)
chart = w.add_chart({"type": "column", "subtype": "stacked"})
for col, color in [("F", "#2552AD"), ("G", "#B62759")]:
    chart.add_series(
        {
            "name": f"=Management!${col}$3",
            "categories": "=Management!$A$4:$A$14",
            "values": f"=Management!${col}$4:${col}$14",
            "fill": {"color": color},
            "border": {"none": True},
        }
    )
chart.set_title({"name": "Points by venue"})
chart.set_legend({"position": "bottom"})
chart.set_size({"width": 790, "height": 310})
s.insert_chart("A18", chart)
b.set_column("A:A", 30)
b.set_column("B:B", 18)
b.write_row("A3", ["Editable assumptions", "€m or years"], sub)
for i, (k, v) in enumerate(
    zip(
        [
            "Fee budget",
            "Fee paid upfront",
            "Annual wages",
            "Contract years",
            "Revenue",
            "Existing costs",
        ],
        [80, 60, 8, 5, 1000, 980],
    ),
    3,
):
    b.write(i, 0, k)
    b.write(i, 1, v, entry)
    b.data_validation(
        i,
        1,
        i,
        1,
        {
            "validate": "integer",
            "criteria": "between",
            "minimum": 1 if i == 6 else 0,
            "maximum": 10 if i == 6 else 5000,
        },
    )
for i, (k, form, v) in enumerate(
    [
        ("Fee headroom", "=B4-B5", 20),
        ("Annual amortization", "=B5/B7", 12),
        ("Break-even revenue", "=B9+B6+B12", 1000),
        ("Annual balance", "=B8-B13", 0),
        ("Costs +5% balance", "=B14-B9*5%", -49),
    ],
    10,
):
    b.write(i, 0, k, sub)
    b.write_formula(i, 1, form, num, v)
b.merge_range(
    "A18:F18",
    "Assumes straight-line amortization. Excludes tax and resale. No club budget implied.",
    sub,
)
w.close()
