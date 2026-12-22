$ErrorActionPreference = 'Stop'
$envFile = Join-Path $PSScriptRoot 'cms\.env.local'
$original = [IO.File]::ReadAllText($envFile)
Write-Host 'Suzuki Auto Centre | Verification and password reset emails'
Write-Host '1. Test with your Resend account email (no domain needed)'
Write-Host '2. Use a verified sending domain'
$mode = Read-Host 'Enter 1 or 2'
$address = '^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
if ($mode -eq '1') {
    $sender = 'onboarding@resend.dev'
    $shop = 'http://127.0.0.1:3002'
    $to = Read-Host 'Your Resend account email'
} elseif ($mode -eq '2') {
    $sender = Read-Host 'Sender address on your verified domain'
    $shop = Read-Host 'Public shop URL (https://your-domain.com)'
    if ($shop -notmatch '^https://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/?$') { throw 'Enter an HTTPS shop origin.' }
    $to = Read-Host 'Your inbox for the test email'
} else { return }
if ($sender -notmatch $address -or $to -notmatch $address) { throw 'Check the email addresses.' }
if ((Read-Host "Send one test email to $to and save CMS settings if accepted? Type YES") -ne 'YES') { return }
$secure = Read-Host 'Resend API key (hidden)' -AsSecureString
$key = [Net.NetworkCredential]::new('', $secure).Password.Trim()
if ($key -cnotmatch '^re_[A-Za-z0-9_-]+$') { throw 'Check the Resend API key format.' }
$body = @{
    from = $sender
    to = @($to)
    subject = 'Suzuki Auto Centre - email delivery test'
    text = 'This is a delivery test for account verification and password reset emails. No action is required.'
} | ConvertTo-Json
try {
    $result = Invoke-RestMethod -Method Post -Uri 'https://api.resend.com/emails' -Headers @{Authorization="Bearer $key"} -ContentType 'application/json' -Body $body -TimeoutSec 15 -MaximumRedirection 0
    if (!$result.id) { throw 'No message ID' }
} catch {
    Write-Host 'Delivery request failed. Check your connection, key, sender and Resend account email. Settings unchanged.' -ForegroundColor Red
    exit 1
}
$settings = @{RESEND_API_KEY=$key; CONTACT_FROM_EMAIL=$sender; SHOP_URL=$shop}
$content = $original
foreach ($name in $settings.Keys) {
    $content = $content -replace "(?m)^[ \t]*(?:export\s+)?$name[ \t]*=.*(?:\n|$)", ''
}
$content = $content.TrimEnd() + [Environment]::NewLine
foreach ($name in $settings.Keys) { $content += "$name=$($settings[$name])" + [Environment]::NewLine }
$temp = "$envFile.$([guid]::NewGuid()).tmp"
try {
    [IO.File]::WriteAllText($temp, $content, [Text.UTF8Encoding]::new($false))
    if ([IO.File]::ReadAllText($envFile) -cne $original) { throw 'Configuration changed. Please retry.' }
    [IO.File]::Move($temp, $envFile, $true)
} finally {
    if ([IO.File]::Exists($temp)) { [IO.File]::Delete($temp) }
}
Write-Host 'Resend accepted the test. Check your inbox and spam folder. CMS settings saved.' -ForegroundColor Green
if ($mode -eq '1') { Write-Host 'Only your Resend account address can receive mail. Open links on this PC.' }
Write-Host 'Restart the local CMS if it is still using email previews.'

