The desktop writes processed copies into the configured output folder. For
example, `report.pdf` becomes `report.anon.pdf`. If an output name is already
in use, the next available name is used, such as `report.anon (1).pdf`.

**The original filename is retained in this naming scheme.** If it contains a
name, account number, or other sensitive detail, manually rename the output to a
safe name before sharing it. The `.anon` marker is not filename anonymization.

In the job's **ACTIONS**:

- Select **Open** to open the first recorded output in your system's default
  application for that file type.
- Select **Reveal** to show the first recorded output in Explorer or Finder.
  On Linux, this opens its containing folder.

For a job containing several files, these buttons do not open every output.
Use Reveal or navigate to the output folder yourself and check all expected
files. All outputs go into that folder; source folder hierarchies are not
recreated. Files with the same base name receive numbered names as needed.

Before sharing, open each actual output and review its pages, search
for the original sensitive details, and check filenames and any other content
that matters to your disclosure. Visual review and text search are useful checks,
not proof that all embedded information or metadata is safe. Do not use the
sample preview in **Inspect**, or the sample results in **Verify**, as evidence.
If anything remains or you cannot establish that the output is appropriate,
do not share it.

## Retry a job or tidy history

In **RECENT JOBS**, select **Retry** to create a new job using the earlier job's
input paths and profile path. Those files must still exist. Retry reads the
profile currently stored at that path and uses your current output, OCR, and
Local AI settings; it is not a frozen copy of the earlier configuration. It
does not replace the current queue. A retry normally creates additional,
numbered outputs when previous outputs remain in the destination.

History is shown newest first, with 25 jobs per page. Use **Prev** and **Next**
to find older entries.

To see one profile's jobs, choose it in **Show jobs for**. The list offers
**All profiles** (the default), each profile that still exists, **Profiles that
no longer exist** for jobs whose profile file was deleted or moved, and **No
profile**. Paging, the job count, and **Delete jobs older than** follow that
choice.

Select a row's **Delete**, or a **7d**, **30d**, or **90d** button beside
**Delete jobs older than**, then confirm **Delete** or choose **Cancel**.
To delete several jobs at once, check the box at the start of each row, or
select **Select all** to select every job the filter shows, on every page, then
select **Delete selected** and confirm. **Clear selection** unchecks them all.
Running and queued jobs can't be selected, and the age buttons leave them alone.
These actions permanently remove history records, **not source files, processed
files, or profiles**. History deletion is not secure erasure of document data.

### Delete old jobs automatically

In **Settings**, under **JOB HISTORY**, **Delete jobs automatically after** can
be **Never** (the default), **7 days**, **30 days**, **90 days**, or **Custom**.
A preset is saved when you choose it. For **Custom**, enter a whole number of
days from 1 to 3650 and select **Save**; nothing is saved while you type.

When it's on, older job records are deleted when the app starts and then every
hour while it's open, and **RECENT JOBS** says how long jobs are kept. Running
and queued jobs are never deleted automatically. As with a manual delete, only
history records are removed: source files, processed files, and profiles stay
on disk. If the setting can't be read, nothing is deleted automatically.
