# NORTH — Terry: Original Character Production

Status: production source, validated GLB, three.ws prototype, renders and screenshots completed. Commercial deployment is **not cleared** pending written three.ws rights clarification.

Decision: original Blender character, three.ws as the interactive prototype platform.

## 1. Deliverable index

All paths are under `C:\Users\hp\Documents\North\research\terry\`.

- `Terry.glb` — final exported, validated character GLB (5,037,352 bytes).
- `Terry_threews.glb` — exact copy downloaded from the three.ws persona CDN (same SHA-256).
- `Terry_Final.blend` — final Blender source with rig, shape keys, animations and materials.
- `Terry_Rigged5.blend` — pre-final source (original object names, UVs, parented meshes).
- `source/human_base_meshes_bundle.blend` — official Human Base Meshes bundle v1.4.1 used as the anatomical base.
- `source/BASE_MESH_ATTRIBUTION.txt` — asset/provenance and license note.
- `scripts/` — reproducible Blender build, export and render scripts.
- `renders/front.png`, `side.png`, `rear.png`, `three_quarter.png` — 900x900 turnaround renders.
- `renders/expressions/{neutral,smile,frown,surprise,thinking,blink}.png` — 700x700 facial close-ups.
- `renders/terry-wave0001-0048.mp4` — 48-frame, 640x480, 24 fps Wave animation test (2 seconds).
- `screenshots/viewer-idle.png`, `screenshots/speaking-{neutral,joy,thinking,concern-sad}.png` — 1280x900 three.ws screenshots.
- `validator-report.txt`, `validator-report.png` — official three.ws Khronos validation report and screenshot.
- `terry-persona.json` — three.ws persona metadata, viewer/embed URLs and CDN GLB.
- `terry-speaking-*.json` — full `persona_say` results for neutral, joy, thinking, sad/concern, and alternate tests.
- `terry-emotions-schema.txt` / command output — allowed emotion values and gesture results.

## 2. Source and provenance

- Blender 4.5.17 LTS (headless).
- Anatomical base: Human Base Meshes bundle v1.4.1, official Blender asset bundle.
  - Body: `GEO-body_male_realistic` (10,582 verts; 7,064 after removing the simple head).
  - Head: `GEO-head_animation_realistic` (3,242 verts), with separate sclera/iris eye objects.
  - The body's simple head was separated above Z 1.45 and removed; the detailed head was aligned to the body eye line and skull.
- The base is an anatomical base mesh, not a third-party character. It was assembled, modified, rigged, outfitted, shaded and animated by NORTH. No third-party character geometry or textures were copied.
- Terry additions: short hair cap, eyebrows, pupils, navy shirt/trousers shell, collar, red NORTH pin, shoes, facial shape keys, rig, actions and web export.
- License note: the Human Base Meshes demo page marks the bundle CC0; the developer docs describe the content as CC-BY-SA 4.0. Verify the applicable license with the Blender asset bundle page before commercial distribution and retain attribution. See `source/BASE_MESH_ATTRIBUTION.txt`.

## 3. Technical build

- Original male subject teacher, realistic human-like proportions, approximately 1.69 m including the head.
- Face: detailed base head, separate eyes/iris/pupils, eyebrows, hair cap.
- Outfit: navy-blue shirt/trousers shell with a collar, small red NORTH pin on the chest, and dark shoes.
- Materials: skin, hair, navy, red, brow, eye white, iris, pupil, dark shoe material. No image textures; solid PBR materials. UV maps were removed before export because they were unused, eliminating validator infos.
- Hair/eyebrows/accessories: separate meshes weighted to the head, neck or spine bones.
- Rig: 38 bones with Mixamo-style names (`mixamorigHips`, `mixamorigSpine*`, `mixamorigNeck`, `mixamorigHead`, shoulders/arms/forearms/hands/fingers, thighs/legs/feet/toes, plus jaw/brow/eye controls).
- Weights:
  - Body, head and hair: automatic weights, cleaned of orphan groups and normalized to 1.0 per vertex.
  - Clothing: bone-proximity skinning (top three bones, normalized).
  - Collar/pin/pin back: single-bone weights.
  - Shoes: single-bone foot weights.
  - Eyes/iris/pupils: preserved/cleaned automatic weights.
  - All Terry meshes have min/max vertex weight sums of 1.0 after cleanup. The glTF exporter reduces to the four strongest influences per vertex, as specified by glTF.
- Facial controls: six shape keys on the head — `Blink_L`, `Blink_R`, `Smile`, `Frown`, `Surprise`, `Thinking` — exported as six morph targets.
- Animations: `Idle`, `Talk`, `Wave`, `Think`, `Concern`, stored as five NLA tracks with action slots. Each animation has 114 channels/samplers.
- The character is in a T-pose for the turnaround; the Wave MP4 demonstrates animation.

## 4. GLB and validation

Final GLB: 5,037,352 bytes (4.80 MiB).

- 56 nodes, 17 meshes, 9 materials, 1 skin with 38 joints, 5 animations with 114 channels each, 6 morph targets on `Terry_Head`.
- 66,800 vertices, 110,452 triangles, 17 draw calls.
- Skinned mesh nodes are scene-root nodes; the armature is a separate node. This removed the `NODE_SKINNED_MESH_NON_ROOT` warnings from earlier exports.
- No Draco compression (the Blender build's Draco DLL is unavailable) and no image textures. The GLB is 4.80 MiB, under the validator/three.ws guidance.
- Official three.ws Khronos validator result: **no issues found**. 17 draw calls, 5 animations, 9 materials, 66,800 vertices, 110,452 triangles. See `validator-report.txt` and `validator-report.png`.
- SHA-256: `114C911A990A51B938B0C60473752A8A61226E90D225F389D308205EDDB2F589`.

## 5. three.ws import and interaction tests

- Persona ID: `persona_X6EbOBhPRU05H_Jz6iVt`.
- Name: Terry; voice: atlas; rigged: true; 17 meshes; 5 animations; `has_visemes: null`.
- Viewer: `https://three.ws/viewer?src=https%3A%2F%2Fthree.ws%2Fcdn%2Fpersonas%2Fpersona_X6EbOBhPRU05H_Jz6iVt.glb&title=Terry`
- The CDN GLB is byte-identical to `Terry.glb` (same SHA-256).
- The import used a temporary public file URL (tmpfiles, 58-minute expiry). The durable copy is the three.ws CDN GLB, which is byte-identical.

