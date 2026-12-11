# BD Tourism . World: website (www.bdtourism.world)

Ei folder-ta ekta sampurno static website. Kono database ba server lage na. Jekono hosting-e upload korlei cholbe.

## Ki ki ache (67 ti page)

- Home, Tours (filter + sort), 12 ti Tour detail page (day-by-day, hotel tier, price, FAQ, enquiry form)
- Video gallery (YouTube link add korar jonno, niche dekho)
- Home page-e "Founder & Team" row (chobi + details) ar sobar last-e "Licensed and recognised by" logo row
- Admin panel (`/admin/`): login kore team ar licence logo add, edit, delete, order bodol korar jonno
- Destinations (5 region, 15 destination guide)
- 8 ti Travel Style page (Beaches, Wildlife, Hills, Tea, Heritage, First time, Family, River)
- Travel Essentials + 12 ti "Bangladesh in <month>" page
- Journal (6 ti guide), About, Contact, Responsible Travel
- Privacy, Terms, Refund & Cancellation, Sitemap, 404
- Search (header-er icon), mobile menu, WhatsApp button, sitemap.xml, robots.txt

## Live korar age obosshoi ei 6 ta kaj korbe

1. **Phone, WhatsApp, email, address**: sudhu `assets/js/config.js` file-ta edit koro. Puro site automatic update hobe.
2. **Price**: sob price ekhon SAMPLE (taka, per person, twin share). Tomar asol price diye bodle nao. Prottek `tour-*.html` page-e "From ৳..." ache, ar `tours.html` ar `index.html`-e card-e ache.
3. **Chhobi**: ekhon sob chhobi original illustration (SVG), kono photo noy. Tomar nijer photo dite chaile `assets/img/` folder-e photo rakho, ar editor-er "Find & Replace in all files" diye `river-11.svg` jatiya nam-ke tomar photo-r nam diye bodle nao.
4. **Enquiry form**: `config.js`-e `formEndpoint` khali thakle visitor-er email app khule tomar email-e pathabe. Sorasori inbox-e pete chaile Formspree-r moto form service-er URL `formEndpoint`-e boshao.
5. **Legal page**: Privacy, Terms, Refund page-er lekha general. Nijer asol policy diye bodle nao (lawyer-ke dekhale bhalo).
6. **Service-er proti-sruti**: site-e lekha ache "24 ghontar moddhe reply" ar "trip-er somoy on call". Eta tumi je dite parbe seta-i rakho, na hole lekha bodle nao.

Reviews: Home ar About page-e review section lukano ache. Guest-er asol review `assets/js/reviews.js`-e dile tokhon dekhabe. Banano review dio na.

## Video gallery-te YouTube video add korbe kivabe

Home page-e ekta "Video gallery" section ache, ar alada `videos.html` page-o ache (footer-e "Videos" link). Prothom video boro player-e dekhay, baki gulo niche thumbnail hishebe thake. Thumbnail-e click korle oi video player-e chole ar sathe sathe cholte shuru kore. Home page-e prothom 4 ti dekhay, `videos.html`-e shob gulo.

1. `assets/js/videos.js` file-ta kholo.
2. YouTube link gulo ei bhabe boshao (title ar desc dile bhalo, na dile "Video 1, Video 2" dekhabe):

```
window.BDT_VIDEOS = [
  { url: "https://www.youtube.com/watch?v=XXXXXXXXXXX", title: "Sundarbans mangrove cruise", desc: "Short description" },
  { url: "https://youtu.be/YYYYYYYYYYY", title: "Cox's Bazar at sunset" }
];
```

3. Save kore upload koro. Build ba code kichu lagbe na.

Jekono YouTube link cholbe: `youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`, `youtube.com/embed/...`, ba sudhu 11 okkhorer video ID.

