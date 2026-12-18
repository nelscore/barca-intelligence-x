import pandas as pd, json, base64
from pathlib import Path

root = Path("powerbi")


def write(p, d):
    p = root / p
    p.parent.mkdir(exist_ok=True, parents=True)
    p.write_text(json.dumps(d, indent=2))


def meta(kind, ver="2.0.0", **kw):
    return {
        "$schema": f"https://developer.microsoft.com/json-schemas/fabric/item/report/definition/{kind}/{ver}/schema.json",
        **kw,
    }


write(
    "BarcaX.pbip",
    dict(
        version="1.0",
        artifacts=[dict(report=dict(path="BarcaX.Report"))],
        settings=dict(enableAutoRecovery=True),
    ),
)
write("BarcaX.SemanticModel/definition.pbism", dict(version="1.0", settings={}))
write(
    "BarcaX.Report/definition.pbir",
    dict(
        version="4.0",
        datasetReference=dict(byPath=dict(path="../BarcaX.SemanticModel")),
    ),
)
tables = []
rels = []


def tab(name, df, measures):
    cols = []
    casts = []
    for k in df:
        typ, m = {
            "O": ("string", "type text"),
            "f": ("double", "type number"),
            "i": ("int64", "Int64.Type"),
        }[df[k].dtype.kind]
        cols.append(dict(name=k, dataType=typ, sourceColumn=k, summarizeBy="none"))
        casts.append('{"' + k + '",' + m + "}")
    b = base64.b64encode(df.to_csv(index=False).encode()).decode()
    expr = (
        'Table.TransformColumnTypes(Table.PromoteHeaders(Csv.Document(Binary.FromText("'
        + b
        + '",BinaryEncoding.Base64),[Delimiter=",",Encoding=65001])),{'
        + ",".join(casts)
        + '},"en-US")'
    )
    tables.append(
        dict(
            name=name,
            columns=cols,
            partitions=[
                dict(name=name, mode="import", source=dict(type="m", expression=expr))
            ],
            measures=[
                dict(
                    name=k,
                    expression=v,
                    formatString=(
                        '#,0.00 "€";(#,0.00 "€")'
                        if "EUR" in k
                        else "#,0"
                        if k
                        in (
                            "Sites",
                            "Moves",
                            "Operating days",
                            "Source intervals",
                            "Converted hours",
                            "Negative hours",
                            "Lower noon sites",
                        )
                        else "#,0.00"
                    ),
                )
                for k, v in measures.items()
            ],
        )
    )


r = Path("BarcaX.Report/definition")
write(r / "version.json", meta("versionMetadata", "1.0.0", version="2.0.0"))
write(r / "report.json", meta("report", themeCollection={}))


def uid(n):
    return f"{n:020}"


def field(s):
    t, k = s.split(".")
    return dict(
        field={
            (
                "Measure"
                if (
                    k
                    in {
                        m["name"]
                        for a in tables
                        if a["name"] == t
                        for m in a["measures"]
                    }
                )
                else "Column"
            ): dict(Expression=dict(SourceRef=dict(Entity=t)), Property=k)
        },
        queryRef=s,
        nativeQueryRef=k,
    )


def visual(i, kind, pos, **fields):
    key = uid(10 * j + i)
    x, y, w, h = pos
    write(
        path / "visuals" / key / "visual.json",
        meta(
            "visualContainer",
            "2.1.0",
            name=key,
            position=dict(x=x, y=y, width=w, height=h, z=i, tabOrder=i),
            visual=dict(
                visualType=kind,
                query=dict(
                    queryState={
                        k: dict(projections=[field(s) for s in v])
                        for k, v in fields.items()
                    }
                ),
            ),
        ),
    )


