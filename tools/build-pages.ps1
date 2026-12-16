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
$nav = Read-Text "$Root\src\partials\nav.html"
$footer = Read-Text "$Root\src\partials\footer.html"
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

Get-ChildItem "$Root\src\pages\*.html" | ForEach-Object {
  $raw = Read-Text $_.FullName
  $m = [regex]::Match($raw, '(?s)^\s*<!--(.*?)-->\s*')
  if (-not $m.Success) { throw "$($_.Name): missing front comment" }
  $meta = @{}
  foreach ($line in $m.Groups[1].Value -split "`n") {
    if ($line -match '^\s*(\w+)\s*:\s*(.*?)\s*$') { $meta[$Matches[1]] = $Matches[2] }
  }
  $body = $raw.Substring($m.Length).TrimEnd().Replace('{{quote_form}}', $quoteForm).Replace('{{cta_band}}', $ctaBand).Replace('{{service_cards}}', $serviceCards).Replace('{{how_we_work}}', $howWeWork)
  $body = [regex]::Replace($body, '\{\{(machine|art):([\w-]+)\}\}', $drawing)
  $name = $_.BaseName
  $slug = if ($name -eq 'index') { '' } else { $name }
  $scripts = @($meta['scripts'] -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })
  $needsModal = $scripts | Where-Object { $_ -match 'modal' }
  $extraCss = if ($needsModal) { "`n<link rel=`"stylesheet`" href=`"modal.css`"/>" } else { '' }
  if ($scripts -contains 'reviews.js') { $extraCss += "`n<link rel=`"stylesheet`" href=`"reviews.css`"/>" }
  $robots = if ($meta['robots']) { "`n<meta name=`"robots`" content=`"$($meta['robots'])`"/>" } else { '' }

  $h = $head.Replace('{{title}}', $meta['title']).Replace('{{description}}', $meta['description']).Replace('{{slug}}', $slug).Replace('{{extra_css}}', $extraCss + $robots)
  $n = $nav
  foreach ($k in 'what', 'water', 'products', 'about', 'contact') {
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
