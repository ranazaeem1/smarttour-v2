@echo off
setlocal enabledelayedexpansion
set TOKEN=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
"C:\Program Files\Git\cmd\git.exe" -C d:\smart-tour remote set-url origin https://x-access-token:!TOKEN!@github.com/ranazaeem1/smarttour.git
"C:\Program Files\Git\cmd\git.exe" -C d:\smart-tour push -u origin main
endlocal
