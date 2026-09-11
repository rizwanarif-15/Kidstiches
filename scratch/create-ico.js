import fs from "fs";
import path from "path";

const pngPath = path.resolve("public/logo.png");
const icoPath = path.resolve("public/favicon.ico");

const pngBuffer = fs.readFileSync(pngPath);

// ICO Header: 6 bytes
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // icon type (1)
header.writeUInt16LE(1, 4); // number of images (1)

// Directory Entry: 16 bytes
const entry = Buffer.alloc(16);
entry.writeUInt8(0, 0); // width: 0 means 256 or auto
entry.writeUInt8(0, 1); // height: 0 means 256 or auto
entry.writeUInt8(0, 2); // color count
entry.writeUInt8(0, 3); // reserved
entry.writeUInt16LE(1, 4); // color planes
entry.writeUInt16LE(32, 6); // bpp
entry.writeUInt32LE(pngBuffer.length, 8); // size of image data
entry.writeUInt32LE(22, 12); // offset of image data (6 + 16 = 22)

const icoBuffer = Buffer.concat([header, entry, pngBuffer]);
fs.writeFileSync(icoPath, icoBuffer);
console.log("Successfully generated valid favicon.ico wrapping logo PNG. Total size:", icoBuffer.length);
