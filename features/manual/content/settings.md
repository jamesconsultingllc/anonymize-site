# Change settings

Open **Settings** from the navigation rail or press **Ctrl+5**. The page uses
one column. Scroll or use **Tab** to move through **Defaults**, **Engine**,
**AI providers**, and the remaining sections. Most choices save automatically;
read any error shown before relying on a change.

![Light-theme Settings with the Defaults section and output-folder controls at the top.](/manual/images/settings-layout-defaults-light.png)

![Dark-theme Settings with the Defaults section and output-folder controls at the top.](/manual/images/settings-layout-defaults-dark.png)

## Defaults

Under **OUTPUT FOLDER**, choose **Choose folder…** and select a folder you can
write to. The default is an **Anonymize** folder in Documents. Check **Save
to** in **Workspace** before starting a job.

**FILENAME ANONYMIZATION** is on by default. Anonymize adds `.anon` to each
output name and keeps the file extension. When this setting is on, it also
replaces matched values in the name. These can include values that local AI
found in the file, if you use local AI. When the setting is off, matched values
stay in the name.

**Let me review details that could match other people** is off by default.
When enabled, open **Profiles** and choose **Review matches** to decide how
ambiguous profile values are handled. New choices start as **Undecided**. The
corresponding profile values may remain in the output until you choose
**Replace it**. Review the output before sharing it.

## OCR and Engine

Under **OCR MODE**, choose **OFF**, **AUTO**, or **ALWAYS**. **AUTO** is the
default. For PDFs, it requests OCR on pages where images cover enough of the
page, even if the page also has embedded text. **OFF** skips OCR; **ALWAYS** requests it for every page and can take longer. OCR can
miss or misread content, and does not make standalone image files eligible for
the Workspace queue.

Use **Tab** to focus the selected radio option, the arrow keys to move between
options, and **Space** to select one. The filled indicator shows selection;
the separate outline shows keyboard focus. If the saved mode cannot be read
or is invalid, the app does not guess a default: choose and save a valid mode
before running files.

## Optional Local AI

**LOCAL AI** is off by default. To use it, enable the setting, choose
**Refresh Ollama**, and choose an installed model. Local AI detection is optional
and can miss or misclassify content. The app uses an Ollama service on this
computer; model availability or a suggested model name is not proof that the
model is installed or ready.

![Light-theme Settings scrolled to the Engine section, with AI providers below it.](/manual/images/settings-layout-engine-light.png)

![Dark-theme Settings scrolled to the Engine section, with AI providers below it.](/manual/images/settings-layout-engine-dark.png)

![Light-theme Settings showing an invalid saved OCR mode and the instruction to select a valid mode before running.](/manual/images/settings-ocr-invalid-light.png)

![Dark-theme Settings showing an invalid saved OCR mode and the instruction to select a valid mode before running.](/manual/images/settings-ocr-invalid-dark.png)

## Review verification findings

**Reveal verification finding values** is **Disabled** by default. Enabling it
saves permission for a later file run to request finding values from the
engine. The app does not display those values.

![Light-theme Settings showing verification finding values disabled and explaining that values are not displayed.](/manual/images/settings-verification-hidden-light.png)

![Dark-theme Settings showing verification finding values disabled and explaining that values are not displayed.](/manual/images/settings-verification-hidden-dark.png)

## Connect a provider

Under **AI providers**, connect a provider before opening **Chat**. Anonymize
sends your message to the provider along with app instructions and model
information. Later requests in the chat can also include earlier messages.
Connection checks depend on the provider. An API-key connection checks the key
by requesting the model list. A sign-in connection may use an existing account
session. See [Chat with an AI provider](/manual/chat) to learn what happens to
your message.

### GitHub Copilot

1. Choose **Sign in to GitHub Copilot**. Settings shows a temporary code to
   enter on GitHub and tries to open its device sign-in page.
2. Enter or paste the code on GitHub and approve the request. If the page did
   not open, choose **Open github.com/login/device**.
3. When Settings shows **Signed in**, check **Models shown in chat**.

Anonymize does not see your GitHub password. The sign-in token is kept in this
computer's credential store and is not shown or written to the app log.

![Light-theme Settings showing the GitHub Copilot device sign-in code and its actions.](/manual/images/settings-copilot-code-light.png)

![Dark-theme Settings showing the GitHub Copilot device sign-in code and its actions.](/manual/images/settings-copilot-code-dark.png)

![Light-theme Settings showing GitHub Copilot signed in and listing models available to Chat.](/manual/images/settings-copilot-signed-in-light.png)

![Dark-theme Settings showing GitHub Copilot signed in and listing models available to Chat.](/manual/images/settings-copilot-signed-in-dark.png)

### Claude

1. Create a key in the Claude Console.
2. Enter it in **Anthropic API key** and choose **Add key**.
3. When the card says **Connected**, check the listed models.

The key is kept in this computer's credential store only after Anthropic
accepts it. Anonymize sends it only to Anthropic and does not display it again
or write it to the app log. Choose **Remove key** to disconnect Claude from
Anonymize.

![Light-theme Settings showing a masked Anthropic key before it is added.](/manual/images/settings-claude-key-light.png)

![Dark-theme Settings showing a masked Anthropic key before it is added.](/manual/images/settings-claude-key-dark.png)

![Light-theme Settings showing Claude connected and its available models.](/manual/images/settings-claude-connected-light.png)

![Dark-theme Settings showing Claude connected and its available models.](/manual/images/settings-claude-connected-dark.png)

### OpenAI

OpenAI sign-in uses Codex CLI for
supported personal ChatGPT accounts. Managed workspaces and unknown plans are
not supported. Codex CLI version **0.174.0** is required; other versions are
refused.

To connect, open **Settings**, scroll to **AI providers**, and choose **Sign
in with ChatGPT**. Complete the browser sign-in if prompted. If the connection
or account check fails, the card shows an error and sign-in stops.

After connecting a provider, see [how to start a chat](/manual/chat#chapter-start-a-chat)
to choose a model and start a conversation.

## Keep job history and export diagnostics

Under **JOB HISTORY**, **Delete jobs automatically after** can be set to
**Never**, **7 days**, **30 days**, **90 days**, or **Custom**. For **Custom**,
enter a whole number of days from 1 to 3650 and choose **Save**. Automatic
cleanup removes old job records and encrypted saved profile versions that no
remaining job uses. It leaves source files, processed files, and your current
profile files in place.

### Export diagnostics

If support asks for diagnostic information, select **Export diagnostics…**
under **DIAGNOSTICS** and choose where to save the zip. Review it before
sharing. The export contains app event codes and version information, not
document contents or profile values. Nothing is sent automatically.

See [Anonymize files](/manual/anonymizing-files) to review job results and
[Create and edit profiles](/manual/profiles) to manage profile values.
