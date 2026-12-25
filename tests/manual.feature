Feature: Desktop user manual
  Scenario: Find Desktop instructions from the marketing site
    Given the marketing site is exported as static HTML
    When a reader follows the Manual link in the header, hero, or footer
    Then the manual index lists all six Desktop chapters in reading order
    And no public page advertises or links to a private GitHub repository

  Scenario: Check the limits before sharing a file
    Given the home page describes what Anonymize does without listing limits
    When a reader follows How to check a result in the home page FAQ
    Then the manual shows Before you share a file in the reader's language

  Scenario: Read a chapter and continue through the manual
    Given a reader opens a chapter directly
    Then the page renders its Markdown and marks the current chapter
    And the reader can return to the manual index or move to an adjacent chapter
    And chapter links are usable with the keyboard

  Scenario: Read reference tables on a narrow screen
    Given a reader opens a chapter on a narrow screen
    Then tables wrap or scroll within a keyboard-accessible region
    And the page does not scroll horizontally

  Scenario: Follow a cross-reference while troubleshooting
    Given the troubleshooting chapter links to the Local AI settings
    Then its link opens the Local AI heading of the Settings chapter

  Scenario: Follow a section link in either language
    Given a reader has chosen English or Spanish
    When they follow a link to a chapter section, such as Delete old jobs automatically
    Then the chapter opens at that section's heading
    And every heading keeps the same id in both languages

  Scenario: Share a page as a link preview
    Given a crawler reads a page's exported HTML without running scripts
    Then the homepage, privacy notes, manual index and each chapter give their own title, description and URL
    And the 404 page does not describe itself as the homepage

  Scenario: Keep the page title in the reader's language
    Given a reader has chosen Spanish
    When they open a page directly or move to another page of the site
    Then the browser tab shows that page's title in Spanish

  Scenario: Recognize the site in a browser tab
    When a reader opens any public page directly
    Then the tab uses the Anonymize redacted A mark
    And the Apple touch icon resolves
