# Passe la souris sur Platine dans la barre des tâches, photographie l'écran et liste les boutons de l'aperçu.
param([string]$Photo, [switch]$Clic)
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
Add-Type 'using System; using System.Runtime.InteropServices; public class Souris { [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] public static extern void mouse_event(int f, int x, int y, int d, int e); }'
$A = [Windows.Automation.AutomationElement]; $T = [Windows.Automation.TreeScope]; $all = [Windows.Automation.Condition]::TrueCondition
$bars = $A::RootElement.FindAll($T::Children, $all) | Where-Object { $_.Current.ClassName -eq 'Shell_TrayWnd' }
$icon = $bars | ForEach-Object { $_.FindAll($T::Descendants, $all) } | Where-Object { $_.Current.Name -match 'Platine|Retour|Electron' -and $_.Current.BoundingRectangle.Width -gt 10 } | Select-Object -Last 1
if (-not $icon) { Write-Output 'icone absente' } else {
  $r = $icon.Current.BoundingRectangle; $x = [int]($r.X + $r.Width / 2); $y = [int]($r.Y + $r.Height / 2); Write-Output "icone : $($icon.Current.Name) $x,$y"
  [void][Souris]::SetCursorPos(300, 300); [Souris]::mouse_event(1, 1, 0, 0, 0); Start-Sleep -Milliseconds 1200
  foreach ($d in -3, -1, 1, 0) { [void][Souris]::SetCursorPos($x + $d, $y); [Souris]::mouse_event(1, 1, 0, 0, 0); Start-Sleep -Milliseconds 150 }
  Start-Sleep -Milliseconds 2500
}
$b = [Windows.Forms.Screen]::PrimaryScreen.Bounds; $i = New-Object Drawing.Bitmap $b.Width, $b.Height; $g = [Drawing.Graphics]::FromImage($i); $g.CopyFromScreen(0, 0, 0, 0, $i.Size); $i.Save($Photo)
# Le bouton du milieu est dessiné juste au-dessus de la barre, centré sur l'icône.
if ($Clic -and $icon) {
  $haut = [int]($bars | Select-Object -First 1).Current.BoundingRectangle.Y
  foreach ($d in 2, 1, 0) { [void][Souris]::SetCursorPos($x + 1, $haut - 33 + $d); [Souris]::mouse_event(1, 1, 0, 0, 0); Start-Sleep -Milliseconds 200 }
  [Souris]::mouse_event(2, 0, 0, 0, 0); [Souris]::mouse_event(4, 0, 0, 0, 0); Start-Sleep -Milliseconds 600
}
