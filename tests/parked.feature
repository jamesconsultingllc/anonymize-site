Feature: Parked production
  Scenario: Read the notice
    Given a push to main while production is parked
    When a visitor opens the home page in either color scheme
    Then only the Anonymize logo and English and Spanish notices appear
    And the notice reflows at 320 CSS pixels and 200 percent zoom

  Scenario: Request a former page
    Given production is parked
    When a visitor requests a manual chapter, privacy page or localized route
    Then the response is the parked notice or a plain not-found page
    And search engines are told not to index it

  Scenario: Refuse a mixed release
    Given a parked artifact contains an extra file
    When the publishing job verifies it
    Then it fails before any upload
