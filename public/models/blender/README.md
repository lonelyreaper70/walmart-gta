# Blender asset drop zone

Walmart GTA loads an optional Blender-authored city kit from:

`public/models/blender/city-kit.glb`

## Export from Blender

1. Model the asset in Blender and keep its origin at the intended placement point.
2. Apply object transforms (Ctrl+A → Rotation & Scale).
3. Use real-world scale consistently; the game uses Three.js world units.
4. Keep materials on Principled BSDF and pack image textures.
5. Export with File → Export → glTF 2.0, choosing **glTF Binary (.glb)**.
6. Save the exported file as `city-kit.glb` in this folder.

## Runtime expectations

- The GLB is optional. If it is absent or fails to load, the procedural city remains active.
- Keep the kit modular and reasonably lightweight.
- Place the model around its Blender origin; the game currently adds the asset root at world origin.
- Avoid exporting cameras and lights unless they are deliberately part of the asset.

The game uses Three.js `GLTFLoader` to load this file at runtime.