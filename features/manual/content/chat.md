# Chat with an AI provider

Open **Chat** from the navigation rail or press **Ctrl+6**. Chat replaces
values it matches from your profile before sending a message to a connected
provider. Text that is not in the profile is sent as written. The provider can
receive original values if you keep a match as written or explicitly send a
message without anonymizing it.

Connect a provider in [Settings](/manual/settings) before starting. Chat offers
GitHub Copilot and Claude, as well as OpenAI through Codex CLI sign-in. The app
restores recognized placeholders in a reply on this computer; it cannot restore
a placeholder the model rewrites as ordinary text.

## Start a chat

1. Open **Chat**.
2. Choose a **Provider** and **Model** in the composer. The list contains
   providers and models currently available to your connected accounts.
3. Type in **Message**. **Shift+Enter** adds a line; **Enter** or
   **Ctrl+Enter** sends the message with profile matches replaced.
4. Review the match list if **Show matches while typing** is enabled. You can
   keep a specific match as written before sending.
5. Choose **Send** and follow the progress card until the reply appears.

![Light-theme Chat ready for a new message, with Provider, Model, Show matches while typing, and Send controls visible.](/manual/images/chat-new-light.png)

![Dark-theme Chat ready for a new message, with Provider, Model, Show matches while typing, and Send controls visible.](/manual/images/chat-new-dark.png)

## Choose a provider and model

The **Provider** menu lists connected providers. **Model** lists the models
available from the selected provider. Chat initially selects the first
available model. When you change providers, earlier messages remain visible,
but the next message starts a separate conversation with the new provider.

The line below a sent message names the provider and reports how many profile
values were replaced. Connect or remove providers in **Settings**. For sign-in
steps, see [Connect a provider](/manual/settings#chapter-connect-a-provider).

![Light-theme Chat showing a Claude response, with Claude selected as the provider and a model named below the provider controls.](/manual/images/chat-claude-light.png)

![Dark-theme Chat showing a Claude response, with Claude selected as the provider and a model named below the provider controls.](/manual/images/chat-claude-dark.png)

## See what will be replaced

When **Show matches while typing** is on, Chat checks the draft on this
computer and lists profile matches after you pause. The list shows what you
typed and the placeholder that will be sent. This check sends nothing.

Choose **Keep as written** beside a match to leave that text unchanged in
this message. Choose **Replace again** to use the placeholder instead. A
choice applies only to that message, not to your saved profile. Values not
listed by the profile are not replaced automatically. **Send** uses the
current match list; if it is still being prepared, wait for the check or stop
it and try again.

![Light-theme Chat showing text matched to a profile, one match replaced with a placeholder and another kept as written.](/manual/images/chat-matches-light.png)

![Dark-theme Chat showing text matched to a profile, one match replaced with a placeholder and another kept as written.](/manual/images/chat-matches-dark.png)

If a check is still running, the message box is locked. Choose **Stop** or
press **Escape** to cancel the check; the message stays in the box and is not
sent.

![Light-theme Chat checking a draft before sending, with the message retained and Stop available.](/manual/images/chat-checking-light.png)

![Dark-theme Chat checking a draft before sending, with the message retained and Stop available.](/manual/images/chat-checking-dark.png)

## Send a message without anonymizing it

To send exactly what you typed, open the arrow beside **Send** and choose
**Send without anonymizing**, or press **Ctrl+Shift+Enter**. Chat checks the
message against your profile first. If it finds profile values, it asks you to
confirm that they will reach the selected provider as written. Choose
**Send as written** to continue or **Cancel** to keep the draft.

This choice applies only to that message. The next message uses the normal
profile matching flow. Because the provider may have received original
values, replies in that chat do not claim that the provider received only
placeholders.

![Light-theme Chat showing the exact message text sent to GitHub Copilot, with a profile value represented by its placeholder.](/manual/images/chat-sent-light.png)

![Dark-theme Chat showing the exact message text sent to GitHub Copilot, with a profile value represented by its placeholder.](/manual/images/chat-sent-dark.png)

## Follow reply progress

While a provider is preparing a reply, the card shows each stage: anonymized
on this computer, sent to the provider, waiting for the reply, and restore on
this computer. A step is marked complete only after it happens. Chat does not
show part of the reply while the provider is still generating it; the full
reply is shown after it arrives and recognized placeholders are restored. The
composer remains locked until then.

Choose **Stop** to stop waiting. A stopped or failed reply is not displayed.
If the provider received the message before you stopped it, it may already
have received that message.

![Light-theme Chat waiting for a GitHub Copilot reply: completed steps are checked, Waiting for the reply is in progress, and Restore on this computer has not started.](/manual/images/chat-waiting-light.png)

![Dark-theme Chat waiting for a GitHub Copilot reply: completed steps are checked, Waiting for the reply is in progress, and Restore on this computer has not started.](/manual/images/chat-waiting-dark.png)

## Retry a stopped or failed reply

When a reply stops or fails, choose **Retry** to try again. Retry uses the
same message and provider/model as the prior attempt. If the profile has not
changed, Retry sends the same anonymized text again. If the profile changed,
Chat anonymizes the original message again with the updated profile before
sending. A retry is another provider request; an earlier attempt may already
have been received.

Previous attempts remain under the message. The failure card shows a limited
error summary and offers **Retry**; it does not show or keep the full provider
error text, which could contain the message.

![Light-theme Chat showing a failed provider reply, the limited error summary, and Retry in the card and composer.](/manual/images/chat-failed-light.png)

![Dark-theme Chat showing a failed provider reply, the limited error summary, and Retry in the card and composer.](/manual/images/chat-failed-dark.png)

## Read the reply

Anonymize restores recognized placeholders locally. A line below the reply
reports how many values were restored. If a placeholder cannot be restored,
it remains as the provider wrote it and Chat shows a notice; review the reply
before using it. If the model rewrites a placeholder into ordinary words,
Chat cannot identify or restore it.

![Light-theme Chat showing a restored name and a separate notice for a placeholder that could not be restored.](/manual/images/chat-reply-light.png)

![Dark-theme Chat showing a restored name and a separate notice for a placeholder that could not be restored.](/manual/images/chat-reply-dark.png)
