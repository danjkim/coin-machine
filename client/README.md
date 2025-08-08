# CoinMachine API Client

A TypeScript React client for testing the CoinMachine Express server APIs.

## Features

- ✅ **TypeScript** - Full type safety
- ✅ **React** - Modern React with hooks
- ✅ **Vite** - Fast development and build
- ✅ **Beautiful UI** - Modern, responsive design
- ✅ **Real-time API testing** - Test all server endpoints
- ✅ **Error handling** - Proper error display
- ✅ **Loading states** - Visual feedback during requests

## Prerequisites

Make sure the Express server is running on `http://localhost:3000` before using this client.

## Installation

1. Install dependencies:
```bash
npm install
```

## Development

Start the development server:
```bash
npm run dev
```

The client will be available at `http://localhost:5173` (or the next available port).

## Available API Tests

### 1. Server Status
- **Endpoint:** `GET /api/status`
- **Button:** "Get Server Status"
- **Description:** Tests the server health and status

### 2. Say Hello
- **Endpoint:** `GET /api/hello?name=YourName`
- **Button:** "Say Hello"
- **Input:** Optional name field
- **Description:** Tests the hello endpoint with optional name parameter

### 3. Echo Data
- **Endpoint:** `POST /api/echo`
- **Button:** "Echo Data"
- **Input:** JSON textarea with sample data
- **Description:** Tests the POST endpoint by sending JSON data

### 4. Server Info
- **Endpoint:** `GET /`
- **Button:** "Get Server Info"
- **Description:** Tests the root endpoint for server information

## Features

### Real-time Response Display
- All API responses are displayed in a formatted JSON view
- Syntax highlighting for better readability
- Error messages are clearly displayed

### Input Validation
- JSON validation for the echo endpoint
- Proper error handling for invalid inputs
- User-friendly error messages

### Loading States
- Visual loading indicators during API calls
- Disabled buttons during requests
- Smooth animations and transitions

### Responsive Design
- Works on desktop and mobile devices
- Clean, modern UI with gradient backgrounds
- Hover effects and smooth transitions

## Project Structure

```
client/
├── src/
│   ├── components/
│   │   ├── ApiClient.tsx      # Main API client component
│   │   └── ApiClient.css      # Component styles
│   ├── services/
│   │   └── api.ts            # API service layer
│   ├── types/
│   │   └── api.ts            # TypeScript interfaces
│   ├── App.tsx               # Main app component
│   └── main.tsx              # App entry point
├── package.json
└── README.md
```

## Building for Production

```bash
npm run build
```

This will create a `dist` folder with the optimized production build.

## Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **CSS3** - Modern styling with gradients and animations
- **Fetch API** - HTTP requests

## Troubleshooting

### Server Connection Issues
If you see connection errors:
1. Make sure the Express server is running on port 3000
2. Check that CORS is enabled on the server
3. Verify the API endpoints are accessible via curl

### Build Issues
If you encounter build errors:
1. Run `npm install` to ensure all dependencies are installed
2. Check that TypeScript is properly configured
3. Verify all import paths are correct

## License

MIT
