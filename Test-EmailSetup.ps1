$ErrorActionPreference='Stop'
$dir=Join-Path $PSScriptRoot ('.email-test-'+[guid]::NewGuid())
$null=New-Item -ItemType Directory -Path "$dir\cms"
Copy-Item "$PSScriptRoot\Setup-Email.ps1" $dir
$file="$dir\cms\.env.local"
function Read-Host($Prompt,[switch]$AsSecureString) {
 if ($AsSecureString) { return ConvertTo-SecureString 're_dummy-test' -AsPlainText -Force }
 $global:emailTestanswers.Dequeue()
}
function Invoke-RestMethod($Method,$Uri,$Headers,$ContentType,$Body,$TimeoutSec,$MaximumRedirection) {
 $mail=ConvertFrom-Json $Body
 if ($Uri -ne 'https://api.resend.com/emails' -or $Headers.Authorization -ne 'Bearer re_dummy-test' -or $mail.from -ne $global:emailTestexpected -or $mail.to[0] -ne 'test@example.org') { throw 'Unexpected request' }
 if ($global:emailTestfail) {throw 'Rejected'}
 return @{id='dummy'}
}
try {
 [IO.File]::WriteAllText($file,"PAYLOAD_SECRET=keep-me`r`nRESEND_API_KEY=old")
 foreach ($case in 'test','live','reject') {
  $global:emailTestfail=$case -eq 'reject'
  $before=[IO.File]::ReadAllText($file)
  $global:emailTestanswers=[Collections.Queue]::new()
  $global:emailTestexpected='onboarding@resend.dev'
  if ($case -eq 'live') {
   $global:emailTestexpected='accounts@mail.example.org'
   $global:emailTestanswers.Enqueue('2')
   $global:emailTestanswers.Enqueue($global:emailTestexpected)
   $global:emailTestanswers.Enqueue('https://shop.example.org')
  } else { $global:emailTestanswers.Enqueue('1') }
  $global:emailTestanswers.Enqueue('test@example.org')
  $global:emailTestanswers.Enqueue('YES')
  & "$dir\Setup-Email.ps1"
  $after=[IO.File]::ReadAllText($file)
  if ($global:emailTestfail) {
   if ($before -cne $after) {throw 'Changed on rejection'}
  } elseif (!$after.Contains("CONTACT_FROM_EMAIL=$global:emailTestexpected") -or !$after.Contains('PAYLOAD_SECRET=keep-me') -or !$after.Contains('RESEND_API_KEY=re_dummy-test') -or $after.Contains('=old')) {throw 'Bad config'}
  Write-Host "PASS $case"
 }
} finally {
 Remove-Item -LiteralPath $file,"$dir\Setup-Email.ps1"
 [IO.Directory]::Delete("$dir\cms")
 [IO.Directory]::Delete($dir)
}

