(function () {
  const ENHANCED_ATTR = "data-cgc-enhanced";
  const CONTROL_KEY_ATTR = "data-cgc-answer-key";
  const COLLAPSED_CLASS = "cgc-collapsed";
  const CONTROL_CLASS = "cgc-answer-control";
  const BUTTON_CLASS = "cgc-toggle-button";
  const PREVIEW_CLASS = "cgc-answer-preview";
  const STORAGE_PREFIX = "cgc:v1:";
  const memoryStorage = new Map();
  const questionHoverBindings = new WeakMap();
  const labels = {
    answer: "Answer"
  };

  const getFallbackValue = (key) => {
    try {
      return localStorage.getItem(key) === "true";
    } catch {
      return Boolean(memoryStorage.get(key));
    }
  };

  const setFallbackValue = (key, value) => {
    memoryStorage.set(key, Boolean(value));

    try {
      localStorage.setItem(key, String(Boolean(value)));
    } catch {
      // localStorage can be unavailable in some test frames or privacy modes.
    }
  };

  const storage = {
    async get(key) {
      return getFallbackValue(key);
    },
    async set(key, value) {
      setFallbackValue(key, value);
    }
  };

  const debounce = (callback, wait) => {
    let timer = 0;
    return () => {
      clearTimeout(timer);
      timer = setTimeout(callback, wait);
    };
  };

  const hashText = (text) => {
    let hash = 5381;
    for (let index = 0; index < text.length; index += 1) {
      hash = ((hash << 5) + hash) ^ text.charCodeAt(index);
    }

    return (hash >>> 0).toString(36);
  };

  const getConversationKey = () => {
    const path = location.pathname.replace(/\/+$/, "") || "/";
    return `${STORAGE_PREFIX}${location.hostname}${path}`;
  };

  const getMessageText = (message) => {
    const clone = message.cloneNode(true);
    clone.querySelectorAll(`.${CONTROL_CLASS}`).forEach((control) => {
      control.remove();
    });

    return clone.textContent.replace(/\s+/g, " ").trim();
  };

  const getStableMessageId = (message) => {
    const candidates = [
      message,
      message.closest("[data-message-id]"),
      message.closest("[data-turn-id]")
    ].filter(Boolean);
    const attributes = ["data-message-id", "data-turn-id"];

    for (const candidate of candidates) {
      for (const attribute of attributes) {
        const value = candidate.getAttribute(attribute);

        if (value) {
          return value;
        }
      }
    }

    return "";
  };

  const getConversationMessages = () => {
    return Array.from(document.querySelectorAll("[data-message-author-role]")).filter((message) => {
      const role = message.getAttribute("data-message-author-role");
      return role === "user" || role === "assistant";
    });
  };

  const getConversationGroups = () => {
    const groups = [];
    let currentGroup = null;

    getConversationMessages().forEach((message) => {
      const role = message.getAttribute("data-message-author-role");

      if (role === "user") {
        if (currentGroup?.assistantMessages.length) {
          groups.push(currentGroup);
        }

        currentGroup = {
          userMessage: message,
          assistantMessages: []
        };
        return;
      }

      if (!currentGroup) {
        currentGroup = {
          userMessage: null,
          assistantMessages: []
        };
      }

      currentGroup.assistantMessages.push(message);
    });

    if (currentGroup?.assistantMessages.length) {
      groups.push(currentGroup);
    }

    return groups;
  };

  const getGroupKey = (group) => {
    const userMessageId = group.userMessage ? getStableMessageId(group.userMessage) : "";

    if (userMessageId) {
      return `${getConversationKey()}:group-user:${hashText(userMessageId)}`;
    }

    if (group.userMessage) {
      return `${getConversationKey()}:group-question:${hashText(getMessageText(group.userMessage).slice(0, 500))}`;
    }

    const firstAssistant = group.assistantMessages[0];
    const firstAssistantId = firstAssistant ? getStableMessageId(firstAssistant) : "";

    if (firstAssistantId) {
      return `${getConversationKey()}:group-assistant:${hashText(firstAssistantId)}`;
    }

    return `${getConversationKey()}:group-fallback:${hashText(group.assistantMessages.map(getMessageText).join(" ").slice(0, 500))}`;
  };

  const getLegacyAnswerKey = (message, group) => {
    const assistants = Array.from(document.querySelectorAll('[data-message-author-role="assistant"]'));
    const answerIndex = assistants.indexOf(message);
    const questionText = group.userMessage ? getMessageText(group.userMessage).slice(0, 240) : "";
    const seed = `${answerIndex}:${questionText}`;

    return `${getConversationKey()}:answer:${hashText(seed)}`;
  };

  const getSingleAnswerKeys = (message, group) => {
    const keys = [];
    const messageId = getStableMessageId(message);

    if (messageId) {
      keys.push(`${getConversationKey()}:message:${hashText(messageId)}`);
    }

    const userMessageId = group.userMessage ? getStableMessageId(group.userMessage) : "";

    if (userMessageId) {
      keys.push(`${getConversationKey()}:question-message:${hashText(userMessageId)}`);
    }

    if (group.userMessage) {
      keys.push(`${getConversationKey()}:question:${hashText(getMessageText(group.userMessage).slice(0, 500))}`);
    } else {
      keys.push(`${getConversationKey()}:question:${hashText(getMessageText(message).slice(0, 500))}`);
    }

    keys.push(getLegacyAnswerKey(message, group));

    return keys;
  };

  const getGroupStorageKeys = (group) => {
    return Array.from(
      new Set([
        getGroupKey(group),
        ...group.assistantMessages.flatMap((message) => getSingleAnswerKeys(message, group))
      ])
    );
  };

  const getStoredCollapsed = async (group) => {
    for (const key of getGroupStorageKeys(group)) {
      if (await storage.get(key)) {
        return true;
      }
    }

    return false;
  };

  const applyCollapsedState = (group, control, collapsed) => {
    const button = control.querySelector(`.${BUTTON_CLASS}`);
    const icon = button?.querySelector(".cgc-toggle-icon");
    const label = button?.querySelector(".cgc-toggle-label");
    const preview = control.querySelector(`.${PREVIEW_CLASS}`);
    const previewText = getCollapsedPreview(group);

    group.assistantMessages.forEach((message) => {
      message.classList.toggle(COLLAPSED_CLASS, collapsed);
      message.setAttribute(ENHANCED_ATTR, "true");
      message.setAttribute(CONTROL_KEY_ATTR, getGroupKey(group));
    });

    if (icon) {
      icon.textContent = collapsed ? "▸" : "▾";
    }

    if (label) {
      label.textContent = labels.answer;
    }

    if (button) {
      button.setAttribute("aria-expanded", String(!collapsed));
      button.title = labels.answer;
      button.setAttribute("aria-label", collapsed ? "Expand answer" : "Collapse answer");
    }

    if (preview) {
      preview.hidden = !collapsed || !previewText;
      preview.textContent = collapsed ? previewText : "";
      preview.title = collapsed ? previewText : "";
    }
  };

  const getCollapsedPreview = (group) => {
    const mainAnswer = group.assistantMessages[group.assistantMessages.length - 1];

    if (!mainAnswer) {
      return "";
    }

    return getMessageText(mainAnswer).replace(/\s+/g, " ").trim().slice(0, 120);
  };

  const setCollapsed = async (group, control, collapsed) => {
    applyCollapsedState(group, control, collapsed);
    await Promise.all(getGroupStorageKeys(group).map((key) => storage.set(key, collapsed)));
  };

  const isGroupCollapsed = (group) => {
    return group.assistantMessages.every((message) => message.classList.contains(COLLAPSED_CLASS));
  };

  const bindControl = (group, control) => {
    const button = control.querySelector(`.${BUTTON_CLASS}`);

    if (!button) {
      return;
    }

    button.onclick = () => {
      setCollapsed(group, control, !isGroupCollapsed(group));
    };
  };

  const bindQuestionHover = (group, control) => {
    const { userMessage } = group;

    if (!userMessage) {
      return;
    }

    const existing = questionHoverBindings.get(userMessage);

    if (existing?.control === control) {
      return;
    }

    if (existing) {
      userMessage.removeEventListener("pointerenter", existing.onEnter);
      userMessage.removeEventListener("pointerleave", existing.onLeave);
      userMessage.removeEventListener("focusin", existing.onEnter);
      userMessage.removeEventListener("focusout", existing.onLeave);
    }

    const onEnter = () => control.classList.add("cgc-question-hover");
    const onLeave = () => control.classList.remove("cgc-question-hover");

    userMessage.addEventListener("pointerenter", onEnter);
    userMessage.addEventListener("pointerleave", onLeave);
    userMessage.addEventListener("focusin", onEnter);
    userMessage.addEventListener("focusout", onLeave);
    questionHoverBindings.set(userMessage, { control, onEnter, onLeave });
  };

  const createControl = () => {
    const control = document.createElement("div");
    control.className = CONTROL_CLASS;

    const button = document.createElement("button");
    button.className = BUTTON_CLASS;
    button.type = "button";

    const icon = document.createElement("span");
    icon.className = "cgc-toggle-icon";
    icon.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.className = "cgc-toggle-label";

    const preview = document.createElement("span");
    preview.className = PREVIEW_CLASS;
    preview.hidden = true;

    button.append(icon, label);
    control.append(button, preview);

    return control;
  };

  const isBefore = (firstNode, secondNode) => {
    return Boolean(firstNode.compareDocumentPosition(secondNode) & Node.DOCUMENT_POSITION_FOLLOWING);
  };

  const placeControlBelowQuestion = (group, control) => {
    const firstAssistantMessage = group.assistantMessages[0];

    if (group.userMessage) {
      if (control.isConnected && isBefore(group.userMessage, control) && isBefore(control, firstAssistantMessage)) {
        return;
      }

      group.userMessage.insertAdjacentElement("afterend", control);
      return;
    }

    if (firstAssistantMessage.previousElementSibling === control) {
      return;
    }

    firstAssistantMessage.insertAdjacentElement("beforebegin", control);
  };

  const getControlsByAnswerKey = (answerKey) => {
    return Array.from(document.querySelectorAll(`.${CONTROL_CLASS}`)).filter((control) => {
      return control.getAttribute(CONTROL_KEY_ATTR) === answerKey;
    });
  };

  const getControlsInsideGroup = (group) => {
    const firstAssistantMessage = group.assistantMessages[0];
    const lastAssistantMessage = group.assistantMessages[group.assistantMessages.length - 1];

    return Array.from(document.querySelectorAll(`.${CONTROL_CLASS}`)).filter((control) => {
      if (group.userMessage && isBefore(group.userMessage, control) && isBefore(control, firstAssistantMessage)) {
        return true;
      }

      return isBefore(firstAssistantMessage, control) && isBefore(control, lastAssistantMessage);
    });
  };

  const ensureControl = (group, groupKey) => {
    const controls = [
      ...getControlsByAnswerKey(groupKey),
      ...getControlsInsideGroup(group)
    ].filter((control, index, allControls) => allControls.indexOf(control) === index);
    const control = controls.shift() || createControl();

    controls.forEach((extraControl) => {
      extraControl.remove();
    });

    control.setAttribute(CONTROL_KEY_ATTR, groupKey);
    bindControl(group, control);
    bindQuestionHover(group, control);
    placeControlBelowQuestion(group, control);

    return control;
  };

  const enhanceGroup = async (group) => {
    const groupKey = getGroupKey(group);
    const control = ensureControl(group, groupKey);
    const collapsed = await getStoredCollapsed(group);

    applyCollapsedState(group, control, collapsed);
  };

  const enhanceAllAnswers = () => {
    getConversationGroups().forEach((group) => {
      enhanceGroup(group).catch(() => {
        // ChatGPT can detach/re-render messages while this async pass is running.
      });
    });
  };

  const scheduleEnhance = debounce(enhanceAllAnswers, 120);

  const observer = new MutationObserver(scheduleEnhance);

  const start = () => {
    enhanceAllAnswers();
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    document.addEventListener("scroll", scheduleEnhance, true);

    let lastLocation = location.href;
    setInterval(() => {
      if (location.href !== lastLocation) {
        lastLocation = location.href;
        scheduleEnhance();
      }
    }, 700);
    setInterval(scheduleEnhance, 3000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
