export const ENCODINGS = ["UTF-8", "UTF-8 with BOM", "UTF-16 LE"];

export const withEol = (text, eol) => text.replace(/\r?\n/g, eol === "CRLF" ? "\r\n" : "\n");

export function encodeText(text, encoding) {
  if (encoding === "UTF-16 LE") {
    const bytes = new Uint8Array(2 + text.length * 2);
    const view = new DataView(bytes.buffer);
    view.setUint16(0, 0xfeff, true);
    for (let i = 0; i < text.length; i += 1) view.setUint16(2 + i * 2, text.charCodeAt(i), true);
    return bytes;
  }
  const body = new TextEncoder().encode(text);
  if (encoding !== "UTF-8 with BOM") return body;
  const bytes = new Uint8Array(3 + body.length);
  bytes.set([0xef, 0xbb, 0xbf]);
  bytes.set(body, 3);
  return bytes;
}
