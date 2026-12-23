/*
  Guest photo uploads → your Google Drive folder
  ===============================================
  The invite is a static website, so it can't write to Google Drive by itself.
  This tiny script runs under YOUR Google account and saves each photo a guest
  sends into the folder below. Guests don't need to sign in.

  One-time setup (5 minutes):
  1. Open https://script.google.com → New project.
  2. Delete what's there and paste this whole file. Save (name it "Wedding uploads").
  3. Deploy → New deployment → ⚙ Select type → Web app
       Description:      Wedding uploads
       Execute as:       Me
       Who has access:   Anyone
     → Deploy → Authorize access (choose your account → Advanced → Go to project → Allow).
  4. Copy the "Web app URL" (ends with /exec) and paste it into config.js:
       ALBUM.uploadScriptUrl: "https://script.google.com/macros/s/XXXX/exec"
  5. Push to GitHub / redeploy Vercel. Done.

  If you change this file later: Deploy → Manage deployments → ✏ Edit →
  Version: New version → Deploy (the URL stays the same).
*/

// The folder from your link: drive.google.com/drive/folders/<THIS PART>
const FOLDER_ID = "17tswMALIZN2jvvIcCxxCaDwyL2MwDI_c";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const bytes = Utilities.base64Decode(data.file);
    const name = String(data.name || "photo").replace(/[\\/:*?"<>|]/g, "_").slice(0, 180);
    const blob = Utilities.newBlob(bytes, data.type || "application/octet-stream", name);
    const file = DriveApp.getFolderById(FOLDER_ID).createFile(blob);
    return json({ ok: true, id: file.getId() });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

// Open the Web app URL in a browser to check it's alive: should show {"ok":true}
function doGet() {
  return json({ ok: true });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
