"""Refresh the phase-one meter from the scoped task list in README.md."""
from pathlib import Path
import re

docs = Path(__file__).resolve().parent
path = docs.parent / "README.md"
text = path.read_text()
scope = text.split("<!-- scope -->")[1].split("<!-- /scope -->")[0]
tasks = re.findall(r"^- \[([ xX])\] ", scope, re.M)
done = sum(t.lower() == "x" for t in tasks)
total = len(tasks)
percent = round(100 * done / total, 1)
fa = str.maketrans("0123456789.", "۰۱۲۳۴۵۶۷۸۹٫")
result = f"{done} از {total} معیار فاز اول · {percent}٪".translate(fa)
meter = f'<!-- meter -->\n**{result}**\n\n![{result}](docs/progress.svg)\n<!-- /meter -->'
path.write_text(re.sub(r"<!-- meter -->.*?<!-- /meter -->", meter, text, flags=re.S))
(docs / "progress.svg").write_text(f"""<svg xmlns="http://www.w3.org/2000/svg" width="720" height="44" viewBox="0 0 720 44" role="img">
<title>{result}</title>
<defs><linearGradient id="orange"><stop stop-color="#ff9138"/><stop offset="1" stop-color="#ff5400"/></linearGradient></defs>
<rect width="720" height="44" fill="#221519" rx="20"/>
<rect x="18" y="15" width="610" height="14" rx="7" fill="#594248"/>
<rect x="18" y="15" width="{610*done/total:.2f}" height="14" rx="7" fill="url(#orange)"/>
<text x="672" y="29" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="21" font-weight="bold">{percent}%</text>
</svg>
""")
print(result)
