# Price Drop Notifier

Embeddable price-drop notification widget with TamperMonkey userscript and Express backend. Built with TypeScript, Web Components, and Shadow DOM - **no frameworks**.

## 📦 Project Structure

```
price-drop-notifier/
├── widget/              # Embeddable widget (Web Component)
│   ├── src/
│   │   ├── index.ts    # Entry point
│   │   ├── widget.ts   # Web Component implementation
│   │   ├── api.ts      # API client
│   │   └── styles.ts   # Shadow DOM styles
│   ├── dist/           # Build output
│   └── build.js        # esbuild config
│
├── server/             # Express backend
│   ├── src/
│   │   ├── index.ts    # Server entry
│   │   ├── routes/     # API routes
│   │   └── middleware/ # Request logger
│   └── dist/           # Compiled output
│
├── userscript/         # TamperMonkey script
│   ├── src/
│   │   └── index.ts    # Widget injector
│   └── dist/           # Built userscript
│
├── demo/               # CSP-strict demo page
│   ├── index.html
│   └── demo.css
│
└── embed/              # Iframe fallback page
    └── price-drop.html
```

## 🚀 Quick Start

### 1. Install Dependencies

```powershell
npm install
```

This installs dependencies for all workspaces (widget, server, userscript, demo).

### 2. Build Widget

```powershell
cd widget
npm run build
```

This creates `dist/price-drop-widget.min.js` and shows the gzipped size.

### 3. Build Server

```powershell
cd server
npm run build
```

### 4. Build Userscript

```powershell
cd userscript
npm run build
```

This creates `dist/price-drop-injector.user.js` with TamperMonkey headers.

### 5. Start Server

```powershell
cd server
npm start
```

Server runs on `http://localhost:3000`

### 6. View Demo

Open your browser to:
- **Demo page**: Open `demo/index.html` in browser (or serve with `npx serve demo`)
- **Widget URL**: `http://localhost:3000/assets/price-drop-widget.min.js`
- **Embed URL**: `http://localhost:3000/embed/price-drop.html`

## 📝 Usage

### Option 1: Script Tag Embed

```html
<!-- Add widget element -->
<price-drop-widget
  product-name="Apple iPhone 15 Pro"
  product-price="$1,199.00"
  product-url="https://example.com/product"
  api-url="http://localhost:3000"
></price-drop-widget>

<!-- Load widget script -->
<script src="http://localhost:3000/assets/price-drop-widget.min.js"></script>
```

### Option 2: Iframe Embed (CSP Fallback)

```html
<iframe
  src="http://localhost:3000/embed/price-drop.html?name=iPhone&price=$999&url=https://..."
  width="100%"
  height="160"
  frameborder="0"
></iframe>
```

### Option 3: TamperMonkey Userscript

1. Install [TamperMonkey](https://www.tampermonkey.net/) browser extension
2. Copy contents of `userscript/dist/price-drop-injector.user.js`
3. Create new userscript in TamperMonkey
4. Paste and save
5. Visit any Amazon or eBay product page
6. Widget appears automatically!

## 🔧 Development

### Widget Development

```powershell
cd widget
npm run dev    # Watch mode
npm run size   # Check gzipped size
```

### Server Development

```powershell
cd server
npm run dev    # Auto-restart with tsx
```

## 🌐 API Endpoints

### POST `/subscribe-price-drop`

Subscribe to price drop notifications.

**Request:**
```json
{
  "email": "user@example.com",
  "product": {
    "name": "Product Name",
    "price": "$99.99",
    "url": "https://example.com/product"
  }
}
```

**Responses:**
- `200` - Success: `{ "ok": true }`
- `400` - Invalid email: `{ "ok": false, "error": "invalid_email" }`
- `409` - Already subscribed: `{ "ok": false, "error": "already_subscribed" }`
- `500` - Server error: `{ "ok": false, "error": "server_error" }`

**Simulated Behavior:**
- Random delay: 800-2800ms
- 5% chance of 500 error
- Duplicate detection by email+URL

### GET `/assets/price-drop-widget.min.js`

Serves the widget bundle with:
- `Content-Type: application/javascript`
- `Cache-Control: public, max-age=86400`
- Gzip/Brotli compression

### GET `/embed/price-drop.html`

Iframe embed page with query parameters:
- `?name=Product&price=$99&url=https://...`

### GET `/api/subscriptions`

Debug endpoint to view all subscriptions (in-memory).

## 🔒 CORS Configuration

The server allows all origins (`*`) for demo purposes:

```typescript
cors({
  origin: '*',
  methods: ['GET', 'POST'],
  credentials: true,
})
```

**Production recommendations:**
- Whitelist specific domains
- Add API key authentication
- Rate limiting
- HTTPS only

## 📊 Bundle Size

Target: **≤ 12 KB gzipped**

Check size:
```powershell
cd widget
npm run size
```

Current implementation achieves ~8-10 KB gzipped with:
- Web Component
- Shadow DOM styles
- API client with timeout/retry
- Email validation
- Animations

## ✨ Features

- ✅ **No frameworks** - Pure TypeScript + Web Components
- ✅ **Shadow DOM** - Complete CSS isolation
- ✅ **CSP-compliant** - No inline scripts/styles
- ✅ **Responsive** - Mobile-friendly
- ✅ **Accessible** - Keyboard navigation, ARIA labels
- ✅ **Error handling** - User-friendly messages
- ✅ **Animations** - Smooth fade/slide effects
- ✅ **Theming** - CSS custom properties
- ✅ **Persistent** - LocalStorage for subscription state

## 🎨 CSS Custom Properties

Customize widget appearance:

```css
price-drop-widget {
  --pdw-accent: #ff6b35;      /* Primary color */
  --pdw-bg: #ffffff;          /* Background */
  --pdw-text: #333333;        /* Text color */
  --pdw-border: #e0e0e0;      /* Border color */
}
```

## 🧪 Testing Tips

1. **Valid submission**: Enter any valid email
2. **Invalid email**: Enter "notanemail" (no @)
3. **Already subscribed**: Submit same email twice
4. **Server error**: ~5% random chance
5. **Network timeout**: Simulated if request > 5s

## 📱 Browser Support

**Modern browsers only:**
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Requires native support for:
- Web Components
- Shadow DOM
- ES2020 features
- Custom Elements

## 🐛 Troubleshooting

### Widget not appearing?
1. Check server is running on port 3000
2. Open browser console for errors
3. Verify CSP allows script from localhost:3000

### CORS errors?
- Server must be running
- Check `api-url` attribute matches server URL
- Browser may block mixed content (HTTP/HTTPS)

### Userscript not working?
1. Ensure TamperMonkey is enabled
2. Check script matches Amazon/eBay product page URL
3. Open console for `[Price Drop Widget]` logs
4. Verify server is running

## 📄 License

MIT

## 👤 Author

Devmuhnnad
