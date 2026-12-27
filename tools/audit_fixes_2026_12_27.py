"""Audit fixes, 27 December 2026: tracker data and the 1.5C section, dead newsletter
links, and small contradictions between pages. Each edit must match exactly as counted."""
import os, re, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def edit(name, pairs):
    p = os.path.join(R, name); s = open(p, encoding="utf-8").read()
    for a, b, *n in pairs:
        n = n[0] if n else 1
        assert s.count(a) == n, (name, s.count(a), a[:90])
        s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

edit("connections.html", [
 # --- the 1.5C section
 ('In late 2026 the daily global temperature rose above 2&deg;C for about a week and peaked near 2.2&deg;C. That is a sign of where things are heading, not the crossing Paris names. The smoothed figure still sits lower, around 1.3 to 1.4&deg;C, because the twenty years behind it include cooler earlier ones.',
  'In November 2026 the daily global temperature stayed at or above 2&deg;C for twelve days in a row and peaked at 2.3&deg;C, during a strong El Ni&ntilde;o, and the month was the first on record to average above 2&deg;C. That is a sign of where things are heading, not the crossing Paris names. The long-term figure still sits lower, around 1.4&deg;C.'),
 ('A single year over the line would be a weak signal on its own. What makes it more is the size of the overshoot and the direction of travel. 2024 did not graze 1.5&deg;C, it came in near 1.6&deg;C, and 2023 and 2024 together averaged about 1.54&deg;C, with no reversal since. Years like these pull a twenty-year average upward, so the window whose center lands at 1.5&deg;C opens earlier than the first calendar year over the line would suggest, plausibly around 2022. By that reading the crossing has most likely already happened. We cannot close the books on it until about 2032, but for the confirmed date to move later rather than earlier, the trend would have to turn down.',
  'Scientists do not have to wait for the average to close. They can separate the warming caused by people from the swings of El Ni&ntilde;o and other natural variation. That figure reached 1.37&deg;C in 2025 and is rising by about 0.27&deg;C a decade, which carries it past 1.5&deg;C around 2030. Single years run ahead of it: 2024 came in near 1.6&deg;C, 2025 eased back to 1.47&deg;C, and 2026 is set to finish above 1.5&deg;C again. So the long-term line has not been crossed yet, but it is close, and the direction has not changed.'),
 ('Recent years past the line and still climbing (2024 near 1.6&deg;C, and 2023 to 2024 averaging 1.54&deg;C, already above 1.5) &rarr; the twenty-year window centered on 1.5&deg;C opens around 2022, earlier than a bare first year over the line implies &rarr; the long-term crossing has most likely already occurred, confirmable only around 2032. If warming holds or worsens, that date moves earlier, not later.',
  'Human-caused warming of 1.37&deg;C in 2025, plus about 0.27&deg;C a decade &rarr; about 0.13&deg;C left, or roughly five years &rarr; the long-term crossing comes around 2030 at the present rate. Faster cuts in emissions move that date later. Faster warming brings it closer.'),
 ('Figures follow the <a href="https://www.ipcc.ch/report/ar6/wg1/" target="_blank" rel="noopener">IPCC Sixth Assessment Report</a> and its carbon-budget updates, as set out in Chapter 11 of <em>Rediscovering Oneness</em>.',
  'The carbon budget follows the <a href="https://www.ipcc.ch/report/ar6/wg1/" target="_blank" rel="noopener">IPCC Sixth Assessment Report</a> and its updates. Temperatures are from Copernicus: <a href="https://climate.copernicus.eu/global-warming-reached-137degc-2025" target="_blank" rel="noopener">human-caused warming in 2025</a>, <a href="https://climate.copernicus.eu/copernicus-2025-was-third-hottest-year-record" target="_blank" rel="noopener">the year 2025</a> and <a href="https://climate.copernicus.eu/copernicus-november-2026-first-month-record-exceed-2degc-above-pre-industrial-levels" target="_blank" rel="noopener">November 2026</a>. Section revised in December 2026.'),
 # --- climate card
 ('pill:"Boundary crossed",bad:true,crossed:true,dir:"up",unit:"°C"', 'pill:"At the line",bad:true,dir:"up",unit:"°C"'),
 ('[2020,1.2],[2024,1.6]],limit:1.5', '[2020,1.2],[2024,1.6],[2025,1.47]],limit:1.5'),
 ('current:{val:"+1.6",unit:"°C"}', 'current:{val:"+1.47",unit:"°C in 2025"}'),
 ('Global average temperature above pre-industrial; 2024 was the first full year past 1.5°C.', 'Global average temperature above pre-industrial. 2024, at 1.60°C, was the first full year past 1.5°C; 2026 is set to be the second.'),
 ('asof:"Copernicus / ECMWF, Jan 2025",src:"https://climate.copernicus.eu/copernicus-2024-first-year-exceed-15degc-above-pre-industrial-level"', 'asof:"Copernicus / ECMWF, Jan 2026",src:"https://climate.copernicus.eu/copernicus-2025-was-third-hottest-year-record"'),
 ('base:"The 1.5°C line is a threshold, not a range. 2024 was the first full calendar year to cross it, and the rise has not reversed since.",', 'base:"The Paris line is set on the long-term average, not one year. Human-caused warming stood at 1.37°C in 2025.",\n  log:[["Dec 2026","2025 added: 1.47°C, down from 1.60°C in 2024. November 2026 was the first month to average above 2°C."]],'),
 # --- ocean: the boundary is set on aragonite, so no pH limit is drawn
 ('limit:8.04,proj:[2050,7.95],\n  limitLabel:"boundary limit",', 'proj:[2050,7.95],\n  '),
 ('In 2025 ocean acidification became the seventh planetary boundary to be breached.', 'In 2025 ocean acidification became the seventh planetary boundary to be breached. That boundary is set on aragonite, the mineral shells are built from, so no pH limit is drawn here.'),
 # --- reefs
 ('[[1998,20],[2010,35],[2016,56],[2025,84]]', '[[1998,21],[2010,37],[2017,68],[2025,84]]'),
 ('asof:"NOAA Coral Reef Watch, 2025",src:"https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php"', 'asof:"NOAA / GCRMN, Jun 2026",src:"https://gcrmn.net/2026/06/08/4gbe-ended/"'),
 ('log:[["Nov 2026","Fourth global bleaching event ongoing, 84% of reefs affected. Baseline set; this tracker will note any recovery at each update."]]', 'log:[["Dec 2026","Corrected: the fourth global bleaching event is no longer ongoing. NOAA found it probably ended in mid-2025, after reaching 84% of reefs. Earlier events corrected to 21, 37 and 68%."]]'),
 # --- butterflies
 ('[[2000,100],[2010,90],[2020,83],[2024,78]]', '[[2000,100],[2020,78]]'),
 ('U.S. butterfly abundance since 2000; insect and pollinator numbers are falling worldwide.', 'Butterfly abundance in the contiguous United States, 2000 to 2020, one of the best-measured groups of pollinators.'),
 # --- wetlands
 ('We have drained most of them.', 'We are still draining them.'),
 ('unit:"% remaining"', 'unit:"% of 1970"'),
 ('[[1700,100],[1900,71],[1970,50],[2015,35]],limit:100,proj:[2040,28],\n  limitLabel:"pre-industrial extent",current:{val:"~35%",unit:"wetlands left"}', '[[1970,100],[2025,78]],limit:100,proj:[2050,62],\n  limitLabel:"1970 extent",current:{val:"−22%",unit:"since 1970"}'),
 ("Share of the world's wetlands remaining; they are vanishing three times faster than forests.", "Loss in the area of the world's wetlands since 1970, still running at about 0.5% a year. A fifth of what is left could go by 2050."),
 ('asof:"Ramsar / Global Wetland Outlook",src:"https://www.global-wetland-outlook.ramsar.org/"', 'asof:"Ramsar, Global Wetland Outlook 2025",src:"https://global-wetland-outlook.ramsar.org/"'),
 ('base:"Freshwater use crossed its planetary boundary in the 2023 assessment.",', 'base:"The freshwater planetary boundary was assessed as crossed in 2023.",\n  log:[["Dec 2026","Replaced the older figure of 35% of wetlands left with the 2025 Outlook, which measures from 1970."]],'),
 # --- forests
 ('{art:"plants",cat:"Plants & forests",pill:"Worsening"', '{art:"plants",cat:"Plants & forests",pill:"Still high"'),
 ('[2023,3.7],[2024,6.7]],limit:0', '[2023,3.7],[2024,6.7],[2025,4.3]],limit:0'),
 ('current:{val:"6.7",unit:"Mha in 2024"}', 'current:{val:"4.3",unit:"Mha in 2025"}'),
 ('Tropical primary forest lost in 2024, an all-time high, nearly double the year before.', 'Tropical primary forest lost in 2025, down 36% from the 2024 record but still 46% above a decade ago.'),
 ('asof:"Global Forest Watch / WRI, 2025",src:"https://research.wri.org/gfr/latest-analysis-deforestation-trends"', 'asof:"Global Forest Watch / WRI, Apr 2026",src:"https://www.wri.org/news/release-tropical-rainforest-loss-drops-36-2025-fires-threaten-global-progress"'),
 ('base:"Fire was the leading driver for the first time, a loop between a warming climate and the forests that cool it.",', 'base:"In 2024 fire was the leading driver for the first time, a loop between a warming climate and the forests that cool it. Brazil led the 2025 fall.",\n  log:[["Dec 2026","2025 added: 4.3 million hectares, after a record 6.7 million in 2024."]],'),
 # --- fisheries
 ('[2015,66],[2021,62]],limit:100', '[2015,66],[2021,64.5],[2023,62.4]],limit:100'),
 ('current:{val:"37.7%",unit:"overfished"}', 'current:{val:"37.6%",unit:"overfished"}'),
 ('asof:"FAO, State of World Fisheries 2024",src:"https://openknowledge.fao.org/items/sofia-2024"', 'asof:"FAO, State of World Fisheries 2026, via MSC",src:"https://www.msc.org/en-us/media-center/news-media/news/msc-responds-to-fao-state-of-world-fisheries-and-aquaculture-2026"'),
 ('base:"Aquaculture now supplies more seafood than wild capture for the first time.",', 'base:"FAO now assesses far more stocks than before, so the last two points are not strictly comparable with the older ones.",\n  log:[["Dec 2026","Updated to the 2026 report, with data to 2023."]],'),
 # --- renderer: a tracker may have no limit
 ('.concat([d.limit])', '.concat(d.limit==null?[]:[d.limit])'),
 ("  const ly=sy(d.limit);\n", "  if(d.limit!=null){\n  const ly=sy(d.limit);\n"),
 ("${d.limitLabel||'limit'}</text>`);\n", "${d.limitLabel||'limit'}</text>`);\n  }\n"),
])
edit("index.html", [("See all ten claims", "See all the claims")])
edit("what-holds.html", [('<a href="./#letters">Write to me</a> to hear when new entries are added.', 'If there is a claim you would like checked, <a href="./#letters">write to me</a>.')])
edit("about.html", [("is sold as a PDF through Payhip", "is sold as a PDF and an EPUB through Payhip"),
                    ("It is an ordinary PDF and opens in any reader;", "The PDF opens in any reader;")])
