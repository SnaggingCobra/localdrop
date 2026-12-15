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

The sender can click **End sharing session**. This deletes all uploaded files
and closes the session.

## Common Commands

```bash
npm run dev             # Start LocalDrop
npm run build           # Build the project
npm --prefix client run lint
npm --prefix server run typecheck
```

## Important Notes

- LocalDrop uses your local network, not the internet.
- Files are stored temporarily on the server computer.
- Restarting the server ends active sessions.
- Use LocalDrop only on a trusted network.
