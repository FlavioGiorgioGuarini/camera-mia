"""Blender stage of node scripts/abyss-rifle.mjs. Only runs in a throwaway scene."""
import bpy
import json
import sys
import zipfile
from pathlib import Path

src, dest = map(Path, sys.argv[sys.argv.index('--')+1:])
with zipfile.ZipFile(src) as z:
    source = z.extract('source/SciFiWeapon_SketchfabProduction.blend', dest)
bpy.ops.wm.open_mainfile(filepath=source, load_ui=False, use_scripts=False)

# Keep the original display emitters, metalness, colour factors and material
# names. Extract baked maps verbatim for the glTF packing pass. The original
# Blender height shaders cannot be serialized by the core glTF exporter.
assets = {}
for material in bpy.data.materials:
    tree = material.node_tree
    if not tree or not material.users:
        continue
    for shader in tree.nodes:
        if shader.type != 'BSDF_PRINCIPLED':
            continue
        for slot in ('Base Color', 'Roughness', 'Normal', 'Emission Color'):
            socket = shader.inputs[slot]
            if not socket.is_linked:
                continue
            link = socket.links[0]
            node = link.from_node
            props = {}
            if node.type in ('BUMP', 'NORMAL_MAP'):
                props['strength'] = node.inputs['Strength'].default_value
                if node.type == 'BUMP':
                    props['distance'] = node.inputs['Distance'].default_value * (-1 if node.invert else 1)
                    node = node.inputs['Height'].links[0].from_node
                else:
                    node = node.inputs['Color'].links[0].from_node
            assert node.type == 'TEX_IMAGE', (slot, node.type)
            image = node.image
            tree.links.remove(link)
            if not image.packed_file:
                # The inside plastic's roughness file isn't distributed.
                assert image.name == 'DPlasticInside_Roughness'
                continue
            file = Path(image.filepath).name
            (dest/file).write_bytes(image.packed_file.data)
            props.update(file=file, space=image.colorspace_settings.name)
            assets.setdefault(material.name, {})[slot] = props
            if slot in ('Base Color', 'Emission Color'):
                socket.default_value = (1, 1, 1, 1)
            elif slot == 'Roughness':
                socket.default_value = 1
        # Drop orphaned image nodes so Blender will not try to pack them.
    for node in list(tree.nodes):
        if node.type == 'TEX_IMAGE':
            tree.nodes.remove(node)

# Evaluate source modifiers (including the mirrored emitter) and tessellate
# both cables. No remeshing, triangle reduction, or animation baking.
objects = [o for o in bpy.context.scene.objects if o.type in ('MESH','CURVE') and not o.hide_render]
assert len(objects) == 23
bpy.ops.object.select_all(action='DESELECT')
for obj in objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = objects[0]
bpy.ops.object.convert(target='MESH')
objects = bpy.context.selected_objects
assert len(objects) == 23
triangles = sum(sum(len(f.vertices)-2 for f in obj.data.polygons) for obj in objects)
print('SOURCE', len(objects), 'objects,', triangles, 'triangles')
(dest/'maps.json').write_text(json.dumps(dict(assets=assets, triangles=triangles),indent=2))
assert 'FINISHED' in bpy.ops.export_scene.gltf(
    filepath=str(dest/'geometry.glb'), export_format='GLB', use_selection=True,
    export_yup=True, export_animations=False, export_lights=False,
    export_cameras=False, export_materials='EXPORT', export_texcoords=True,
    export_normals=True, export_extras=False)
