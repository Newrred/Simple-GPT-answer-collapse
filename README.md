<p align="center">
  <img src="icons/icon128.png" width="96" height="96" alt="ChatGPT Answer Collapse logo">
</p>

# Simple GPT Answer Collapse

English | [한국어](README.ko.md)

A lightweight Chrome extension that lets you collapse and expand ChatGPT answers by question.

You can download it from GitHub and install it directly as an unpacked extension.

## Features

- Adds an `Answer` button for each user question.
- Shows a first-line preview of the main answer even when the answer is collapsed.
- Keeps the collapsed state for each question after refresh.

## Screenshots

| Expanded | Collapsed |
| --- | --- |
| <img src="screenshots/demo-expanded.png" width="420" alt="Expanded answer"> | <img src="screenshots/demo-collapsed.png" width="420" alt="Collapsed answer"> |




## Supported Sites

- `https://chatgpt.com/*`
- `https://chat.openai.com/*`

## Install From GitHub

### Option 1. Download ZIP

1. Click the `Code` button on the GitHub repository.
2. Select `Download ZIP`.
3. Extract the ZIP file to any location.
4. Open `chrome://extensions` in Chrome.
5. Turn on `Developer mode` in the top-right corner.
6. Click `Load unpacked`.
7. Select the extracted folder.
8. Refresh `https://chatgpt.com`.

## Usage

Click the `Answer` button shown below a ChatGPT user question to collapse or expand only the related answer.

- `Answer`: hides the answer body

## Update

After downloading a new version from GitHub or running `git pull`:

1. Go to `chrome://extensions`.
2. Click the reload button on the `ChatGPT Answer Collapse` card.
3. Refresh the ChatGPT tab.

## Project Structure

```txt
chatgpt-answer-collapse/
  icons/
    icon16.png
    icon32.png
    icon48.png
    icon128.png
  content.js
  manifest.json
  styles.css
  README.md
  README.ko.md
  PRIVACY.md
  CHANGELOG.md
  LICENSE
```

## Development

To test after making changes:

1. Reload the extension from `chrome://extensions`.
2. Refresh the ChatGPT tab.
3. Check that the `Answer` button works correctly.

If you want to create a ZIP package for upload, run the command below in PowerShell.

```powershell
Compress-Archive `
  -Path .\icons, .\content.js, .\manifest.json, .\styles.css, .\README.md, .\README.ko.md, .\PRIVACY.md, .\CHANGELOG.md, .\LICENSE `
  -DestinationPath ..\chatgpt-answer-collapse.zip `
  -Force
```

The `manifest.json` file must be directly at the top level inside the ZIP file.

## Privacy

This extension does not send your conversations to any external server.

Permissions used:

- `storage`: used to store each answer's collapsed/expanded state in your browser.

See [PRIVACY.md](PRIVACY.md) for details.

## Limitations

If ChatGPT significantly changes its internal HTML structure, the button may stop appearing or behave differently. In that case, the DOM detection logic in `content.js` needs to be updated.

## License

MIT License. See [LICENSE](LICENSE) for details.
