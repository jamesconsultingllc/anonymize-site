# Anonymize files

Use **Workspace** to add files, choose a profile, start processing, and find
recent jobs. Open it from the navigation rail or press **Ctrl+1**. Anonymize
processes files on this computer and writes separate output files; it
does not overwrite the source.

## Choose and process files

1. Open **Workspace**.
2. Add one or more files with **Choose files…**, add a folder with
   **Choose folder…**, or drag files or folders onto **Drop files or folders to anonymize**.
3. Expand **VIEW FILES** and check **QUEUED** and **EXCLUDED — UNSUPPORTED**
   when shown. Excluded files will not be processed. Folders add only their
   top-level files; add subfolders separately.
4. Choose a profile under **Profile**. Check that it contains the values you
   want the engine to match, even when a profile is already selected.
5. Check the output location beside **Save to**. Use **Change** to open
   **Settings** and choose another folder.
6. Choose **Anonymize 1 file** or **Anonymize** followed by the number of files.
   Watch the progress strip and job status until the run finishes.

Supported file types appear under **All supported files** in **Choose files…**.
The picker also offers type-specific filters. Workspace queues only supported
files; review **VIEW FILES** before running to see what will and will not be
processed.

Adding the same path twice queues it once. **Clear** empties the queued and
excluded lists, but does not delete source files or job history. There is no
individual remove control for a queued file; use **Clear** and add back the
files you want. During processing, new supported files dropped onto Workspace
stay queued for the next run. Dropping a path already in the queue does not
add another entry. The picker buttons are unavailable during a run, and there
is no cancel button for an active run.

![Light-theme Workspace after the engine rejected a CSV whose contents do not match its file type. The ERROR banner says the file was not anonymized and gives the UTF-8 recovery step.](/manual/images/anonymize-files-format-mismatch-light.png)

![Dark-theme Workspace after the engine rejected a CSV whose contents do not match its file type. The ERROR banner says the file was not anonymized and gives the UTF-8 recovery step.](/manual/images/anonymize-files-format-mismatch-dark.png)

## Files refused for barcodes or QR codes

When the engine reports an unmatched barcode or QR code in a PDF, the app
refuses that file. Its error may include the filename, but never shows the
code's contents.

To try again, add the information used to create the code to the profile, or
remove the code from the source PDF, then choose **Retry** in **Recent jobs**.
Retry uses the current profile at the job's saved path only if the job recorded
a profile version and that profile is still listed in **Profiles** and exists
on your computer. Otherwise, supported inputs return to the queue so you can
choose a profile.

If a PDF has too much for the app to check for barcodes within its safety
limits, the error says the PDF was not saved and suggests simplifying or
splitting it. If the check after processing fails, the app says the output was
not saved and asks you to review the file and profile before trying again.

![Light-theme Workspace with an ERROR banner saying a PDF could not be checked for every barcode within safety limits, so it was not saved.](/manual/images/anonymize-files-barcode-scan-limit-light.png)

![Dark-theme Workspace with an ERROR banner saying a PDF could not be checked for every barcode within safety limits, so it was not saved.](/manual/images/anonymize-files-barcode-scan-limit-dark.png)

## Review outputs and jobs

When a run started from the Workspace queue completes successfully, its input
files leave the queue. A direct **Retry** leaves the pending queue unchanged.
**Recent jobs** lists run status and the
engine-reported **Findings** count. **Completed** means the pipeline reported
no failure; it does not show that every sensitive value was found or that the
output is ready to share. Review every actual output yourself.

Output names normally use `.anon` before the extension, such as
`report.anon.pdf`. **Filename anonymization** in **Settings** can also replace
matched values in the output name. Choose **Open** to open a job's first
recorded output, or use the job's three-dot menu and choose **Show in folder**.
For some file types, **Open** shows the file in its folder instead of opening
it. For a multi-file job, these actions use only the first recorded output.

For a failed job, read the **ERROR** message or open the job's details from
its three-dot menu. Correct the stated problem, then choose **Retry**. The
input files must still be available; if asked, select a profile and start the
queued files again. A failure does not prove that no partial output exists,
so check the output folder and review all files before sharing.

See [Create and edit profiles](/manual/profiles) to choose the values the
engine can match, and [Change settings](/manual/settings) to configure the
output folder and filename handling.