`persona_say` results (all `status: spoken`, `intensity: 0.85`):

| Test | Text | Emotion | Gesture | Turn |
|---|---|---|---|---|
| Neutral | "Hello. I'm Terry. Ready to learn?" | neutral | null | 1 |
| Joy | "Excellent! Let's make this fun." | joy | `av-celebrating` | 2 |
| Thinking | "Hmm, let me think about that for a moment." | thinking | `facepalm` | 3 |
| Sad/concern | "That sounds difficult. Let's work through it together." | sad | `defeated` | 4 |
| Thinking alternate | "Let me consider that carefully." | thinking | `facepalm` | 5 |
| Neutral alternate | "Good morning. I'm Terry." | neutral | null | 6 |

- Allowed emotion values are `neutral`, `joy`, `sad`, `angry`, `surprised`, `thinking`. There is no `concern` value; `sad` was used as the closest concern-like test.
- The thinking and concern-like gestures (`facepalm`, `defeated`) are not appropriate for a teacher. This is a three.ws gesture-library limitation, not a rig/import failure. Speaking/lip-sync works; the GLB has no baked visemes (`has_visemes: null`), so lip-sync is runtime text-timed.
- The six morph targets support facial expression/blink controls in the GLB. The eyes are separate objects, so blink behavior may be subtle; the task allowed "where achievable."

## 6. Renders and screenshots

