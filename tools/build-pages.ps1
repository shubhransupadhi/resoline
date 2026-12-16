<#
  Builds the site's HTML pages from src/.
    src/partials/head.html, nav.html, footer.html  shared by every page
    src/pages/<name>.html                         one file per page

  Each page file starts with a comment block:
    <!--
    title: Page title | Resoline Techbis
    description: Meta description
    nav: home | what | water | products | about | contact | none
    scripts: extra.js, other.js
    -->
  followed by the page's <main> content.

  Every inner page follows the same order: banner, why it matters, the cards,
  {{how_we_work}}, good to know, questions, {{cta_band}}. Keep new pages to it.

  {{intro}} is the opening animation; it is added to every page automatically.

  Run from the repo root:   powershell -ExecutionPolicy Bypass -File tools\build-pages.ps1
  The generated <name>.html files in the repo root are what gets deployed.
#>
param([string]$Root = (Split-Path $PSScriptRoot -Parent))
$ErrorActionPreference = 'Stop'
$utf8 = New-Object Text.UTF8Encoding($false)
function Read-Text($p) { [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8) }

$head = Read-Text "$Root\src\partials\head.html"
$nav = (Read-Text "$Root\src\partials\nav.html") + (Read-Text "$Root\src\partials\phone-bar.html")
$footer = Read-Text "$Root\src\partials\footer.html"
$quick = (Read-Text "$Root\src\partials\quick-contact.html").TrimEnd()
$quoteForm = (Read-Text "$Root\src\partials\quote-form.html").TrimEnd()
$ctaBand = (Read-Text "$Root\src\partials\cta-band.html").TrimEnd()
$serviceCards = (Read-Text "$Root\src\partials\service-cards.html").TrimEnd()
$howWeWork = (Read-Text "$Root\src\partials\how-we-work.html").TrimEnd()
$intro = (Read-Text "$Root\src\partials\intro.html").TrimEnd() + "`n"
# {{machine:name}} and {{art:name}} pull in the moving drawings from src/partials/machines and src/partials/art.
$drawing = [Text.RegularExpressions.MatchEvaluator] { param($x)
  $folder = if ($x.Groups[1].Value -eq 'art') { 'art' } else { 'machines' }
  (Read-Text "$Root\src\partials\$folder\$($x.Groups[2].Value).svg").TrimEnd()
}
# Adds ?v=<content hash> to each css/js link, so browsers never pair an old style file with a new page.
# Rebuild the pages after editing any css or js file.
$stamp = [Text.RegularExpressions.MatchEvaluator] { param($x)
  $md5 = [Security.Cryptography.MD5]::Create()
  $text = (Read-Text "$Root\$($x.Value)").Replace("`r`n", "`n")
  $hash = [BitConverter]::ToString($md5.ComputeHash($utf8.GetBytes($text))).Replace("-", "").Substring(0, 8).ToLower()
  "$($x.Value)?v=$hash"
}
$year = (Get-Date).Year

# Facts for search engines and AI assistants. Only put confirmed details here.
$site = 'https://resoline.in'
$areas = @('India')
$labels = [ordered]@{
  'index' = 'Home'; 'what-we-do' = 'What we do'; 'automation' = 'Automation'; 'instrumentation' = 'Instrumentation'
  'electrical-utilities' = 'Electrical'; 'utility-systems' = 'Utilities'; 'environmental-solutions' = 'Water and environment'
  'consultation' = 'Audits and AMC'; 'steel-mining' = 'Steel, mining and metals'; 'power-utilities' = 'Power and utilities'
  'food-beverage' = 'Food, dairy and beverages'; 'hospitals-hotels' = 'Hotels, hospitals and campuses'; 'products' = 'Products'; 'about' = 'About us'; 'contact' = 'Contact'
  'privacy' = 'Privacy policy'; 'terms' = 'Terms of use'
}
$services = [ordered]@{
  'automation' = 'Industrial automation and control panels'; 'instrumentation' = 'Instrumentation supply, installation and calibration'
  'electrical-utilities' = 'Industrial electrical systems, motors and drives'; 'utility-systems' = 'Plant utility systems'
  'environmental-solutions' = 'Water and wastewater treatment plants'; 'consultation' = 'Plant audits, calibration and annual maintenance'
}
$company = [ordered]@{
  '@type' = 'LocalBusiness'; '@id' = "$site/#organization"; name = 'Resoline Techbis'; legalName = 'Resoline Techbis Private Limited'
  url = "$site/"; logo = "$site/assets/logo-resoline.png"; image = "$site/assets/og-image.jpg"; foundingDate = '2018'
  description = 'Engineering company in Bhubaneswar that supplies, installs and maintains industrial automation, instrumentation, electrical, utility and water treatment systems.'
  email = 'info@resoline.in'; telephone = '+916370953100'
  address = [ordered]@{ '@type' = 'PostalAddress'; streetAddress = '1582, Bhaktamadu Nagar, Gandamunda'; addressLocality = 'Bhubaneswar'; addressRegion = 'Odisha'; postalCode = '751030'; addressCountry = 'IN' }
  areaServed = @($areas | ForEach-Object { [ordered]@{ '@type' = 'Country'; name = $_ } })
  knowsAbout = @($services.Values)
}
function Get-PlainText($html) { [Net.WebUtility]::HtmlDecode(([regex]::Replace($html, '<[^>]+>', ''))).Trim() }

