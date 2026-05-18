# Changelog

## 0.4.0

- Keep the button text fixed as `Answer` in both expanded and collapsed states.
- Move collapsed answer context out of the button and into a quiet one-line preview below it.
- Use the main answer's first line as the collapsed preview text.
- Keep the button position stable while the preview appears and disappears.

## 0.3.0

- Align the `Answer` button more closely with the user question bubble.
- Keep the button visually quiet until the related question or button is hovered.
- Show collapsed-state hints such as `Answer · 2 parts` and `Answer · long`.
- Preserve right-edge alignment when collapsed hints make the button wider.

## 0.2.0

- Group consecutive assistant message parts under the same user question.
- Use one `Answer` button per user question.
- Collapse and expand all answer parts for a question together.
- Clean up duplicate controls created by older per-answer behavior.

## 0.1.1

- Remove direct Chrome storage API usage to avoid invalidated extension context errors.
- Store collapsed state in browser local storage instead.
- Remove the `storage` permission from the extension manifest.

## 0.1.0

- Initial GitHub release.
- Add per-answer collapse and expand controls on ChatGPT web.
- Persist collapsed state with browser local storage.
- Repair missing controls after ChatGPT re-renders messages while scrolling.
- Avoid re-inserting controls while they are already positioned between a question and answer.
- Support `chatgpt.com` and `chat.openai.com`.
