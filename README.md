# LocalDrop

LocalDrop is a simple file transfering system in your own network
it lets you send files between devices on the same Wi-Fi or local network. You create a session, share a short 6-character code, and the other device can download the files right away.

###Live demo: https://localdrop-cyan.vercel.app/

## What You Need to run this tool

- Node.js 20 or newer
- npm
- Two devices on the same Wi-Fi or local network

## How to use

1. Install the dependencies:

```bash
npm install
npm --prefix client install
npm --prefix server install
```

2. Start the app:

```bash
npm run dev
```

3. Open it in your browser:

```text
http://localhost:3000
```
4. or use
https://localdrop-cyan.vercel.app/

## How to use

 ###Send files

1. Click Create sharing session.
2. Copy the 6-character code.
3. Share that code with the other device.
4. Drag and drop your files, or pick them from your device.

Each file can be up to 100 MB.

### Receiving files

1. Open LocalDrop on the other device.
2. Type in the 6-character code.
3. Click **Join Session**.
4. Click **Download** next to any file.

### Opening it on another device

To open LocalDrop from a phone or another computer, find the local IP address of the computer running the server, then visit:
https://localdrop-cyan.vercel.app/
or

```
http://YOUR-IP-ADDRESS:3000
```

For example:

```text
http://192.168.1.20:3000
```

Make sure both devices are on the same network.

### Ending a session

Click End sharing session when you are done. This closes the session and deletes all uploaded files from the server.

## Useful Commands

```bash
npm run dev                   # Run client and server together
npm run build                 # Build the project
npm --prefix client run lint  # Run frontend linter
npm --prefix server run typecheck # Check backend TypeScript types
```

## Challenges I Faced
- Connecting the frontend and backend: Getting the React app to talk to the Express server properly—especially handling CORS and making sure it worked both locally and after deploying to Vercel and Render.
- File uploads and downloads: Dealing with FormData, file size limits, and streaming files back to the receiver without breaking filenames or corrupting the download.
- Session handling: Keeping track of who is the sender and who is the receiver using a 6-character code and tokens, and making sure the receiver's file list updates automatically.

## AI Usage

I used AI in several parts of this project—mainly for the backend, connecting the frontend to the backend, and writing some of the trickier code that I didn't fully understand at the time. I used it to help debug issues, structure the API, and get things working faster.

## Conclusion / Precaution

- Files are stored temporarily on the computer running the server.
- Restarting the server clears all active sessions.
- Only use LocalDrop on networks you trust.
