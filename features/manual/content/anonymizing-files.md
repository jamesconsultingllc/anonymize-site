The preview engine processes **PDF (`.pdf`) and supported plain-text files**.
The Desktop queue may offer additional file types, but being able to select a
file is not evidence that the engine supports processing it. Use a small test
PDF for the workflow below. Renaming an extension does not convert a document.

1. Select **Workspace**.
2. Use **Add Files** to select one or more documents, use **Add Folder**, or drag
   files or folders onto **Drop files or folders to anonymize**.
3. Expand **VIEW FILES**. Check the **QUEUED** and **EXCLUDED** lists.
   Excluded files will not be processed.
4. Select your saved profile in the **PROFILE** dropdown. Check it even if one
   was selected automatically.
5. Check the **OUTPUT** folder path.
6. Select **Run** and wait for the progress strip and job status to finish.

Adding files is additive: each selection adds to the existing queue, and the same
path is not added twice. **Add Folder** and dropped folders include only files
directly inside them, **not files in subfolders**. Add subfolders separately.
Missing or unreadable dropped paths/folders may be skipped without a detailed
message; compare **VIEW FILES** with what you intended to process.

Use **Clear** to empty the queued and excluded lists if you selected the wrong
documents, then add the correct set. There is no individual queued-file Remove
control. Clear does not delete source documents or job history.

**Run** requires a selected profile and at least one queued supported document.
It is unavailable while processing or while an input selection is being handled.
There is no Cancel button for an active run in the current Workspace. Avoid
closing the app during processing.

**RECENT JOBS** shows the job status and an engine-reported **FINDINGS** count.
**Completed** means the processing pipeline reported no failure, not that the
document is safe to disclose. A count of zero does not establish that the source
contained no sensitive information. Engine advisory warnings are not currently
displayed.

After a completed run, its files leave the queue. A failed run leaves the queued
selection available so you can correct the problem and run again.
