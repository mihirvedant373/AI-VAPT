import shutil
import os

src = r"C:\Users\mihir\.gemini\antigravity\brain\1ad543a9-d697-4eb3-a56e-f00c75681716\media__1779162961641.png"
dst_dir = r"c:\Users\mihir\Downloads\AI-VAPT-main (2)\AI-VAPT-main (1)\AI-VAPT-main (1)\AI-VAPT-main\public"
dst = os.path.join(dst_dir, "logo.png")

try:
    os.makedirs(dst_dir, exist_ok=True)
    shutil.copy(src, dst)
    print("SUCCESS: Logo copied successfully!")
except Exception as e:
    print(f"ERROR: {e}")
