Select **Settings** to open **Engine & defaults**. The settings below are saved
as you change them; there is no separate Settings Save button. Resolve any error
shown on the page before relying on a change.

## Output folder

Under **Defaults**, find **OUTPUT FOLDER** and select **Choose folder...**
(shown with an ellipsis in the app). Choose an accessible folder where you can
create files.

The default is an **Anonymize** folder inside your system's Documents folder.
Return to **Workspace** and check the **OUTPUT** path before running. If a
previously chosen folder no longer exists, the app falls back to the default
Documents location.

## OCR mode

OCR means recognizing text in scanned or image-heavy pages. This describes the
current Desktop preview; Desktop has no released version yet. Under **OCR MODE**,
select the mode to request for subsequent runs:

| Control | Requested behavior |
|---|---|
| **OFF** | Skip OCR. Text present only in scans may be missed. |
| **AUTO** | Use OCR on pages with sparse or missing embedded text. This is the default. |
| **ALWAYS** | Request OCR on every page, which can take longer. |

Press **Tab** or **Shift+Tab** to enter the selector with the selected mode
focused. Use the arrow keys to move keyboard focus between options, then press
**Space** to select the focused mode. **Tab** and **Shift+Tab** leave the
selector instead of moving between options. The filled radio indicator shows
the selected mode; the separate outline shows keyboard focus. Screen readers
announce the options as radio buttons and say which one is selected.

Your choice is saved automatically and restored when you reopen Settings or
restart the app. The saved mode applies to the next run; earlier outputs do not
change. A run started while a choice is still saving waits for the save to
finish, then uses your new choice if it saved or the previous mode if it
didn't. If saving fails, the selector returns to the previous mode and shows an
error. If no mode was ever saved, the previous mode is **AUTO**, the default.
If the saved mode was invalid, no mode remains selected and runs keep stopping
until a mode is saved. Check that the app can write its settings, then try
selecting the mode again.

The desktop forwards this choice to the installed engine. OCR availability and
results depend on that engine and the document. No mode guarantees detection of
every sensitive item. OCR settings do not make standalone image files eligible
for the Workspace queue.

If the saved OCR mode can't be read, no mode is selected, the options are
unavailable and a message under them says so. Check that the app can read its
settings, then reopen Settings to try again. If the saved mode isn't one the app
recognizes, the app doesn't assume **AUTO**: no mode is selected and runs stop
before processing until you choose **OFF**, **AUTO** or **ALWAYS** and the
choice is saved. A run that can't read a valid OCR mode stops before the engine
starts and writes no output.

## Optional Local AI

**LOCAL AI** is disabled by default. Leave it disabled for the basic workflow.
If you already have a suitable Ollama service and model available, enable it and
select or type the model tag under **OLLAMA MODEL**. The desktop passes the
configured model and host to the engine.

The model list includes suggestions even when Ollama cannot be reached; seeing a
model in the list does not prove it is installed or ready. Do not treat selecting
a tag as confirmation that a model has downloaded. The displayed `ollama` **OK**
row is sample content, not a live health check. There is no host-editing control
in the current screen.

The engine preview restricts optional AI detection to a literal loopback endpoint.
The default host is `http://localhost:11434`, which points to this computer.
A model can miss or misclassify content; deterministic rules and output review
remain required. Only enable this option with a configuration you trust.

## Export diagnostics

The app keeps a short log on this computer of what happened, such as a skipped
profile or a GitHub Copilot sign-in. It holds event codes and times, never your
files, values, names or folders. It keeps up to five files of 1 MiB each and
deletes the oldest when it needs room.

If support asks for it, open **Settings**, go to **DIAGNOSTICS** at the bottom of
the page and select **Export diagnostics...** (shown with an ellipsis in the
app). Choose where to save the zip; the suggested name is
`anonymize-diagnostics-<date>.zip`. The zip holds:

- `desktop.log`: every logged event, oldest first. Each line is checked again
  before it's saved: a line the app doesn't write is left out, and every line
  kept is rebuilt from its event code, level and time.
- `about.json`: the app, engine, operating system and .NET versions, when you
  exported, how many lines were left out and how many files were too large to
  read in full. It holds no folder paths, user
  name or computer name.

Nothing is sent anywhere; you choose who gets the zip. If you cancel, nothing is
written. If the zip can't be saved there, the card says so and leaves no partial
file; choose another folder and try again.