# Structured data for one page. Questions are read from the page itself, so they always match what visitors see.
function Get-PageData($name, $meta, $body) {
  $url = if ($name -eq 'index') { "$site/" } else { "$site/$name" }
  $type = switch ($name) { 'about' { 'AboutPage' } 'contact' { 'ContactPage' } 'products' { 'CollectionPage' } default { 'WebPage' } }
  $graph = @($company)
  $graph += [ordered]@{ '@type' = 'WebSite'; '@id' = "$site/#website"; url = "$site/"; name = 'Resoline Techbis'; inLanguage = 'en-IN'; publisher = @{ '@id' = "$site/#organization" } }
  $graph += [ordered]@{ '@type' = $type; '@id' = "$url#webpage"; url = $url; name = $meta['title']; description = $meta['description']; inLanguage = 'en-IN'; isPartOf = @{ '@id' = "$site/#website" }; about = @{ '@id' = "$site/#organization" } }
  if ($services.Contains($name)) {
    $graph += [ordered]@{ '@type' = 'Service'; '@id' = "$url#service"; name = $services[$name]; description = $meta['description']; url = $url; provider = @{ '@id' = "$site/#organization" }; areaServed = $areas }
  }
  if ($name -ne 'index') {
    $trail = @(@('Home', "$site/"))
    if ($services.Contains($name)) { $trail = @(@('Home', "$site/"), @('What we do', "$site/what-we-do"), @($labels[$name], $url)) } else { $trail = @(@('Home', "$site/"), @($labels[$name], $url)) }
    $n = 0
    $graph += [ordered]@{ '@type' = 'BreadcrumbList'; itemListElement = @($trail | ForEach-Object { $n++; [ordered]@{ '@type' = 'ListItem'; position = $n; name = $_[0]; item = $_[1] } }) }
  }
  $faq = @([regex]::Matches($body, '(?s)<details><summary>(.*?)</summary>(.*?)</details>') | ForEach-Object {
    [ordered]@{ '@type' = 'Question'; name = (Get-PlainText $_.Groups[1].Value); acceptedAnswer = [ordered]@{ '@type' = 'Answer'; text = (Get-PlainText $_.Groups[2].Value) } }
  })
  if ($faq.Count) { $graph += [ordered]@{ '@type' = 'FAQPage'; '@id' = "$url#faq"; mainEntity = $faq } }
  $json = [ordered]@{ '@context' = 'https://schema.org'; '@graph' = $graph } | ConvertTo-Json -Depth 10 -Compress
  "`n<script type=`"application/ld+json`">$json</script>"
}
$pages = @{}

Get-ChildItem "$Root\src\pages\*.html" | ForEach-Object {
  $raw = Read-Text $_.FullName
  $m = [regex]::Match($raw, '(?s)^\s*<!--(.*?)-->\s*')
  if (-not $m.Success) { throw "$($_.Name): missing front comment" }
  $meta = @{}
  foreach ($line in $m.Groups[1].Value -split "`n") {
    if ($line -match '^\s*(\w+)\s*:\s*(.*?)\s*$') { $meta[$Matches[1]] = $Matches[2] }
  }
  $body = $raw.Substring($m.Length).TrimEnd().Replace('{{quote_form}}', $quoteForm).Replace('{{cta_band}}', $ctaBand).Replace('{{service_cards}}', $serviceCards).Replace('{{how_we_work}}', $howWeWork).Replace('{{quick_contact}}', $quick)
  $body = [regex]::Replace($body, '\{\{(machine|art):([\w-]+)\}\}', $drawing)
  $name = $_.BaseName
  $slug = if ($name -eq 'index') { '' } else { $name }
  $scripts = @($meta['scripts'] -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $needsModal = $scripts | Where-Object { $_ -match 'modal' }
  $extraCss = if ($needsModal) { "`n<link rel=`"stylesheet`" href=`"modal.css`"/>" } else { '' }
  if ($scripts -contains 'reviews.js') { $extraCss += "`n<link rel=`"stylesheet`" href=`"reviews.css`"/>" }
  $robots = "<meta name=`"robots`" content=`"$(if ($meta['robots']) { $meta['robots'] } else { 'index,follow,max-image-preview:large' })`"/>`n"
  $data = if ($labels.Contains($name)) { Get-PageData $name $meta $body } else { '' }
  $pages[$name] = $meta

  $h = $head.Replace('{{title}}', $meta['title']).Replace('{{description}}', $meta['description']).Replace('{{slug}}', $slug).Replace('{{extra_css}}', $extraCss + $data).Replace('{{robots}}', $robots)
  $n = $nav.Replace('{{quick_contact}}', $quick)
  foreach ($k in 'home', 'what', 'water', 'products', 'about', 'contact') {
    $n = $n.Replace("{{cur_$k}}", $(if ($meta['nav'] -eq $k) { ' aria-current="page"' } else { '' }))
  }
  $quote = if ($name -in 'index', 'contact') { '#quote' } else { 'contact.html#quote' }
  $n = $n.Replace('{{quote_href}}', $quote)
  $f = $footer.Replace('{{year}}', "$year")
  $tags = ($scripts | ForEach-Object { "<script src=`"$_`" defer></script>" }) -join "`n"

  $html = $h + $intro + $n + "`n<main id=`"main`">`n" + $body + "`n</main>`n`n" + $f + $(if ($tags) { $tags + "`n" } else { '' }) + "</body>`n</html>`n"
  $html = [regex]::Replace($html, '(?<=(?:href|src)=")([\w-]+\.(?:css|js))(?=")', $stamp)
  [IO.File]::WriteAllText("$Root\$name.html", $html, $utf8)
  "built $name.html ($([int]($html.Length / 1KB)) KB)"
}

# sitemap.xml: the date is when that page's own source last changed.
$today = Get-Date -Format 'yyyy-MM-dd'
$urls = foreach ($name in $labels.Keys) {
  $src = "src/pages/$name.html"
  $date = if (git -C $Root status --porcelain -- $src) { $today } else { git -C $Root log -1 --format=%cs -- $src }
  if (-not $date) { $date = $today }
  "  <url>`n    <loc>$site/$(if ($name -ne 'index') { $name })</loc>`n    <lastmod>$date</lastmod>`n  </url>"
}
[IO.File]::WriteAllText("$Root\sitemap.xml", "<?xml version=`"1.0`" encoding=`"UTF-8`"?>`n<urlset xmlns=`"http://www.sitemaps.org/schemas/sitemap/0.9`">`n$($urls -join "`n")`n</urlset>`n", $utf8)

# llms.txt: a plain summary that AI assistants can read in one go.
$link = { param($n) "- [$($labels[$n])]($site/$n): $($pages[$n]['description'])" }
$llms = @"
# Resoline Techbis

> $($company.description) Started in 2018. Based in Odisha, works across India.

- Legal name: $($company.legalName)
- Address: 1582, Bhaktamadu Nagar, Gandamunda, Bhubaneswar, Odisha 751030, India
- Phone and WhatsApp: +91 6370953100
- Email: info@resoline.in
- Works with: factories, hospitals, hotels, schools and other large buildings
- Brands supplied include: Mitsubishi Electric, Delta, Ion Exchange

## Services

$(($services.Keys | ForEach-Object { & $link $_ }) -join "`n")

## Industries

$(('steel-mining', 'power-utilities', 'food-beverage', 'hospitals-hotels' | ForEach-Object { & $link $_ }) -join "`n")

## Company

$(('what-we-do', 'products', 'about', 'contact' | ForEach-Object { & $link $_ }) -join "`n")
"@
[IO.File]::WriteAllText("$Root\llms.txt", $llms.Replace("`r`n", "`n") + "`n", $utf8)
'built sitemap.xml and llms.txt'
