param([int]$W=1280,[int]$H=720,[string]$Out='film',[int]$Crf=27,[switch]$JoinOnly,[int[]]$Only=(0,1,2,3,4))
# Builds the looping homepage film from the site's own photos. Needs ffmpeg. Phone version: -W 720 -H 900 -Out film-sm -Crf 28
# Copy the result to assets/video under a new number, because browsers keep the old file for a year.
# 5 shots, 4 s apart, 0.8 s joins, 20 s loop.
$dir=Join-Path $env:TEMP 'resoline-film'; New-Item -ItemType Directory -Force $dir | Out-Null; $ph=Join-Path $PSScriptRoot '..\assets\photos'
$n=144  # 4.8 s at 30 fps

# file, crop centre (0..1), zoom, x and y travel: every shot moves differently
$shots=@(
 @{f='treatment-tanks-aerial';cy=.5; z="1.04+0.20*on/$n"; x="(iw-iw/zoom)*0.45"; y="(ih-ih/zoom)*(0.75)"},
 @{f='evaporator-plant';cy=.6; z="1.22"; x="(iw-iw/zoom)*(0.05+0.9*on/$n)"; y="(ih-ih/zoom)*0.8"},
 @{f='mcc-switchgear';cy=.45; z="1.26-0.2*on/$n"; x="(iw-iw/zoom)*0.6"; y="(ih-ih/zoom)*0.4"},
 @{f='io-modules';cy=.5; z="1.25"; x="(iw-iw/zoom)*(0.95-0.85*on/$n)"; y="(ih-ih/zoom)*(0.3+0.2*on/$n)"},
 @{f='panel-technician';cy=.97; z="1.06+0.16*on/$n"; x="(iw-iw/zoom)*0.6"; y="(ih-ih/zoom)*(0.9-0.5*on/$n)"}
)
$big=$W*3; $bigH=$H*3; $k=0
foreach($s in $shots){
  $src=Join-Path $ph "$($s.f).jpg"; $o="$dir\$Out-s$k.mp4"
  $cover="scale=${big}:${bigH}:force_original_aspect_ratio=increase:flags=lanczos,crop=${big}:${bigH}:(iw-ow)/2:(ih-oh)*$($s.cy)"
  $zoom="zoompan=z='$($s.z)':x='$($s.x)':y='$($s.y)':d=$n`:s=${W}x${H}:fps=30"
  $grade="eq=contrast=1.06:saturation=0.92:brightness=-0.02,colorbalance=rs=-.05:bs=.08:bm=.03,unsharp=5:5:0.35,vignette=PI/5.5,format=yuv420p"
  if($k -eq 0){
    # The tank water really ripples: only blue-green pixels are displaced.
    $f="[0:v]$cover,$zoom,format=gbrp,split=3[a][b][c];"+
       "nullsrc=s=${W}x${H}:r=30:d=4.8,format=gray,geq=lum='128+3*sin(X/17+Y/9+T*3.1)+2.5*sin(Y/7-T*4.3+X/41)',format=gbrp[dx];"+
       "nullsrc=s=${W}x${H}:r=30:d=4.8,format=gray,geq=lum='128+3*sin(Y/8+T*3.7)+3*sin(X/23-T*2.6+Y/13)',format=gbrp[dy];"+
       "[b][dx][dy]displace=edge=mirror[w];"+
       "[c]geq=r='clip(min((min(g(X,Y),b(X,Y))-r(X,Y)-28)*6,(80-r(X,Y))*8),0,255)':g='clip(min((min(g(X,Y),b(X,Y))-r(X,Y)-28)*6,(80-r(X,Y))*8),0,255)':b='clip(min((min(g(X,Y),b(X,Y))-r(X,Y)-28)*6,(80-r(X,Y))*8),0,255)',gblur=3[m];"+
       "[a][w][m]maskedmerge,$grade[v]"
  } else { $f="[0:v]$cover,$zoom,$grade[v]" }
  if(-not $JoinOnly -and $Only -contains $k){ ffmpeg -v error -y -i $src -filter_complex $f -map '[v]' -frames:v $n -r 30 -c:v libx264 -crf 12 -preset veryfast $o }
  $k++
}
$in=@(); foreach($j in 0,1,2,3,4,0){ $in+='-i'; $in+="$dir\$Out-s$j.mp4" }
$t='smoothleft','smoothup','circleopen','smoothright','fade'; $f=''; $p='[0:v]'
for($j=0;$j -lt 5;$j++){ $q="[x$j]"; $f+="$p[$($j+1):v]xfade=transition=$($t[$j]):duration=0.8:offset=$(4*($j+1))$q;"; $p=$q }
$f+="${p}trim=start=0.8:end=20.8,setpts=PTS-STARTPTS,format=yuv420p[v]"
ffmpeg -v error -y @in -filter_complex $f -map '[v]' -an -r 30 -c:v libx264 -profile:v high -crf $Crf -preset slow -movflags +faststart "$dir\$Out.mp4"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$dir\$Out.mp4"
