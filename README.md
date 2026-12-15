# LocalDrop

LocalDrop lets you send files between devices on the same Wi-Fi or local
network.

## What You Need

- Node.js 20 or newer
- npm
- Two devices on the same network

## Setup

Open a terminal in the project folder and run:

```bash
npm install
npm --prefix client install
npm --prefix server install
```

Then start LocalDrop:

```bash
npm run dev
```

Open this address in your browser:

```text
http://localhost:3000
```

## Send Files

1. Click **Create sharing session**.
2. Copy the six-character code.
3. Send the code to the receiving device.
4. Choose files or drag them into the upload area.

The maximum file size is 100 MB.

## Receive Files

1. Open LocalDrop on the receiving device.
2. Enter the six-character code.
3. Click **Join Session**.
4. Click **Download** when a file appears.

## Use It on Another Device

On the computer running LocalDrop, find its local IP address. Then open this
address on the other device:

```text
http://YOUR-IP-ADDRESS:3000
```

For example:

```text
http://192.168.1.20:3000
```

Both devices must be on the same network.

## Stop a Session

The sender can click End sharing session. This deletes all uploaded files
and closes the session.

## Common Commands

```bash
npm run dev             # Start LocalDrop
npm run build           # Build the project
npm --prefix client run lint
npm --prefix server run typecheck
```

## Deploy

### Backend on Render

1. Push the project to GitHub.
2. Create a new **Web Service** on Render.
3. Choose this repository. Render will use `render.yaml`.
4. Set `CLIENT_URL` to your Vercel website address, for example:

   ```text
   https://your-localdrop.vercel.app
   ```

5. Copy the Render service URL after deployment.

### Frontend on Vercel

1. Import the repository into Vercel.
2. Set the project root to `client`.
3. Add this environment variable:

   ```text
   VITE_API_URL=https://your-localdrop-api.onrender.com
   ```

4. Deploy the frontend.

The frontend uses the local API automatically when `VITE_API_URL` is not set,
so local development continues to work without an environment file.

## Important Notes

- LocalDrop uses your local network, not the internet.
- Files are stored temporarily on the server computer.
- Restarting the server ends active sessions.
- Use LocalDrop only on a trusted network.
