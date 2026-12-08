#!/usr/bin/env python3
"""Generates the static HTML pages. Run: python3 tools/build_pages.py  (page content lives in /content/*.json, edited in /admin)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "https://siren-harbour-cafe.vercel.app"
NAME = "Siren Harbour Cafe"

def head(title, desc, path, extra="", ld="", noindex=False, absolute=False):
    p = "/" if absolute else ""
    return f'''<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{'<meta name="robots" content="noindex">' if noindex else ''}
<link rel="canonical" href="{URL}/{path}">
<meta name="theme-color" content="#14395f">
<meta property="og:type" content="website"><meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{URL}/{path}"><meta property="og:image" content="{URL}/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Siren Harbour Cafe: New York bagels and coffee by Eel Pond, Woods Hole">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{URL}/img/og.jpg">
<link rel="icon" type="image/png" sizes="32x32" href="{p}img/favicon-32.png"><link rel="icon" type="image/png" sizes="192x192" href="{p}img/favicon-192.png"><link rel="apple-touch-icon" href="{p}img/apple-touch-icon.png"><link rel="manifest" href="{p}manifest.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Libre+Baskerville:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{p}styles.css">
{extra}{ld}
</head><body{' class="ask-page"' if path=='ask.html' else ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap">
  <a class="brand" href="{p}index.html"><img src="{p}img/logo.webp" width="44" height="44" alt="Siren Harbour Cafe logo: a siren rising from harbour waves with a bagel halo, a sailboat and a lighthouse"><span>{NAME}</span></a>
  <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav class="nav" id="nav" aria-label="Main">
    <a href="{p}index.html#menu">Menu</a><a href="{p}index.html#build">Build a Bagel</a><a href="{p}index.html#pizza">Pizza</a><a href="{p}catering.html">Catering &amp; Events</a><a href="{p}community.html">Community</a><a href="{p}index.html#location">Find Us</a><a href="{p}ask.html">Ask Us</a><a class="cta" data-order-cta href="{p}index.html#order">Order</a>
  </nav>
</div></header>
<main id="main">
'''

def foot(absolute=False):
    p = "/" if absolute else ""
    return f'''</main>
<footer><div class="wrap"><div class="fgrid">
 <div><h4>{NAME}</h4><p data-addr>Water St, Woods Hole (Falmouth), MA 02543</p><p>New York-style bagels, coffee and light bites on the Woods Hole harbour, with views of Eel Pond. Pizza delivery coming soon.</p><p><a data-tel href="#" hidden></a> <a data-email href="#" hidden></a></p></div>
 <div><h4>Explore</h4><p><a href="{p}index.html#menu">Menu</a><br><a href="{p}index.html#build">Build your own bagel</a><br><a href="{p}index.html#pizza">Pizza notify list</a><br><a href="{p}catering.html">Catering &amp; events</a><br><a href="{p}community.html">Community &amp; support</a><br><a href="{p}ask.html">Ask Us helper</a><br><a href="{p}privacy.html">Privacy</a> &middot; <a href="{p}terms.html">Terms</a></p></div>
 <div><h4>Follow us</h4><p class="fsmall" style="margin:0 0 6px">Social links coming soon.</p><ul class="social"><li><a data-fb hidden target="_blank" rel="noopener" href="#">Facebook</a></li><li><a data-ig hidden target="_blank" rel="noopener" href="#">Instagram</a></li><li><a data-tt hidden target="_blank" rel="noopener" href="#">TikTok</a></li><li><a data-x hidden target="_blank" rel="noopener" href="#">X</a></li></ul></div>
 <div class="sites"><h4>Our Sites</h4><p><a href="https://capeislandcafe.com" target="_blank" rel="noopener">Cape Island Caf&eacute;</a><br><a href="https://bourne-breakfast-club.vercel.app" target="_blank" rel="noopener">Bourne Breakfast Club</a><br><a href="https://woods-hole-valet.vercel.app" target="_blank" rel="noopener">Woods Hole Valet &amp; Transport</a><br><a href="https://platinum00001.github.io/sites-hub/" target="_blank" rel="noopener">All our sites</a></p></div>
</div><p class="fsmall">&copy; <span id="yr">2026</span> {NAME}. Food and scene images are illustrations and may not show your actual plate or our actual building. Site by Web App Builder.</p></div></footer>
<script src="{p}app.js" defer></script>
<script src="{p}ask.js" defer></script>
</body></html>
'''

LD = json.dumps({
 "@context": "https://schema.org", "@type": "CafeOrCoffeeShop", "@id": URL + "/#cafe", "name": NAME, "url": URL + "/",
 "image": [URL + "/img/og.jpg", URL + "/img/hero.jpg"], "logo": URL + "/img/logo.png",
 "description": "Waterfront cafe on the Woods Hole harbour in Falmouth, Massachusetts, serving New York-style bagels, coffee and espresso drinks and light bites, with outdoor seating overlooking Eel Pond. Pizza delivery coming soon.",
 "servesCuisine": ["Bagels", "Coffee", "Cafe", "Light bites", "Pizza (coming soon)"],
 "address": {"@type": "PostalAddress", "streetAddress": "Water St", "addressLocality": "Woods Hole", "addressRegion": "MA", "postalCode": "02543", "addressCountry": "US"},
 "areaServed": [{"@type": "Place", "name": "Woods Hole, Falmouth, MA"}, {"@type": "City", "name": "Falmouth"}],
 "hasMenu": URL + "/#menu", "acceptsReservations": False,
 "amenityFeature": [{"@type": "LocationFeatureSpecification", "name": "Outdoor seating", "value": True}, {"@type": "LocationFeatureSpecification", "name": "Waterfront views of Eel Pond", "value": True}]
}, indent=1)
LD_TAG = f'<script type="application/ld+json">\n{LD}\n</script>'

def contact_form(idp="c"):
    return f'''<form class="form" data-api="contact" data-ok="Thank you! Your message was sent. We'll get back to you soon." novalidate>
  <div class="row2"><label>Your name<input name="name" required maxlength="120" autocomplete="name"></label><label>Email<input name="email" type="email" required maxlength="200" autocomplete="email"></label></div>
  <label>Phone (optional)<input name="phone" type="tel" maxlength="30" autocomplete="tel"></label>
  <label>Message<textarea name="message" required maxlength="4000" placeholder="Ask us anything, or just say hello."></textarea></label>
  <input type="hidden" name="page" value="">
  <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
  <button class="btn btn-navy" type="submit">Send message</button><div class="form-msg" role="status" aria-live="polite"></div>
</form>'''

def catering_form():
    return '''<form class="form" id="cateringForm" data-api="catering" data-ok="Thank you! We got your inquiry and will reach out about your event." novalidate>
  <div class="row2"><label>Your name<input name="name" required maxlength="120" autocomplete="name"></label><label>Email<input name="email" type="email" required maxlength="200" autocomplete="email"></label></div>
  <div class="row2"><label>Phone (optional)<input name="phone" type="tel" maxlength="30" autocomplete="tel"></label><label>Type of event<input name="event_type" maxlength="80" placeholder="Birthday, shower, team breakfast…"></label></div>
  <div class="row2"><label>Event date<input name="event_date" maxlength="60" placeholder="e.g. Saturday, June 6"></label><label>Guests<input name="guests" type="number" min="1" max="5000" inputmode="numeric"></label></div>
  <label>How would you like it?<select name="service"><option value="not_sure">Not sure yet</option><option value="in_cafe">At the cafe</option><option value="delivery">Delivered to us</option></select></label>
  <label>Tell us more<textarea name="notes" maxlength="4000" placeholder="Bagel and schmear platters, coffee service, dietary needs, timing…"></textarea></label>
  <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
  <button class="btn btn-navy" type="submit">Send inquiry</button><div class="form-msg" role="status" aria-live="polite"></div>
  <p class="fineprint">We will only use your details to reply about your event. See our <a href="privacy.html">privacy page</a>.</p>
</form>'''

def pizza_form():
    return '''<form class="form" id="pizzaForm" data-api="pizza_notify" data-ok="You're on the list! We'll email you when pizza delivery starts." novalidate>
  <div class="row2"><label>Email<input name="email" type="email" required maxlength="200" autocomplete="email"></label><label>First name (optional)<input name="name" maxlength="120" autocomplete="given-name"></label></div>
  <label>ZIP code (optional, helps us plan delivery)<input name="zip" maxlength="10" inputmode="numeric" autocomplete="postal-code"></label>
  <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
  <button class="btn btn-primary" type="submit">Notify me</button><div class="form-msg" role="status" aria-live="polite"></div>
  <p class="fineprint">One email when delivery launches, and the occasional update. No spam. <a href="privacy.html">Privacy</a>.</p>
</form>'''

def write(name, html):
    open(os.path.join(ROOT, name), "w").write(html)

# ---------------- index ----------------
idx = head("Siren Harbour Cafe | New York Bagels &amp; Coffee on Eel Pond, Woods Hole, MA",
  "Siren Harbour Cafe: New York-style bagels, coffee and light bites on the Woods Hole harbour by Eel Pond, near the Steamship Authority. Outdoor seating, private catering and pizza delivery coming soon.",
  "", extra='<link rel="preload" as="image" href="img/hero.webp">', ld=LD_TAG)
idx += f'''<section class="hero" id="home"><div class="wrap">
  <span class="open-pill" id="openPill" hidden><i></i><span id="openText"></span></span>
  <h1>New York bagels by the water.</h1>
  <p class="lead">Fresh New York-style bagels, good coffee and light bites on the Woods Hole harbour, with outdoor seating and views of Eel Pond. A calm, welcoming spot for neighbors, travelers and everyone in between.</p>
  <ul class="hero-badges"><li>New York-style bagels</li><li>Coffee &amp; espresso</li><li>Outdoor seating on Eel Pond</li><li>Pizza delivery coming soon</li></ul>
  <div class="btns"><a class="btn btn-primary" href="#build">Build your bagel</a><a class="btn btn-ghost" href="#menu">See the menu</a><a class="btn btn-ghost" href="#pizza">Pizza notify list</a></div>
</div></section>

<section class="banner" aria-label="Outdoor seating at Siren Harbour Cafe"><div class="wrap"><p>Grab a bagel, take a seat on the deck and watch the boats.</p></div></section>

<section id="featured"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Fresh from the oven &amp; espresso machine</span><h2>Start here</h2><p>Three favorites to try first. The full menu is just below.</p></div>
  <div class="cards" id="featuredMount"></div>
</div></section>

<section class="alt" id="build"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Build your own</span><h2 id="byoHead">Build Your Own Bagel</h2><p id="byoIntro"></p></div>
  <div class="byo-grid" id="byoMount"></div>
  <div class="byo-bar"><div id="byoSummary" aria-live="polite">Pick a bagel to get started.</div><button type="button" class="btn btn-primary" id="byoCopy" disabled>Copy my order</button><a class="btn btn-ghost" data-order-cta href="#order">Order</a></div>
  <p class="note" id="byoNote" style="margin-top:14px"></p>
</div></section>

<section id="menu"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Menu</span><h2>Bagels, coffee &amp; light bites</h2><p id="menuNote"></p></div>
  <nav class="menu-tabs" id="menuTabs" aria-label="Menu sections"></nav>
  <div id="menuMount"><noscript><p>Please enable JavaScript to see the menu. We serve New York-style bagels with schmears, bagel sandwiches, coffee and espresso drinks, cold drinks and light bites. Pizza delivery is coming soon.</p></noscript></div>
  <p class="note">Food images are illustrations. Your plate may look a little different (and just as delicious). Item names and descriptions are a starting list the owner will confirm before opening.</p>
</div></section>

<section class="pizza" id="pizza"><div class="wrap split">
  <div>
    <span class="eyebrow">Coming soon</span><h2>Pizza delivery is on its way</h2>
    <p>Hot New York-style pizza, delivered. We're getting the ovens and the delivery map ready. Leave your email and we'll tell you the day it starts.</p>
    <div style="margin:18px 0 0">{pizza_form()}</div>
    <p style="margin-top:14px"><a class="btn btn-primary" data-pizza-order hidden href="#">Order pizza delivery</a></p>
  </div>
  <figure><img class="photo" src="img/pizza.webp" width="1000" height="750" loading="lazy" alt="Illustration of a cheese pizza in a delivery box"><figcaption style="color:#cfc7ba">Illustration only.</figcaption></figure>
</div></section>

<section id="events"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Special events</span><h2 id="eventsHead">Special Events</h2><p id="eventsIntro"></p></div>
  <div class="cards" id="eventsMount"></div>
  <p style="margin-top:18px"><a class="btn btn-navy" href="catering.html">Plan a private event</a></p>
</div></section>

<section class="alt" id="catering"><div class="wrap split">
  <div>
    <span class="eyebrow">Private catering &amp; events</span><h2>Celebrate with Siren Harbour Cafe</h2>
    <p>Birthdays, showers, team breakfasts, retirement parties and meetings. We can host you at the cafe or bring bagel and schmear platters, coffee service and light bites to you.</p>
    <p>Tell us the date, guest count and what you have in mind. We'll reply with options.</p>
    <div class="btns"><a class="btn btn-navy" href="catering.html">Catering &amp; events inquiry</a></div>
  </div>
  <figure><img class="photo" src="img/bagels.webp" width="1000" height="750" loading="lazy" alt="Illustration of bagels with cream cheese, lox, capers and red onion on a wooden board"><figcaption>Illustration only.</figcaption></figure>
</div></section>

<section id="discounts"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Discounts &amp; perks</span><h2 id="discountsHead">Discounts</h2><p id="discountsIntro"></p></div>
  <div class="perks" id="discountsMount"></div>
</div></section>

<section class="alt" id="order"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Order</span><h2>Take it with you</h2><p>Order ahead for pickup, or stop by the counter.</p></div>
  <div class="order-grid">
    <div class="ocard"><h3>Order pickup <span class="soon" id="sqSoon">Coming soon</span></h3><p id="sqText">Online ordering is on its way. For now, stop by the counter and we'll make it fresh.</p><div class="btns"><a class="btn btn-navy" data-sq aria-disabled="true" href="#order">Order pickup</a></div></div>
    <div class="ocard"><h3>Pizza delivery <span class="soon">Coming soon</span></h3><p>Join the notify list above and we'll email you the day delivery starts.</p><div class="btns"><a class="btn btn-line" href="#pizza">Notify me</a></div></div>
    <div class="ocard"><h3>Catering orders</h3><p>Platters and coffee service for groups. Send us an inquiry with the date and guest count.</p><div class="btns"><a class="btn btn-line" href="catering.html">Catering inquiry</a></div></div>
  </div>
</div></section>

<section id="hours"><div class="wrap split">
  <div>
    <span class="eyebrow">Hours</span><h2>When we're open</h2>
    <p id="hoursNote" class="note">Hours coming soon.</p>
    <p style="margin-top:14px"><a class="btn btn-line" data-tel href="#" hidden></a></p>
  </div>
  <table class="hours" id="hoursTable" aria-label="Opening hours"><tbody></tbody></table>
</div></section>

<section class="alt" id="location"><div class="wrap">
  <div class="sec-head"><span class="eyebrow">Find us</span><h2>On the water in Woods Hole</h2><p>We're in the harbour area on Water Street, by Eel Pond and a short walk from the Steamship Authority ferry. <span class="tbd">(Exact street number coming soon.)</span></p></div>
  <iframe class="map" title="Map of Eel Pond and Water Street, Woods Hole, MA" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Eel+Pond,+Water+St,+Woods+Hole,+MA+02543&amp;output=embed"></iframe>
  <p style="margin-top:16px"><a class="btn btn-navy" id="dirBtn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=Eel+Pond%2C+Water+St%2C+Woods+Hole%2C+MA+02543">Get directions</a></p>
</div></section>

<section id="about"><div class="wrap">
  <div class="split">
    <div>
      <span class="eyebrow">About us</span><h2>A harbour cafe with a big heart</h2>
      <p>Siren Harbour Cafe is a waterfront bagel and coffee shop in Woods Hole. Think New York-style bagels, a proper cup of coffee, light bites and a seat outside with views of Eel Pond and the boats.</p>
      <p>Like our friends at <a href="https://capeislandcafe.com" target="_blank" rel="noopener">Cape Island Caf&eacute;</a> in Falmouth, we want this to be a gentle, welcoming place for the whole community, including people in recovery, workers, families and visitors off the ferry. <a href="community.html">Read about our community spirit.</a></p>
    </div>
    <figure><img class="photo" src="img/seating.webp" width="1000" height="750" loading="lazy" alt="Illustration of a deck table with coffee and a bagel sandwich beside Eel Pond"><figcaption>Illustration only. Not a photo of our actual building.</figcaption></figure>
  </div>
</div></section>

<section class="alt" id="contact"><div class="wrap split" style="align-items:start">
  <div>
    <span class="eyebrow">Contact</span><h2>Say hello</h2>
    <p>Questions, ideas or just want to know when we open? Send us a note.</p>
    <ul class="contact-list">
      <li data-phone-row hidden><b>Phone</b><a data-tel href="#" hidden></a></li>
      <li><b>Address</b><span data-addr>Water St, Woods Hole (Falmouth), MA 02543</span></li>
      <li><b>Ask Us</b><a href="ask.html">Chat or talk to our helper</a></li>
    </ul>
  </div>
  <div>{contact_form()}</div>
</div></section>
'''
idx += foot()
write("index.html", idx)

# ---------------- catering ----------------
cat = head("Private Catering &amp; Events | Siren Harbour Cafe, Woods Hole, MA",
  "Private catering and events at Siren Harbour Cafe in Woods Hole: bagel and schmear platters, coffee service and light bites, at the cafe or delivered.",
  "catering.html", ld=LD_TAG)
cat += f'''<section class="pagehead"><div class="wrap"><span class="eyebrow" style="color:#ffc9b6">Private catering &amp; events</span><h1>Celebrate by the water</h1><p>Bagel and schmear platters, coffee service and light bites for your event, at the cafe or delivered to you in the Woods Hole and Falmouth area.</p></div></section>
<section><div class="wrap split" style="align-items:start">
  <div class="prose">
    <h2 style="margin-top:0">What we can do</h2>
    <ul>
      <li><b>Bagel &amp; schmear platters</b> with a mix of bagels and spreads, plus lox, veggies and toppings.</li>
      <li><b>Coffee service</b> for meetings, mornings and parties.</li>
      <li><b>Light bites</b> such as yogurt parfaits, fruit, pastries and cookies.</li>
      <li><b>Events at the cafe</b> on the deck or inside, for birthdays, showers, team breakfasts, retirement parties and community gatherings.</li>
      <li><b>Pizza</b> for events once delivery launches.</li>
    </ul>
    <p>Packages and prices are not posted yet. Send your details and we'll reply with options. <span class="tbd">(Catering menu and pricing to be confirmed by the owner.)</span></p>
    <p>Looking for lunch catering or meal prep in Falmouth? Our friends at <a href="https://capeislandcafe.com/catering.html" target="_blank" rel="noopener">Cape Island Caf&eacute;</a> do that too.</p>
  </div>
  <div id="inquiry"><h2 style="margin-top:0">Catering &amp; events inquiry</h2>{catering_form()}</div>
</div></section>
'''
cat += foot()
write("catering.html", cat)

# ---------------- community ----------------
com = head("Community &amp; Support | Siren Harbour Cafe, Woods Hole, MA",
  "A calm, welcoming harbour cafe for everyone, including people in recovery. Support resources and our community spirit, shared with Cape Island Cafe.",
  "community.html")
com += f'''<section class="pagehead"><div class="wrap"><span class="eyebrow" style="color:#ffc9b6">Community</span><h1>Everyone is welcome here</h1><p>We want Siren Harbour Cafe to feel like a deep breath: calm water, warm coffee and a seat for you.</p></div></section>
<section><div class="wrap split" style="align-items:start">
  <div class="prose">
    <h2 style="margin-top:0">A gentle, welcoming place</h2>
    <p>Siren Harbour Cafe is for neighbors, workers, families, travelers off the ferry and anyone who needs a quiet, friendly spot. We keep our menu to coffee, tea and cold drinks and food, and we want everyone, including people in recovery and people supporting someone they love, to feel comfortable at our tables.</p>
    <p>We share this community spirit with <a href="https://capeislandcafe.com/recovery-cafe.html" target="_blank" rel="noopener">Cape Island Caf&eacute;</a> in Falmouth, a recovery-friendly caf&eacute;.</p>
    <div class="crisis"><b>If you or someone you love needs support right now:</b><br>Call or text <a href="tel:988"><b>988</b></a> (Suicide &amp; Crisis Lifeline), or call the SAMHSA National Helpline at <a href="tel:18006624357"><b>1-800-662-4357</b></a> (free, confidential, 24/7). In an emergency call <a href="tel:911">911</a>.</div>
    <h2>Ways we want to give back</h2>
    <ul>
      <li>Neighbor, first-responder, military and student discounts (details coming soon).</li>
      <li>Community coffee hours and gatherings by the water (dates to be announced).</li>
      <li>A space for local groups and fundraisers. <a href="catering.html">Tell us your idea.</a></li>
    </ul>
    <p class="fineprint">This page lists general community resources only. It is not medical advice.</p>
  </div>
  <figure><img class="photo" src="img/coffee.webp" width="1000" height="750" loading="lazy" alt="Illustration of a latte and an iced coffee on a table beside the harbour"><figcaption>Illustration only.</figcaption></figure>
</div></section>
'''
com += foot()
write("community.html", com)

# ---------------- ask ----------------
ask = head("Ask Us | Siren Harbour Cafe", "Ask Siren Harbour Cafe's helper about our New York bagels, coffee, pizza delivery, catering and more. Type or speak your question.", "ask.html")
ask += '''<section class="pagehead"><div class="wrap"><h1>Ask Us</h1><p>Questions about our bagels, coffee, pizza delivery, catering or where to find us? Type, or tap the microphone and speak.</p></div></section>
<section><div class="wrap" style="max-width:760px"><div id="askMount"><noscript><p>The Ask Us helper needs JavaScript. Please use the <a href="index.html#contact">contact form</a>.</p></noscript></div></div></section>
'''
ask += foot()
write("ask.html", ask)

# ---------------- privacy ----------------
pri = head("Privacy | Siren Harbour Cafe", "How Siren Harbour Cafe handles the information you send us through our contact, catering and pizza notify forms.", "privacy.html")
pri += f'''<section class="pagehead"><div class="wrap"><h1>Privacy</h1><p>Last updated December 8, 2026.</p></div></section>
<section><div class="wrap prose">
<h2 style="margin-top:0">What we collect</h2>
<p>This website has three forms: a contact form, a catering and events inquiry form, and a pizza delivery notify list. When you submit one, we store what you type (such as your name, email, phone, event details or ZIP code) so we can reply or let you know when pizza delivery starts. We also store a short, anonymous, one-way hash of your network address (it changes daily) to limit spam. We do not sell your information.</p>
<h2>Where it is stored</h2>
<p>Submissions are saved in a private database hosted by Supabase. The site is hosted by Vercel. Fonts load from Google Fonts and the map comes from Google Maps. These services may receive standard technical information such as your IP address when your browser loads them. The Ask Us helper runs in your browser. If you use voice input, your browser's speech service may process your voice.</p>
<h2>How we use it</h2>
<p>We use your details only to answer you, plan your event or send the pizza launch announcement. You can ask us to stop at any time.</p>
<h2 id="data-deletion">Delete my data</h2>
<p>To see or delete the information you sent us, use the <a href="index.html#contact">contact form</a> and write "Please delete my data" with the email you used. We will remove it and confirm. For the pizza notify list, you can also ask to be removed.</p>
<h2>Children</h2>
<p>This website is not directed to children under 13.</p>
<h2>Changes</h2>
<p>We may update this page. The date at the top shows the latest version.</p>
</div></section>
'''
pri += foot()
write("privacy.html", pri)

# ---------------- terms ----------------
ter = head("Terms | Siren Harbour Cafe", "Terms of use for the Siren Harbour Cafe website.", "terms.html")
ter += f'''<section class="pagehead"><div class="wrap"><h1>Terms of use</h1><p>Last updated December 8, 2026.</p></div></section>
<section><div class="wrap prose">
<h2 style="margin-top:0">Using this site</h2>
<p>This website gives information about Siren Harbour Cafe. Menu items, hours, offers and events may change and are shown as a guide. Anything marked "coming soon", "placeholder" or "to be announced" is not yet available.</p>
<h2>Food and allergies</h2>
<p>Our kitchen handles wheat, dairy, eggs, nuts, sesame and other allergens. We cannot guarantee any item is free from allergens. Please tell us about allergies when you order.</p>
<h2>Forms and inquiries</h2>
<p>Submitting a catering or event inquiry is not a booking. A booking is confirmed only when we confirm it with you. Prices are set at the cafe and may change.</p>
<h2>Images</h2>
<p>Food and building images on this site are illustrations and may differ from what you receive.</p>
<h2>Links</h2>
<p>We link to other websites we do not control, such as Cape Island Caf&eacute; and Google Maps. We are not responsible for their content.</p>
<h2>Contact</h2>
<p>Questions? Use the <a href="index.html#contact">contact form</a>. See also our <a href="privacy.html">privacy page</a>.</p>
</div></section>
'''
ter += foot()
write("terms.html", ter)

# ---------------- 404 ----------------
nf = head("Page not found | Siren Harbour Cafe", "Page not found.", "404.html", noindex=True, absolute=True)
nf += f'''<section><div class="wrap" style="text-align:center;max-width:640px"><h1>This page drifted out to sea.</h1><p>We couldn't find that page. Try the menu or the home page.</p><div class="btns" style="justify-content:center"><a class="btn btn-navy" href="/index.html">Home</a><a class="btn btn-line" href="/index.html#menu">Menu</a><a class="btn btn-line" href="/ask.html">Ask Us</a></div></div></section>
'''
nf += foot(absolute=True)
write("404.html", nf)

# ---------------- seo files ----------------
pages = ["", "catering.html", "community.html", "ask.html", "privacy.html", "terms.html"]
write("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{URL}/{p}</loc></url>\n" for p in pages) + "</urlset>\n")
write("robots.txt", f"User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: {URL}/sitemap.xml\n")
write("manifest.webmanifest", json.dumps({"name": NAME, "short_name": "Siren Harbour", "start_url": "/index.html", "display": "standalone", "background_color": "#fffaf2", "theme_color": "#14395f",
  "icons": [{"src": "/img/favicon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/img/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=2) + "\n")
print("built")
