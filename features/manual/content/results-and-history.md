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

Select a row's **Delete**, or a **7d**, **30d**, or **90d** button beside
**Delete jobs older than**, then confirm **Delete** or choose **Cancel**.
These actions permanently remove history records, **not source files, processed
files, or profiles**. History deletion is not secure erasure of document data.
