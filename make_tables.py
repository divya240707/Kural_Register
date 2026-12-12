import json
import pandas as pd

def read(path):
    df = pd.read_excel(path)
    df.columns = [str(c).strip() for c in df.columns]
    key = df.columns[0]
    table = {}
    for _, row in df.iterrows():
        table[f"{float(row[key]):g}"] = [float(row["L"]), float(row["M"]), float(row["S"])]
    return table

who = {}
for sex, folder in (("M", "boys"), ("F", "girls")):
    lhfa = read(f"data/{folder}_lhfa_0_2.xlsx")
    lhfa.update(read(f"data/{folder}_lhfa_2_5.xlsx"))
    who[sex] = {
        "wfa": read(f"data/{folder}_wfa.xlsx"),
        "lhfa": lhfa,
        "wfl": read(f"data/{folder}_wfl.xlsx"),
        "wfh": read(f"data/{folder}_wfh.xlsx"),
    }

with open("who-tables.js", "w", encoding="utf-8") as f:
    f.write("const WHO = " + json.dumps(who) + ";\n")
print("done")