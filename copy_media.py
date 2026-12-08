import shutil
import os
import sys

def copy_media(src_path: str, dst_name: str = 'hero.mp4'):
    dst_dir = os.path.join(os.path.dirname(__file__), 'public')
    dst = os.path.join(dst_dir, dst_name)
    try:
        os.makedirs(dst_dir, exist_ok=True)
        shutil.copy(src_path, dst)
        print(f"SUCCESS: Copied media to {dst}")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print('Usage: python copy_media.py <path-to-video-file>')
        sys.exit(1)
    copy_media(sys.argv[1])
