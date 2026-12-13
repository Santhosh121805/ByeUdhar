# ByeUdhaar soundbox voice test

From inside the `frontend` folder, serve the plain test page:

```powershell
python -m http.server 5500
```

Open `http://127.0.0.1:5500/voice-test.html` in Chrome or Edge. Click any
button once to unlock browser audio, then select a language and try the event
buttons. The live demo also needs the backend running at
`http://127.0.0.1:8000`.

Hindi speech depends on the voices installed on the device. Windows and Chrome
or Edge usually have a Hindi voice; if one is unavailable, the page still shows
the spoken message as a caption.
