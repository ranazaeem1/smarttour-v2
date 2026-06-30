$git = "C:\Program Files\Git\cmd\git.exe"
$token = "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"
$repo = 'd:\smart-tour'
Write-Host "Git executable: $git"
Write-Host "Repo: $repo"
Write-Host "Current origin:"
& $git -C $repo remote get-url origin
Write-Host "Setting token origin"
$url = "https://x-access-token:$token@github.com/ranazaeem1/smarttour.git"
& $git -C $repo remote set-url origin $url
Write-Host "New origin:"
& $git -C $repo remote get-url origin
Write-Host "Pushing..."
& $git -C $repo push -u origin main
Write-Host "Push complete"
