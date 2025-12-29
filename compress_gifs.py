import os
from PIL import Image, ImageSequence

def compress_gif(input_path, max_width=800, frame_skip=2):
    print(f"Processing {os.path.basename(input_path)}...")
    img = Image.open(input_path)
    
    # 获取原始尺寸并计算缩放比例
    w, h = img.size
    new_w = min(w, max_width)
    new_h = int(h * (new_w / w))
    
    frames = []
    # 提取帧并进行缩放和采样
    for i, frame in enumerate(ImageSequence.Iterator(img)):
        if i % frame_skip == 0:
            # 缩放帧
            new_frame = frame.copy().convert("RGBA").resize((new_w, new_h), Image.Resampling.LANCZOS)
            # 转回能保存为 GIF 的模式 P，并优化调色板
            frames.append(new_frame.convert("P", palette=Image.Palette.ADAPTIVE))
            
    if not frames:
        return
        
    # 保存优化后的 GIF
    output_path = input_path # 直接覆盖原文件
    frames[0].save(
        output_path,
        save_all=True,
        append_images=frames[1:],
        optimize=True,
        loop=0,
        disposal=2 # 减少重影问题
    )
    
    new_size = os.path.getsize(output_path) / (1024 * 1024)
    print(f"Compressed size: {new_size:.2f} MB")

def main():
    folder = "screenshots"
    for filename in os.listdir(folder):
        if filename.endswith(".gif"):
            path = os.path.join(folder, filename)
            old_size = os.path.getsize(path) / (1024 * 1024)
            if old_size > 10: # 只处理大于 10MB 的文件
                compress_gif(path)

if __name__ == "__main__":
    main()
