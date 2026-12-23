# Chat with an AI provider

Open **Chat** from the navigation rail or press **Ctrl+6**. Text Chat leaves
unchanged in a message is sent as written and can reach the provider.

Connect a provider in [Settings](/manual/settings) before starting. Chat offers
GitHub Copilot and Claude, as well as OpenAI through Codex CLI sign-in. Chat
restores recognized placeholders in replies locally. A placeholder the model
rewrites as ordinary text may not be recognized.

## Start a chat

1. Open **Chat**.
2. Choose a **Provider** and **Model**. The list shows connected providers
   that have at least one loaded model and the models Anonymize has loaded for
   each provider.
3. Type in **Message**. **Shift+Enter** adds a line; **Enter** or
   **Ctrl+Enter** starts the normal send. Chat applies planned replacements,
   keeps valid **Keep as written** choices, and may pause for you to review.
4. Review the planned replacements if **Show matches while typing** is
   enabled. You can keep a specific match as written before sending.
5. Choose **Send** and follow the progress card until the reply appears.

![Light-theme Chat ready for a new message, with Provider, Model, Show matches while typing, and Send controls visible.](/manual/images/chat-new-light.png)

![Dark-theme Chat ready for a new message, with Provider, Model, Show matches while typing, and Send controls visible.](/manual/images/chat-new-dark.png)

## Choose a provider and model

The **Provider** menu lists connected providers that have at least one loaded
model. **Model** lists the models Anonymize has loaded for the selected
provider. Chat initially selects the first available model. When you change
providers, earlier messages remain visible, but the next message starts a
separate conversation with the new provider.

For a normal send, the line below the message names the provider and reports
how many values were replaced. For **Send without anonymizing**, it says the
message was sent as written. Connect or remove providers in **Settings**. For
sign-in steps, see [Connect a provider](/manual/settings#chapter-connect-a-provider).

![Light-theme Chat showing a Claude response, with Claude selected as the provider and a model named below the provider controls.](/manual/images/chat-claude-light.png)

![Dark-theme Chat showing a Claude response, with Claude selected as the provider and a model named below the provider controls.](/manual/images/chat-claude-dark.png)

## See what will be replaced

When **Show matches while typing** is on, Chat checks the draft on this
computer and lists planned replacements after you pause. The list shows what
you typed and the placeholder planned for it. This check sends nothing. Chat
may update the list before sending; review it if asked.

Choose **Keep as written** beside a match to leave that text unchanged in
this message. Choose **Replace again** to use the placeholder instead. A
choice applies only to that message, not to your saved profile. Any sensitive
text left unchanged is sent as written. If Chat stops the send and asks you to
review the draft, check the updated list before trying again.

![Light-theme Chat showing text matched to a profile, one match replaced with a placeholder and another kept as written.](/manual/images/chat-matches-light.png)

![Dark-theme Chat showing text matched to a profile, one match replaced with a placeholder and another kept as written.](/manual/images/chat-matches-dark.png)

If Chat locks the message box while preparing a send, choose **Stop** or press
**Escape** from the message box or conversation to cancel. Your draft stays
in the box and is not sent.

![Light-theme Chat checking a draft before sending, with the message retained and Stop available.](/manual/images/chat-checking-light.png)

![Dark-theme Chat checking a draft before sending, with the message retained and Stop available.](/manual/images/chat-checking-dark.png)

## Send a message without anonymizing it

To send exactly what you typed, open the arrow beside **Send** and choose
**Send without anonymizing**, or press **Ctrl+Shift+Enter**. Chat checks the
message against your profile. If it finds profile values, or can't check text
that looks like a placeholder, it asks whether to send the message as written.
Choose **Send as written** to continue or **Cancel** to keep the draft. If the
check fails for another reason, Chat does not send the message.

This choice applies only to that message. The next message uses the normal
profile matching flow. Because the provider may have received original
values, replies in that chat do not claim that the provider received only
placeholders.

![Light-theme Chat showing the exact message text sent to GitHub Copilot, with a profile value represented by its placeholder.](/manual/images/chat-sent-light.png)

![Dark-theme Chat showing the exact message text sent to GitHub Copilot, with a profile value represented by its placeholder.](/manual/images/chat-sent-dark.png)

## Follow reply progress

While a provider is preparing a reply, the first step says whether Chat
anonymized the message on this computer, checked it before sending as written,
or skipped the check because the text looked like a placeholder. “Sent” means
Chat handed the message to the provider. It does not confirm that the provider
received it. Chat does not
show part of the reply while the provider is still generating it; the full
reply is shown after it arrives and recognized placeholders are restored. The
composer remains locked until then.

Choose **Stop** to stop waiting. A stopped or failed reply is not displayed.
The request may still reach the provider after you stop waiting.

![Light-theme Chat waiting for a GitHub Copilot reply: completed steps are checked, Waiting for the reply is in progress, and Restore on this computer has not started.](/manual/images/chat-waiting-light.png)

![Dark-theme Chat waiting for a GitHub Copilot reply: completed steps are checked, Waiting for the reply is in progress, and Restore on this computer has not started.](/manual/images/chat-waiting-dark.png)

## Retry a stopped or failed reply

**Retry** is available for the latest stopped or failed message when Chat is
ready and unlocked, its model is still listed, and the conversation is within
its limit. It checks the profile before trying again. For a message sent as
written, Retry uses the same text. For a normal send, it reuses the text if
the profile has not changed; otherwise, Chat checks the original message
again. If you kept a match and the profile changed, Retry stops. It restores
the original text only if the message box is empty. A retry that passes these
checks makes another provider request and may start a fresh conversation; an earlier
attempt may have reached the provider.

Previous attempts remain under the message. The failure card shows a limited
error summary and offers **Retry**; it does not show or keep the full provider
error text, which could contain the message.

![Light-theme Chat showing a failed provider reply, the limited error summary, and Retry in the card and composer.](/manual/images/chat-failed-light.png)

![Dark-theme Chat showing a failed provider reply, the limited error summary, and Retry in the card and composer.](/manual/images/chat-failed-dark.png)

## Read the reply

A line below the reply reports how many values were restored. If Chat finds a
placeholder it cannot restore, it leaves it as the provider wrote it and shows
a notice. If the model rewrote a placeholder as ordinary words, Chat may not
notice, so review the reply before using it.

![Light-theme Chat showing a restored name and a separate notice for a placeholder that could not be restored.](/manual/images/chat-reply-light.png)

![Dark-theme Chat showing a restored name and a separate notice for a placeholder that could not be restored.](/manual/images/chat-reply-dark.png)
