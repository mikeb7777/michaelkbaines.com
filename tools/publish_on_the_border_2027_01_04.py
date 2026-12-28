"""Repost of On the Border (first published on eequalsicsquared.com). Approved 28 Dec 2026, for 4 January 2027.
Run on main on the day, after the institute's page is live."""
import os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
assert not os.path.exists(os.path.join(R, 'on-the-border.html')), 'already published'
SRC = 'https://eequalsicsquared.com/blog-on-the-border.html'
D = 'A man, two nightshirts and a border running through a shop. What borders look like up close, from the edge of the sky to milk in coffee, a cell, and a mother and her child.'
body = rd('tools/on_the_border.html').replace('<h3', '<h2').replace('</h3>', '</h2>')
s = rd('rediscovering-oneness.html')
head, rest = s.split('<main>', 1); foot = rest[rest.index('</main>'):]
head = re.sub(r'<title>.*?</title>', '<title>On the Border. Michael K. Baines</title>', head, flags=re.S)
head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + D, head)
head = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m[1] + SRC, head)
head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m[1] + 'On the Border', head)
head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m[1] + D, head)
head = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m[1] + 'https://michaelkbaines.com/on-the-border.html', head)
head = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', '', head, flags=re.S)
head = re.sub(r'<style>.*?</style>', '''<style>
.essay{max-width:44em;margin:0 auto}
.essay h1{margin:0 0 10px}.essay .sub{font-style:italic;font-size:20px;line-height:1.55;margin:0 0 6px}
.essay .by{font-size:14.5px;color:#5e6b6a;margin:0 0 30px}
.essay p,.essay li{font-family:var(--en);font-size:18px;line-height:1.75}
.essay p{margin:0 0 18px}.essay h2{margin:44px 0 14px}
.essay ul,.essay ol{margin:0 0 20px 1.4em;padding:0}.essay li{margin-bottom:10px}
.essay ol li{font-size:15px;line-height:1.55;scroll-margin-top:90px}.essay a{color:#0e5e6f;overflow-wrap:anywhere}
.essay sup{font-size:.68em;line-height:0}.essay .back{margin-top:36px;font-weight:600}
</style>''', head, flags=re.S)
head = re.sub(r'(<nav class="nav" aria-label="Menu">).*?</nav>', r'\1<a href="./">Home</a><a href="rediscovering-oneness.html">The book</a><a href="connections.html">Connections</a><a href="what-holds.html">Claims, seen clearly</a><a href="about.html">About</a></nav>', head, flags=re.S)
foot = foot.replace('href="#letters"', 'href="rediscovering-oneness.html#letters"')
foot = re.sub(r'<script src="(?:https://payhip|signup)[^>]*></script>\s*', '', foot)
foot = re.sub(r'<script>\s*/\* Stat boxes.*?</script>\s*', '', foot, flags=re.S)
wr('on-the-border.html', head + f'''<main>
<section class="paper"><div class="wrap"><article class="essay">
<h1>On the Border</h1>
<p class="sub">We draw lines to say where things end. Go and stand on one, and something is always crossing.</p>
<p class="by">Michael K. Baines, January 4, 2027. First published by the <a href="{SRC}">Ic&sup2; Research Institute</a>.</p>
{body}<p class="back"><a href="rediscovering-oneness.html">Back to Rediscovering Oneness</a></p>
</article></div></section>
''' + foot)
k = '<section class="band" id="connections">'; assert s.count(k) == 1
s = s.replace(k, '''<section class="paper" id="borders"><div class="wrap">
<h2>On the Border</h2>
<p class="lead">You are distinct, but not separate. So what is the line between you and everything else made of? This essay goes further than the book has room to: from a shop with a country's edge running through it, to milk in coffee, to the skin of a single cell.</p>
<div class="actions"><a class="btn dark" href="on-the-border.html">Read the essay</a></div>
</div></section>

''' + k)
wr('rediscovering-oneness.html', s)
m = rd('sitemap.xml'); k = '  <url><loc>https://michaelkbaines.com/connections.html'; assert m.count(k) == 1
m = re.sub(r'(rediscovering-oneness\.html</loc><lastmod>)[^<]*', r'\g<1>2027-01-04', m)
wr('sitemap.xml', m)
print('ok')
