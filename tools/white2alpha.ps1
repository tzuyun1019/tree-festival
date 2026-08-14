# 將白底 PNG 轉為透明背景（color-to-alpha, 以白色為背景色）
# 對每個像素: a = 1 - min(r,g,b)/255；c' = (c - (1-a)*255) / a
# 合成回白底時與原圖完全相同，放到其他背景上則自然透出
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class White2Alpha {
  public static void Convert(string src, string dst) {
    using (var bmp = new Bitmap(src)) {
      var rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
      using (var outBmp = new Bitmap(bmp.Width, bmp.Height, PixelFormat.Format32bppArgb)) {
        using (var g = Graphics.FromImage(outBmp)) { g.DrawImage(bmp, rect); }
        var data = outBmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        int n = Math.Abs(data.Stride) * outBmp.Height;
        byte[] px = new byte[n];
        Marshal.Copy(data.Scan0, px, 0, n);
        for (int i = 0; i < n; i += 4) {
          double b = px[i], gg = px[i+1], r = px[i+2], a0 = px[i+3] / 255.0;
          double mn = Math.Min(r, Math.Min(gg, b));
          double a = 1.0 - mn / 255.0;
          if (a <= 0.004) { px[i+3] = 0; continue; }
          px[i]   = (byte)Math.Max(0, Math.Min(255, (b  - (1 - a) * 255) / a));
          px[i+1] = (byte)Math.Max(0, Math.Min(255, (gg - (1 - a) * 255) / a));
          px[i+2] = (byte)Math.Max(0, Math.Min(255, (r  - (1 - a) * 255) / a));
          px[i+3] = (byte)Math.Round(a * a0 * 255);
        }
        Marshal.Copy(px, 0, data.Scan0, n);
        outBmp.UnlockBits(data);
        outBmp.Save(dst, ImageFormat.Png);
      }
    }
  }
}
'@ -ReferencedAssemblies System.Drawing

$dir = Join-Path (Split-Path $PSScriptRoot) 'assets\trees'
Get-ChildItem "$dir\*.png" | ForEach-Object {
  $tmp = "$($_.FullName).tmp.png"
  [White2Alpha]::Convert($_.FullName, $tmp)
  Move-Item -Force $tmp $_.FullName
  Write-Host "converted: $($_.Name)"
}
