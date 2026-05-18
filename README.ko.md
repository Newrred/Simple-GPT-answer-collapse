<p align="center">
  <img src="icons/icon128.png" width="96" height="96" alt="ChatGPT Answer Collapse logo">
</p>

# Simple GPT Answer Collapse

[English](README.md) | 한국어

ChatGPT 웹에서 각 답변을 질문별로 접고 펼칠 수 있게 해주는 가벼운 Chrome 확장 프로그램입니다.

GitHub에서 내려받아 `압축해제된 확장 프로그램`으로 직접 설치해서 사용할 수 있습니다.

## Features

- 사용자 질문마다 `Answer` 버튼을 추가합니다.
- 접힌 상태에서도 메인 답변의 첫 줄 미리보기를 보여줍니다.
- 새로고침 후에도 질문별 접힘 상태를 유지합니다.

## Screenshots

| 펼친 상태 | 접은 상태 |
| --- | --- |
| <img src="screenshots/demo-expanded.png" width="420" alt="답변을 펼친 상태"> | <img src="screenshots/demo-collapsed.png" width="420" alt="답변을 접은 상태"> |

## Supported Sites

- `https://chatgpt.com/*`
- `https://chat.openai.com/*`

## Install From GitHub

### Option 1. Download ZIP

1. GitHub 저장소에서 `Code` 버튼을 누릅니다.
2. `Download ZIP`을 선택합니다.
3. ZIP 파일을 원하는 위치에 압축 해제합니다.
4. Chrome 주소창에서 `chrome://extensions`로 이동합니다.
5. 오른쪽 위 `개발자 모드`를 켭니다.
6. `압축해제된 확장 프로그램을 로드`를 누릅니다.
7. 압축 해제한 폴더를 선택합니다.
8. `https://chatgpt.com`을 새로고침합니다.

## Usage

ChatGPT 사용자 질문 하단에 표시되는 Answer 버튼을 누르면 해당 답변만 접거나 펼칠 수 있습니다.

- `answer`: 답변 본문 숨김

## Update

GitHub에서 새 버전을 내려받거나 `git pull`을 실행한 뒤:

1. `chrome://extensions`로 이동합니다.
2. `ChatGPT Answer Collapse` 카드의 새로고침 버튼을 누릅니다.
3. ChatGPT 탭도 새로고침합니다.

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

수정 후 테스트할 때는:

1. `chrome://extensions`에서 확장을 새로고침합니다.
2. ChatGPT 탭을 새로고침합니다.
3. `Answer` 버튼이 정상 동작하는지 확인합니다.

업로드용 ZIP을 만들고 싶다면 PowerShell에서 아래 명령을 실행합니다.

```powershell
Compress-Archive `
  -Path .\icons, .\content.js, .\manifest.json, .\styles.css, .\README.md, .\README.ko.md, .\PRIVACY.md, .\CHANGELOG.md, .\LICENSE `
  -DestinationPath ..\chatgpt-answer-collapse.zip `
  -Force
```

ZIP 파일 안의 최상위에 `manifest.json`이 바로 있어야 합니다.

## Privacy

이 확장은 사용자의 대화 내용을 외부 서버로 전송하지 않습니다.

사용하는 권한:

- `storage`: 답변별 접힘/펼침 상태를 사용자의 브라우저에 저장하기 위해 사용합니다.

자세한 내용은 [PRIVACY.md](PRIVACY.md)를 확인하세요.

## Limitations

ChatGPT 웹의 내부 HTML 구조가 크게 바뀌면 버튼이 보이지 않거나 동작이 달라질 수 있습니다. 그런 경우 `content.js`의 DOM 탐색 로직을 업데이트해야 합니다.

## License

MIT License. 자세한 내용은 [LICENSE](LICENSE)를 확인하세요.
