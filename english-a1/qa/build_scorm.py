#!/usr/bin/env python3
import json, os, zipfile, hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
cfg = json.loads((ROOT / "config.json").read_text())
title = cfg["courseName"] + ": Hello! Nice to meet you"

files = []
for dirpath, _, filenames in os.walk(ROOT):
    rel_dir = os.path.relpath(dirpath, ROOT)
    if rel_dir.startswith("qa") or rel_dir.startswith("trainer") or rel_dir.startswith("overview"):
        continue
    for name in filenames:
        if name.endswith(".zip") or name == "imsmanifest.xml":
            continue
        rel = name if rel_dir == "." else os.path.join(rel_dir, name)
        files.append(rel.replace("\\", "/"))
files.sort()

file_xml = "\n".join(f'      <file href="{f}"/>' for f in files)
manifest = f'''<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="english_a1_hello" version="1.0"
  xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2"
  xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="ORG-1">
    <organization identifier="ORG-1">
      <title>{title}</title>
      <item identifier="ITEM-1" identifierref="RES-1" isvisible="true">
        <title>{title}</title>
        <adlcp:masteryscore>80</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="index.html">
      <file href="index.html"/>
{file_xml}
    </resource>
  </resources>
</manifest>
'''
(ROOT / "imsmanifest.xml").write_text(manifest)

zip_path = ROOT / "english-a1-scorm12.zip"
if zip_path.exists():
    zip_path.unlink()
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(ROOT / "imsmanifest.xml", "imsmanifest.xml")
    for f in files:
        z.write(ROOT / f, f)
print("files", len(files), "zip", zip_path, "bytes", zip_path.stat().st_size)
missing = [f for f in files if not (ROOT / f).exists()]
print("missing", missing)
