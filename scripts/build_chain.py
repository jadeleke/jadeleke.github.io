"""Rebuild the homepage career chain. Run after editing BLOCKS: python scripts/build_chain.py

Every block stores SHA-256(previous hash | dates | title | place). js/figures.js
recomputes the same values in the visitor's browser.
"""
import argparse
from hashlib import sha256
from html import escape
from pathlib import Path
import re

PAGE = Path(__file__).resolve().parent.parent / "index.html"
BLOCKS = [
    ("2016–2020", "BSc Computer Engineering", "Ghana Communication Technology University", "education.html"),
    ("2020–2021", "Maintenance Engineer", "Huawei Technologies (GH)", "experience.html"),
    ("2021–2025", "Application Support Engineer", "Nalo Solutions", "experience.html"),
    ("2025", "MSc Computer Science", "University of Ghana", "education.html"),
    ("2025–present", "DevSecOps & MLOps Engineer", "Adaptive Computer Solutions", "experience.html"),
    ("In progress", "PhD in Computer Science", "Doctoral study", "education.html"),
]


def build(check=False):
    previous, items = "0" * 64, []
    for index, (when, what, where, href) in enumerate(BLOCKS):
        previous = sha256("|".join([previous, when, what, where]).encode()).hexdigest()
        items.append(f'''          <li style="--n:{index}"><a href="{href}" data-hash="{previous}"><span class="chain-when" data-field>{escape(when)}</span><span><strong data-field>{escape(what)}</strong><span class="chain-where" data-field>{escape(where)}</span></span><code aria-hidden="true">{previous[:12]}</code></a></li>''')
    original = PAGE.read_text(encoding="utf-8")
    updated, count = re.subn(r'(<ol class="chain"[^>]*>\n).*?(\n        </ol>)', lambda m: m[1] + "\n".join(items) + m[2], original, flags=re.S)
    if count != 1:
        raise ValueError("Could not locate the career chain")
    if check and updated != original:
        raise SystemExit("Career chain is out of date; run python scripts/build_chain.py")
    if not check:
        PAGE.write_text(updated, encoding="utf-8")
    print(f"PASS: career chain {'verified' if check else 'updated'}.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    build(parser.parse_args().check)
