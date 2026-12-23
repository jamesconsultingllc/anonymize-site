# Create and edit profiles

A profile contains the identity details you want the engine to match and
replace. Open **Profiles** from the navigation rail or press **Ctrl+3**.
Profiles are not a list of general scrub rules: the current editor uses the
specific values you enter.

## Create a profile

1. Open **Profiles** and choose **+** beside **PROFILES** to start a new
   profile.
2. Enter a non-sensitive name in the profile name field. Profile names appear
   in the app and in filenames, so do not put confidential values in them.
3. Add only the identity details you want the engine to match.
4. Choose **Save**. Resolve any message under the profile name before relying
   on the changes.

To edit a saved profile, select it in **PROFILES**, change its entries, and
choose **Save**. Choose **Cancel** to discard unsaved changes. A saved
profile's path and the **Copy location** and **Show in folder** actions appear
under its name.

![Light-theme Profiles editor showing a person record with its sensitive identifier masked.](/manual/images/profiles-identifiers-masked-light.png)

![Dark-theme Profiles editor showing a person record with its sensitive identifier masked.](/manual/images/profiles-identifiers-masked-dark.png)

## Choose which values to replace

Use the sections in **EDIT PROFILE** to enter specific values:

| Section | Values and controls |
|---|---|
| **People** | **+ Add person**; enter an **ID**, name parts, **SSN**, and any relevant address, phone, email, or custom property. |
| **Businesses** | **+ Add business**; enter an **ID**, **NAME**, **EIN**, and any relevant address, phone, email, or custom property. |
| **Cards** | **+ Add card**; enter an **ID** and card **NUMBER**. |
| **Accounts** | **+ Add account**; enter an **ID**, account **NUMBER**, and optional **ROUTING** number. |

Each nonempty entry needs a stable, non-sensitive **ID**, such as
`person-1` or `account-1`. A business also needs **NAME**; a card or account
needs **NUMBER**. A person can have **FIRST**, **MIDDLE**, **LAST**, **SUFFIX**,
and **SSN**. For a custom property, enter an **ID**, optional **LABEL**, the
original **VALUE**, and a **TYPE** such as `string`, `alnum`, `digits`, `name`,
`date`, or `email`.

The engine can match only details it can derive from the supplied profile.
Leaving a detail out does not make the app find it automatically. There is no
control in the current editor for arbitrary find-and-replace pairs or for
selecting entire categories to scrub.

## If a profile asks to scrub automatically

The current app does not support the profile file's `scrub` setting. If a
profile includes it, do not use that profile to process files or send chat
messages. With one valid `scrub` list, **Save** is unavailable when the list
has categories, and a run stops before processing. Saving an empty list removes
the field. If the field is invalid or repeated, the app reports the error and
leaves the original file unchanged.

To use the profile, remove its `scrub` field from the profile file with a text
editor, reopen **Profiles**, add the specific identity entries you want the
engine to match, and save. Check the message under the profile name; do not
assume the profile was saved if an error remains.

![Light-theme Profiles editor showing that a profile with an unsupported scrub setting cannot be saved and explaining how to replace it with entries.](/manual/images/profiles-scrub-unsupported-light.png)

![Dark-theme Profiles editor showing that a profile with an unsupported scrub setting cannot be saved and explaining how to replace it with entries.](/manual/images/profiles-scrub-unsupported-dark.png)

![Light-theme Profiles screen with a profile omitted after an invalid or repeated scrub setting was found.](/manual/images/profiles-scrub-invalid-light.png)

![Dark-theme Profiles screen with a profile omitted after an invalid or repeated scrub setting was found.](/manual/images/profiles-scrub-invalid-dark.png)

## Protect profile data

The editor masks sensitive fields such as SSNs, EINs, card numbers, and
account numbers. **Show** reveals a value temporarily; the app masks it again
when you leave the editor or switch profiles. Masking changes only what is
shown on screen.

The saved profile contains the original identity values the engine needs to
match. Treat the profile as sensitive data, protect access to its file, and do
not share it with someone who should receive only processed output. Keep IDs
stable if you want consistent generated replacements; custom property IDs
should not contain sensitive data.

See [Anonymize files](/manual/anonymizing-files) for using a profile in a
Workspace job and [Chat with an AI provider](/manual/chat) for how profile
matches are handled in chat.
