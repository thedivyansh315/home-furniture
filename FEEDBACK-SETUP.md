# Client Feedback & Rating — Free Cloud Sync Setup (Google Sheets)

Aapki website par client feedback form (`feedback.html`) aur live reviews section (`index.html#reviews`) ready hai.
Kyunki yeh ek static website hai, agar aap chahte hain ki **aap kisi bhi client ko link bhejein aur uska review + rating + email + photo sabhi visitors ko website par dikhe**, toh 2 minute me yeh free Google Sheet connect karein:

## Step 1: Google Sheet Banayein
1. [sheets.google.com](https://sheets.google.com) par ek nayi sheet banayein (naam rakhein: `HD Furniture Reviews`).
2. Pehli row (Header row) me yeh exact column names likhein (`A1` se `I1`):
   `id` | `name` | `email` | `city` | `work` | `rating` | `message` | `photo` | `createdAt` | `approved`
   *(Column `J1` me `approved` likhein)*

## Step 2: Apps Script Paste Karein
1. Sheet me upar **Extensions → Apps Script** kholein.
2. Purana code hata kar yeh code paste karein:

```javascript
const SHEET_NAME = 'Sheet1'; // Agar tab ka naam alag ho toh yahan badlein

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) {
    return ContentService.createTextOutput(JSON.stringify({ reviews: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const headers = rows[0];
  const reviews = [];
  for (let i = 1; i < rows.length; i++) {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = rows[i][idx]; });
    const approved = String(obj.approved || 'YES').toUpperCase();
    if (approved === 'YES' && obj.name && obj.message) {
      reviews.push(obj);
    }
  }
  return ContentService.createTextOutput(JSON.stringify({ reviews }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const body = JSON.parse(e.postData.contents);
  sheet.appendRow([
    body.id || ('rev_' + Date.now()),
    body.name || '',
    body.email || '',
    body.city || 'Himachal Pradesh',
    body.work || 'Custom Woodwork',
    Number(body.rating) || 5,
    body.message || '',
    body.photo || '',
    body.createdAt || new Date().toISOString(),
    'YES' // Agar aap review pehle check karke dikhana chahein toh yahan 'NO' kar sakte hain
  ]);
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

## Step 3: Deploy Karein
1. **Deploy → New deployment** par click karein.
2. Type select karein: **Web app**.
3. **Execute as:** `Me`
4. **Who has access:** `Anyone`
5. **Deploy** par click karke permission allow karein aur **Web app URL** copy kar lein.

## Step 4: Website Me URL Daalein
1. `feedback-config.js` kholein aur `apiUrl: ''` ke andar apni copied URL paste karein.
2. `push-website.bat` chala kar website push kar dein.

Ab jab bhi aap kisi customer ko `https://your-site.com/feedback.html` bhejenge, unka review, rating, email ID aur photo automatically Google Sheet me save hokar sabhi ko website par dikhega!