Jototuku mone rakhbe:
- List khali thakle visitor "Our video gallery is on its way" lekha ekta box dekhbe. Video add korle oi box chole jabe.
- Nijer video hole YouTube Studio-te "Allow embedding" on thakte hobe. Na hole video site-e cholbe na.
- Video **live domain-e** (https://www.bdtourism.world) ba local server-e cholbe. `index.html` double-click kore file hishebe khulle YouTube player error dekhate pare ("Error 153"). Eta site-er bug noy, YouTube file:// theke embed allow kore na. Thumbnail ar baki shob thik dekhabe.
- Privacy-r jonno player `youtube-nocookie.com` diye load hoy, ar visitor play-te click na korle YouTube-er kono script load hoy na.

## Admin panel: Founder/Team ar Licence logo bodlanor upay

Home page-er niche duto row ache. Duto-i admin panel theke add, edit, delete ar order bodol kora jay. Kono code lage na.

1. **Founder & Team row**: prottek manush-er chobi, naam, role (Founder, Manager, PR Associate...), details, phone, email. Founder-ke prothome rakho (Move up/down button diye order thik koro).
2. **Licensed and recognised by row** (home page-er sobar last-e): jekhane theke licence/membership peyecho tader logo, naam, chhoto note (jemon licence number), ar chaile website link. Link dile logo-te click korle oi website khule.

Row duto website-e **tokhon-i dekhabe jokhon prothom ti add korbe**. Kichu add na korle row hide thake, tai khali jayga dekhabe na.

### Admin-e dhukbe kivabe

- Address: `https://www.bdtourism.world/admin/`
- Prothom bar-er password ami chat-e diyechi. Prothom login-er pore site-ta nijei bolbe **nijer password banao** (kom-pokkhe 10 okkhor). Er pore ager password r kaj korbe na.
- Password bhule gele amake bolo. Ami notun `auth.php` file baniye dibo; seta `admin/data/` folder-e upload korle notun password kaj korbe.
- 5 bar bhul password dile 15 minute-er jonno lock hoye jay. Kichukkhon por abar chesta koro.
- Kaj shesh hole **Log out** koro. 2 ghonta kichu na korle nijei log out hoye jay.

### Chobi upload-er niyom

- JPG, PNG ba WebP, proti chobi max 5 MB. Site nijei chobi chhoto kore (photo 900px, logo 420px) ar phone-er location/camera info muche dey.
- Logo-r jonno transparent background-er PNG sobcheye bhalo dekhay.
- Photo-r jonno portrait ba square chobi dao, mukh jeno chobi-r upor-er ordhek-e thake.
- Logo na dile naam-ta lekha hishebe dekhabe.

### Je dhoroner hosting-e cholbe

Admin panel **PHP** diye chole (PHP 7.4 ba tar upore, GD extension thakle bhalo). Prai shob cPanel / shared hosting-e eta ache. **Netlify ba Cloudflare Pages-e admin chalbe na**, karon oikhane PHP nei. (Sekhane site thik e dekhabe, kintu team/logo admin theke bodlano jabe na. Tokhon amake bolo, onno poddhoti baniye dibo.)

Upload-er por `admin/data/` ar `assets/uploads/` folder duto write-able (permission 755 ba 775) thakte hobe. Na thakle admin-e lal rong-er warning dekhabe.

### Khub joruri: notun version upload korle data muche jete pare

Admin theke deya sob data thake ei 3 jayga-e:
- `admin/data/` (list ar password)
- `assets/uploads/` (chobi)
- `assets/js/site-data.js` (website-er jonno data)

Kokhono purano zip theke puro folder abar upload korle ei 3 ta overwrite hoye add kora team/logo **ochol hoye jabe**. Tai notun version upload-er age ei 3 ta backup rakho, ar upload-er somoy ei 3 ta **bad dao** (skip koro). Ami kono update dile ami bole dibo kon file upload korte hobe.

### Aro 2 ta jinis

- Admin-e kora bodol website-e **proye 5 minute-er moddhe** dekhay (browser purano data kichukkhon mone rakhe boliyei).
- Chaile `admin` folder-er naam bodle onno kichu rakhte paro (jemon `bdt-panel-7x`). Tahole address-o bodlay jabe.

## Upload korar upay

**cPanel / shared hosting**: folder-er bhitore sob file `public_html` e upload koro. `index.html` jeno `public_html` er sorasori bhitore thake.

**Netlify / Cloudflare Pages (free)**: folder-ta drag and drop koro, tarpor Domains-e `bdtourism.world` connect koro.

Domain-er DNS-e hosting provider-er deya record boshate hobe. Hosting-er help page-e "custom domain" dekho.

## Ar ekta jinis

Font (Fraunces, Inter) Google Fonts theke ashe, tai visitor-er internet lagbe. Internet na thakle system font diye cholbe, kintu design ektu alada dekhabe.

Site-er color ar style `assets/css/style.css`-e shuru-r `:root` block-e ache.
