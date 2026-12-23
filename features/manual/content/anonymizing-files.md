# Anonymize files

Use **Workspace** to add files, choose a profile, start processing, and find
recent jobs. Open it from the navigation rail or press **Ctrl+1**. Anonymize
processes files on this computer and writes separate output files; it
does not overwrite the source.

## Choose and process files

1. Open **Workspace**.
2. Add one or more files with **Add Files**, add a folder with **Add Folder**,
   or drag files or folders onto **Drop files or folders to anonymize**.
3. Expand **VIEW FILES** and check **QUEUED** and **EXCLUDED**. Excluded files
   will not be processed. Folders add only their top-level files; add
   subfolders separately.
4. Choose a profile under **Profile**. Check that it contains the values you
   want the engine to match, even when a profile is already selected.
5. Check the output location beside **Save to**. Use **Change** to open
   **Settings** and choose another folder.
6. Choose **Anonymize**. Watch the progress strip and job status until the run
   finishes.

Supported file types appear under **All supported files** in **Add Files**.
The picker also offers type-specific filters. Workspace queues only supported
files; review **QUEUED** and **EXCLUDED** before running to see what will and
will not be processed.

Adding the same path twice queues it once. **Clear** empties the queued and
excluded lists, but does not delete source files or job history. There is no
individual Remove control for a queued file. During processing, newly added
files stay queued for the next run. The current Workspace has no Cancel button
for an active run.

![Light-theme Workspace after the engine rejected a CSV whose contents do not match its file type. The ERROR banner says the file was not anonymized and gives the UTF-8 recovery step.](/manual/images/anonymize-files-format-mismatch-light.png)

![Dark-theme Workspace after the engine rejected a CSV whose contents do not match its file type. The ERROR banner says the file was not anonymized and gives the UTF-8 recovery step.](/manual/images/anonymize-files-format-mismatch-dark.png)

## Files refused for barcodes or QR codes

If the engine cannot match a barcode or QR code in a PDF to a value in the
selected profile, it refuses that file. No output is saved for it. The app
cannot read the code's contents, so the error identifies the file without
showing or logging the code data. This prevents an unmatched code that may
contain personal information from being left in an output.

To try again, add the information used to create the code to the profile, or
remove the code from the source PDF, then choose **Retry** in **Recent jobs**.
Retry uses the same input path and profile path, so it can use your updated
profile. If the app cannot check every barcode within its safety limits, or
cannot verify a staged output, it also refuses the file and discards that
output. Simplify or split the PDF, then run it again.

![Light-theme Workspace with an ERROR banner saying a PDF could not be checked for every barcode within safety limits, so it was not saved.](/manual/images/anonymize-files-barcode-scan-limit-light.png)

![Dark-theme Workspace with an ERROR banner saying a PDF could not be checked for every barcode within safety limits, so it was not saved.](/manual/images/anonymize-files-barcode-scan-limit-dark.png)

## Review outputs and jobs

Completed files leave the queue. **Recent jobs** lists run status and the
engine-reported **Findings** count. **Completed** means the pipeline reported
no failure; it does not show that every sensitive value was found or that the
output is ready to share. Review every actual output yourself.

Output names normally use `.anon` before the extension, such as
`report.anon.pdf`. **Filename anonymization** in **Settings** can also replace
matched values in the output name. Open a job's output with **Open**, or locate
it with **Reveal**. For a multi-file job, these actions open or reveal only its
first recorded output.

For a failed job, read the **ERROR** message before acting. Correct the stated
problem, then choose **Retry**. A retry reuses the input paths and the profile
at the saved profile path; files and profile must still be available. If the
profile is missing, select a profile in **Workspace** and choose **Anonymize**
again. A failure does not prove that no partial output exists, so check the
output folder and review all files before sharing.

See [Create and edit profiles](/manual/profiles) to choose the values the
engine can match, and [Change settings](/manual/settings) to configure the
output folder and filename handling.