- Turnaround: `renders/front.png`, `renders/side.png`, `renders/rear.png`, `renders/three_quarter.png` — 900x900 Workbench renders.
- Expressions: `renders/expressions/neutral.png`, `smile.png`, `frown.png`, `surprise.png`, `thinking.png`, `blink.png` — 700x700 close-ups.
- Animation test: `renders/terry-wave0001-0048.mp4` — 48 frames, 640x480, 24 fps (2 seconds).
- three.ws screenshots: `screenshots/viewer-idle.png`, `screenshots/speaking-neutral.png`, `speaking-joy.png`, `speaking-thinking.png`, `speaking-concern-sad.png` — 1280x900.
- The renders are Workbench viewport renders with solid PBR materials, not photorealistic textures. They demonstrate the character, outfit, proportions, face controls and animation; artist texturing/look-dev remains a production step.

## 7. Licensing and commercial-use status

### three.ws

Authoritative terms reviewed (`three.ws/legal/tos`):

- Section 5 — Your Content: the user retains ownership of 3D models and other content uploaded. Uploading grants three.ws a licence to store, display and deliver the content to operate the Service.
- Section 6 — AI-Generated Content: output may be inaccurate, incomplete or similar to output for others; no warranty of originality, accuracy or fitness. The section does not state who owns generated output or whether commercial use is allowed.
- Section 4 separately restricts reselling, sublicensing or commercially exploiting the Service beyond what is expressly permitted.
- three.ws's own AEO findings confirm the gap for generated models: Section 6 never states ownership or commercial-use rights; uploads are covered by Section 5.

Terry is an original Blender upload, so Section 5 ownership applies to the uploaded asset. However, commercial deployment of the character in a NORTH product is **not cleared** until three.ws confirms in writing the service/platform commercial terms, any restrictions on sublicensing/derivatives, data retention, and the treatment of any AI-generated elements. A clarification request was drafted; no reply has been obtained. Do not deploy commercially before that reply.

### AssetMonkey

- Commercial use is included on every plan; AssetMonkey claims no ownership of what you make.
- Free-plan models are public/community and may be used by anyone, including commercially; private models require a paid plan. The free plan is “Shared in Community”; Starter/Pro/Max include private models.
- AI output is not guaranteed unique; the terms prohibit using outputs to train/fine-tune a general-purpose AI model.
- The public peasant sample was not used as Terry and no persona was created from it. No AssetMonkey credits were purchased and no paid access was requested.

### Model Monkey

Paid token credits only (£14/100); no free generation. Not used.

### Base mesh

Official Human Base Meshes bundle. See `source/BASE_MESH_ATTRIBUTION.txt`. The demo page says CC0; the developer docs mention CC-BY-SA 4.0. Verify before commercial distribution.

### Constraints observed

No paid subscriptions, credits, services or purchases. No API keys were requested, stored in chat, or exposed. No application code was changed, nothing was integrated into NORTH, and no commits/pushes were made.

## 8. Limitations and risks

- Thinking/concern gestures are mismatched (`facepalm`, `defeated`) and `concern` is not an allowed emotion. The gesture library needs custom/blended teaching gestures for production.
- No baked visemes; three.ws performs runtime text-timed lip-sync. The GLB morph targets support facial expression/blink, but the runtime may not use them for lip-sync.
- The eyes/sclera/iris/pupils are separate objects; blink shape keys are on the head mesh. Blink may be subtle or require eyelid objects in a future pass.
- Materials are solid PBR colors with no textures; renders are Workbench viewport renders, not photoreal. Texturing, look-dev and final facial polish remain.
- The turnaround is a T-pose; the Wave MP4 demonstrates one animation. Final performance/posing and gesture blending need review.
- The temporary upload URL expires; the durable asset is the three.ws CDN GLB (byte-identical).
- Commercial deployment is blocked pending written three.ws clarification.

## 9. Recommended next steps

1. Send the three.ws written-clarification request and wait for a reply before any commercial deployment.
2. Replace/extend the thinking/concern gestures with teacher-appropriate motion, or use neutral plus custom blends; verify lip-sync on the final texture/rig pass.
3. Add textures/look-dev and finalize the face/eyes/blink pass; re-export, re-validate and re-import.
4. Have the founder review the original Terry identity, proportions and outfit against the approved direction.
5. Only after commercial rights and final visual approval: request founder approval for NORTH integration. No integration or commit/push now.