edit("rediscovering-oneness.html", [
 ("Buy once, read it now for the holidays.", "Buy once, and start reading today.", 2),
 ("keeps that argument honest with live numbers: one tracker", "keeps that argument honest with dated numbers: one tracker"),
 ("one person, in whom the change first appeared, six to ten thousand years ago. Hans Eiberg", "one person, in whom the change first appeared. The first estimate was six to ten thousand years ago. Ancient DNA has since pushed it further back: an infant buried in southern Italy about seventeen thousand years ago most likely already had blue eyes. Hans Eiberg"),
 ("Human Genetics, 2008</a>). On race", 'Human Genetics, 2008</a>). On the ice age infant, see <a href="https://www.smithsonianmag.com/smart-news/an-ice-age-infants-17000-year-old-dna-has-revealed-he-had-dark-skin-and-blue-eyes-180985305/" target="_blank" rel="noopener" style="color:#0e5e6f">Smithsonian, on Higgins et al., Nature Communications, 2024</a>. On race'),
 ("Proved that every symmetry of the laws", "Proved that every continuous symmetry of the laws"),
])
# newsletter links: there is no newsletter, so they lead to the letter form
lab = [("รับข่าวเมื่อเล่มสองออก · Tell me when Book Two is out", "เขียนมาถามเรื่องเล่มสอง · Ask me about Book Two"),
       ("รับข่าวเมื่อหนังสือออก · Get news", "เขียนถึงผู้เขียน · Write to me"),
       ("รับข่าว · Newsletter", "เขียนถึงผู้เขียน · Write to me")]
n = 0
for p in glob.glob(os.path.join(R, "lemon", "*.html")) + [os.path.join(R, "tools", "build_lemon_2026_10_22.py")]:
    s = open(p, encoding="utf-8").read(); n += s.count("#newsletter"); s = s.replace("#newsletter", "#letters")
    for a, b in lab: s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)
print("newsletter links moved:", n)
s = open(os.path.join(R, "sitemap.xml")).read()
for u in ("/", "/connections.html", "/what-holds.html", "/about.html", "/rediscovering-oneness.html"):
    s = re.sub(r"(<loc>https://michaelkbaines\.com%s</loc><lastmod>)[\d-]+" % re.escape(u), r"\g<1>2026-12-27", s)
open(os.path.join(R, "sitemap.xml"), "w").write(s)
