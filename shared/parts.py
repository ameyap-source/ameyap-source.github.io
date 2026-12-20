"""Writes the shared header, footer and 'where next' strip into every page.
Run from the repository root after changing anything here: python3 shared/parts.py"""
import re, pathlib
MARK = '<svg viewBox="0 0 34 34" aria-hidden="true"><g fill="none" stroke-width="5"><path d="M17 5A12 12 0 0 1 28.6 14" stroke="var(--coral)"/><path d="M28.9 17.5A12 12 0 0 1 20 28.6" stroke="var(--blue)"/><path d="M13.4 28.4A12 12 0 0 1 5.1 18" stroke="var(--teal)"/><path d="M5.3 14.4A12 12 0 0 1 13.7 5.5" stroke="var(--plum)"/></g><circle cx="17" cy="29" r="4" fill="var(--sun)"/></svg>'
NAV = [("/", "Home", ""), ("/#thesis", "Thesis", ""), ("/#loops", "Work", ""), ("/#record", "Record", ""), ("/#building", "Building", ""), ("/#notes", "Field notes", ""), ("/#tedxpune", "TEDxPune", ""), ("/#contact", "Contact", ""),
       ("/diagnostic/", "Founder diagnostic", "sh-test sh-d"), ("/WhizQuizFramer/", "WhizQuiz", "sh-test sh-w")]
def header(path):
    links = "".join(f'<a href="{h}"{f" class={chr(34)}{c}{chr(34)}" if c else ""}{" aria-current=" + chr(34) + "page" + chr(34) if h == path else ""}>{t}</a>' for h, t, c in NAV)
    pill = "" if path == "/" else '<a class="sh-pill" href="/">Home</a>'
    return f'''<a class="sh-skip" href="#main">Skip to content</a>
<header class="sh"><div class="sh-in"><a class="sh-mark" href="/" aria-label="Ameya Paratkar, home page">{MARK}<span>Ameya Paratkar</span></a>{pill}<button class="sh-menu" type="button" aria-expanded="false" aria-controls="sh-nav">Menu</button><nav id="sh-nav" aria-label="Main">{links}</nav></div><span class="sh-bar" aria-hidden="true"></span></header>'''
NEXT = {"home": ("/", "Go to the home page", "The work, the record and how to reach me.", "teal"),
        "diag": ("/diagnostic/", "Founder diagnostic", "Find your startup’s leak in six taps.", "coral"),
        "quiz": ("/WhizQuizFramer/", "WhizQuiz", "Find where your programme drops the ball.", "blue"),
        "contact": ("/#contact", "Talk to me", "Bring me the loop that won’t close.", "plum")}
def strip(keys):
    return '<section class="sn" aria-labelledby="sn-h"><div class="sn-in"><h2 id="sn-h">Where next?</h2><div class="sn-row">' + "".join(f'<a href="{NEXT[k][0]}" style="--c:var(--{NEXT[k][3]})"><b>{NEXT[k][1]}</b>{NEXT[k][2]}</a>' for k in keys) + "</div></div></section>"
def lst(items): return "<ul>" + "".join(f'<li><a href="{h}">{t}</a></li>' for h, t in items) + "</ul>"
FOOT = '<footer class="sf"><div class="sf-in"><div><p class="sf-name">Ameya Paratkar</p><p>Closing the loop between the signal a business has and the decisions it makes. Pune, India.</p></div>' \
 '<div><h2>Pages</h2>' + lst([("/", "Home"), ("/diagnostic/", "Founder diagnostic"), ("/WhizQuizFramer/", "WhizQuiz")]) + '</div>' \
 '<div><h2>On the home page</h2>' + lst([("/#loops", "Three loops I closed"), ("/#record", "15+ years, one trace"), ("/#building", "What I build"), ("/#notes", "Field notes"), ("/#tedxpune", "TEDxPune")]) + '</div>' \
 '<div><h2>Reach me</h2>' + lst([("mailto:ameya@iaba.org.in", "ameya@iaba.org.in"), ("https://www.linkedin.com/in/ameyaparatkar", "LinkedIn"), ("https://www.whizible.com/", "Whizible"), ("https://www.upstride.solutions", "upstride"), ("https://www.tedxpune.com", "TEDxPune")]) + '</div></div>' \
 '<div class="sf-end"><a href="#main">Back to top</a><span>Designed and built with Claude.</span></div></footer>\n<script src="/shared/site.js"></script>'
PAGES = {"index.html": ("/", None), "diagnostic/index.html": ("/diagnostic/", ["home", "quiz", "contact"]), "whizquiz/index.html": ("/whizquiz/", ["quiz", "home", "diag"]),
         "WhizQuizFramer/source/page.html": ("/WhizQuizFramer/", ["home", "diag", "contact"]), "404.html": ("", None)}
def put(s, tag, html): return re.sub(rf"<!--{tag}-->.*?<!--/{tag}-->", lambda m: f"<!--{tag}-->\n{html}\n<!--/{tag}-->", s, count=1, flags=re.S)
if __name__ == "__main__":
    for f, (path, nxt) in PAGES.items():
        p = pathlib.Path(f); s = p.read_text()
        assert "<!--HEAD-->" in s and "<!--FOOT-->" in s, f
        p.write_text(put(put(s, "HEAD", header(path)), "FOOT", (strip(nxt) + "\n" if nxt else "") + FOOT)); print("ok", f)
