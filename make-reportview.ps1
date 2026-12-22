$cfg = @"
<script>
  window.OT_CONFIG = {
    hcmRootId: 2204971,
    totalsWR: 3178118,
    employeesWR: 3171945,
    employeesPageWR: 3217158,
    folderDetailsWR: 3074924,
    calendarWR: 3180242,
    missingWR: 3180156,
    trendWR: 3168385
  };
</script>
</body>
"@
$html = [IO.File]::ReadAllText((Resolve-Path .\dist\index.html))
$out = "[LL_WEBREPORT_EXCLUDEHTML /]`r`n`r`n" + $html.Replace("</body>", $cfg)
[IO.File]::WriteAllText("$PWD\dist\reportview_nonprod.txt", $out)
$out | Set-Clipboard
Write-Host "Done. Reportview copied to clipboard."