df = pd.read_csv("dist/barca.csv")[
    ["season", "opponent", "gf", "ga", "points", "venue"]
].rename(columns={"points": "pts"})
df["ground"] = df.pop("venue").map({1: "Home", 0: "Away"})
df["campaign"] = df.season.map(lambda n: f"{n}/{(n + 1) % 100:02d}")
measures = {
    "Games": "COUNTROWS(Club)",
    "Points": "SUM(Club[pts])",
    "Goals scored": "SUM(Club[gf])",
    "Goals conceded": "SUM(Club[ga])",
    "Goal margin": "[Goals scored]-[Goals conceded]",
    "PPG": "DIVIDE([Points],[Games])",
    "Victories": "COUNTROWS(FILTER(Club,Club[gf]>Club[ga]))",
    "Drawn": "COUNTROWS(FILTER(Club,Club[gf]=Club[ga]))",
    "Defeats": "COUNTROWS(FILTER(Club,Club[gf]<Club[ga]))",
}
tab("Club", df, measures)
lab = json.loads(Path("dist/lab.json").read_text())
rates = pd.DataFrame(
    [
        dict(
            candidate=k,
            window=w,
            loss=s[w]["loss"],
            brier=s[w]["brier"],
            macro=s[w]["macro"],
        )
        for k, s in lab["scores"].items()
        for w in ["test", "later"]
    ]
)
perf = {
    "Log loss": "AVERAGE(Scores[loss])",
    "Brier score": "AVERAGE(Scores[brier])",
    "Macro F1": "AVERAGE(Scores[macro])",
}
tab("Scores", rates, perf)
for t in tables:
    for m in t["measures"]:
        m["formatString"] = (
            "0.0000"
            if t["name"] == "Scores"
            else "0.00"
            if m["name"] == "PPG"
            else "#,0"
        )
for j, (title, src, axis, fil, vals) in enumerate(
    [
        (
            "Barcelona | League seasons",
            "Club",
            "campaign",
            "ground",
            ["Points", "Goals scored", "Goals conceded"],
        ),
        ("Opposition | Points per game", "Club", "opponent", "campaign", ["PPG"]),
        (
            "Model lab | Retrospective windows",
            "Scores",
            "candidate",
            "window",
            ["Log loss", "Brier score", "Macro F1"],
        ),
    ],
    1,
):
    path = r / "pages" / uid(j)
    write(
        path / "page.json",
        meta(
            "page",
            name=uid(j),
            displayName=title,
            displayOption="FitToPage",
            height=720,
            width=1280,
        ),
    )
    visual(1, "slicer", (20, 24, 195, 655), Values=[src + "." + fil])
    visual(
        2,
        "clusteredColumnChart",
        (234, 14, 1024, 346),
        Category=[src + "." + axis],
        Y=[src + "." + v for v in vals],
        **({"Series": ["Scores.window"]} if j == 3 else {}),
    )
    visual(
        3,
        "tableEx",
        (234, 375, 1024, 330),
        Values=[src + "." + axis]
        + (["Scores.window"] if j == 3 else [])
        + [src + "." + k for k in (perf if j == 3 else measures)],
    )
write(
    r / "pages/pages.json",
    meta(
        "pagesMetadata",
        "1.0.0",
        pageOrder=list(map(uid, range(1, 4))),
        activePageName=uid(1),
    ),
)
write(
    "BarcaX.SemanticModel/model.bim",
    dict(
        name="BarcaX",
        compatibilityLevel=1567,
        model=dict(
            culture="en-US",
            defaultPowerBIDataSourceVersion="powerBI_V3",
            tables=tables,
            relationships=rels,
        ),
    ),
)
import zipfile

with zipfile.ZipFile("PowerBI.zip", "w", 8) as z:
    for p in sorted(root.rglob("*")):
        if p.is_file() and "BarcaX" in str(p) and ".pbi" not in p.parts:
            z.write(p)
checks = []
for name, v in zip(measures, [418, 950, 1002, 384, 618, 950 / 418, 294, 68, 56]):
    checks.append((name, "[" + name + "]", v))
for home, pts in [("Home", 516), ("Away", 434)]:
    checks.append((home, f'CALCULATE([Points],Club[ground]="{home}")', pts))
checks.append(("Last season", "CALCULATE([Points],Club[season]=2025)", 94))
for k in ("DC", "Elo", "XGB2", "Forest"):
    for label, col in zip(perf, ["loss", "brier", "macro"]):
        checks.append(
            (
                k + " " + label,
                f'CALCULATE([{label}],Scores[candidate]="{k}",Scores[window]="test")',
                lab["scores"][k]["test"][col],
            )
        )
assert len(checks) == 24
Path("DesktopChecks.dax").write_text(
    "EVALUATE\nVAR Checks = UNION(\n"
    + ",\n".join(
        f'ROW("Check","{k}","Actual",{e},"Expected",{v},"Tolerance",0.000001)'
        for k, e, v in checks
    )
    + ')\nRETURN ADDCOLUMNS(Checks,"Result",IF(NOT ISBLANK([Actual]) && ABS([Actual]-[Expected]) <= [Tolerance],"PASS","FAIL"))\nORDER BY [Check]\n'
)
