#!/usr/bin/env python3
import os, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
files = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in {"qa", "files"}]
    for name in filenames:
        path = Path(dirpath) / name
        if name in {"engine.js", "lesson.js"}:
            continue
        files.append(path.relative_to(ROOT).as_posix())
files = sorted(files)
manifest = ['<?xml version="1.0" encoding="UTF-8"?>',
'<manifest identifier="certcia_p1_m2_el2_picture_instructions" version="1.0"',
'  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"',
'  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"',
'  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
'  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">',
'  <metadata>',
'    <schema>ADL SCORM</schema>',
'    <schemaversion>1.2</schemaversion>',
'  </metadata>',
'  <organizations default="ORG-1">',
'    <organization identifier="ORG-1">',
'      <title>Picture Instructions: Follow, Find the Gap, Fix (P1 Module 2 EL2)</title>',
'      <item identifier="ITEM-1" identifierref="RES-1" isvisible="true">',
'        <title>Picture Instructions: Follow, Find the Gap, Fix</title>',
'      </item>',
'    </organization>',
'  </organizations>',
'  <resources>',
'    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="index.html">']
for f in files:
    if f == "imsmanifest.xml":
        continue
    manifest.append(f'      <file href="{f}"/>')
manifest += ['    </resource>', '  </resources>', '</manifest>', '']
(ROOT / "imsmanifest.xml").write_text("\n".join(manifest))
out = ROOT / "files" / "PictureInstructions_EL2_v2_SCORM12.zip"
out.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(ROOT / "imsmanifest.xml", "imsmanifest.xml")
    for f in files:
        if f != "imsmanifest.xml":
            z.write(ROOT / f, f)
print(out, "files", len(files) + 1)
