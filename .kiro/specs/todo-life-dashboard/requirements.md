# Requirements Document

## Introduction

The To-Do List Life Dashboard is a standalone web application built with HTML, CSS, and Vanilla JavaScript only. All data persists client-side using the browser's localStorage API — no backend, no frameworks, no build tools required. The dashboard consolidates four productivity widgets on a single page: a live Greeting with time and date, a Pomodoro Focus Timer, a To-Do List, and a Quick Links launcher. Three optional challenges are also included: Light/Dark mode toggle, custom user name in the greeting, and duplicate task prevention.

The app must run in a single `index.html` entry point, reference exactly one CSS file inside `css/` and one JavaScript file inside `js/`, and work in all modern browsers (Chrome, Firefox, Edge, Safari).

---

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Widget**: A self-contained UI section within the Dashboard (Greeting, Timer, To-Do List, Quick Links).
- **LocalStorage**: The browser `localStorage` API used as the sole persistence layer.
- **Task**: A user-created to-do item consisting of a text description and a completion status.
- **Session**: One uninterrupted Pomodoro interval (default 25 minutes, configurable).
- **Quick Link**: A user-defined label/URL pair rendered as a clickable button that opens the target URL.
- **Theme**: Either the "light" or "dark" visual mode of the Dashboard.
- **Duplicate Task**: A Task whose text, after trimming leading/trailing whitespace, collapsing internal whitespace runs to a single space, and normalising to lower-case, is identical to an existing, non-deleted Task.

---

## Requirements

### Requirement 1: Greeting Widget

**User Story:** As a user, I want to see a personalised greeting with the current time and date, so that I always know when I am and feel welcomed by the app.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current local date using the exact format: full weekday name, day of month (no leading zero), full month name, and four-digit year (e.g., "Monday, 30 June 2025"), derived from the device's local time.
2. THE Dashboard SHALL display the current local time in HH:MM:SS format, using the device's local clock, updated every second without requiring a page reload.
3. IF the local hour is between 05 and 11 inclusive, THEN THE Greeting_Widget SHALL display the greeting text "Good Morning".
4. IF the local hour is between 12 and 17 inclusive, THEN THE Greeting_Widget SHALL display the greeting text "Good Afternoon".
5. IF the local hour is between 18 and 20 inclusive, THEN THE Greeting_Widget SHALL display the greeting text "Good Evening".
6. IF the local hour is between 21 and 23 inclusive OR between 0 and 4 inclusive, THEN THE Greeting_Widget SHALL display the greeting text "Good Night".
7. WHERE a custom name of 1–50 characters has been saved, THE Greeting_Widget SHALL append a comma, a space, and the saved name to the greeting text (e.g., "Good Morning, Christian").
8. WHERE no custom name has been saved, THE Greeting_Widget SHALL display the greeting text without a name suffix.

---

### Requirement 2: Custom Name in Greeting (Challenge)

**User Story:** As a user, I want to set my name in the greeting, so that the dashboard feels personalised to me.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a visible UI control (e.g., an edit icon or "Set Name" button) that opens an input field allowing the user to enter a custom name of up to 50 characters.
2. WHEN the user submits a non-empty name (1–50 characters, after trimming), THE Name_Manager SHALL save the trimmed name to LocalStorage under the key `userName`.
3. WHEN the user submits a non-empty name, THE Greeting_Widget SHALL immediately update to display the new name without a page reload.
4. WHEN the user submits an empty string (or whitespace-only input) as the name, THE Name_Manager SHALL remove the `userName` key from LocalStorage.
5. WHEN the user submits an empty string as the name, THE Greeting_Widget SHALL revert to displaying the greeting without a name suffix immediately, without a page reload.
6. WHEN the Dashboard is loaded, THE Name_Manager SHALL read the `userName` key from LocalStorage and, if a value exists, restore the previously saved name in the Greeting_Widget.
7. IF the user submits a name longer than 50 characters, THEN THE Name_Manager SHALL reject the input and THE Dashboard SHALL display an inline validation message indicating the 50-character limit.

---

### Requirement 3: Focus Timer Widget

**User Story:** As a user, I want a Pomodoro-style countdown timer, so that I can manage focused work sessions and breaks.

#### Acceptance Criteria

1. THE Timer_Widget SHALL display a countdown in MM:SS format at all times, with the minutes portion zero-padded to at least two digits.
2. WHEN the Dashboard is first loaded and no custom duration has been saved to LocalStorage, THE Timer_Widget SHALL initialise the countdown display to 25:00.
3. WHEN the user activates the Start control and the timer is not currently running, THE Timer_Widget SHALL begin decrementing the displayed countdown by one second per real-time second.
4. WHEN the timer is running and the user activates the Stop control, THE Timer_Widget SHALL pause the countdown at the current remaining time and the Start control SHALL become active.
5. WHEN the timer is paused and the user activates the Start control, THE Timer_Widget SHALL resume decrementing from the paused remaining time.
6. WHEN the user activates the Reset control, THE Timer_Widget SHALL stop the countdown (whether running or paused) and restore the display to the configured session duration.
7. WHEN the countdown reaches 00:00, THE Timer_Widget SHALL stop automatically, change to a visually distinct display state (e.g., flashing or colour change), and play an audible alert sound of 1–3 seconds duration.
8. WHEN the user activates the Start control after the countdown has reached 00:00, THE Timer_Widget SHALL initiate a fresh countdown from the configured session duration.
9. WHERE the user has configured a custom session duration between 1 and 120 minutes inclusive, THE Timer_Widget SHALL use that duration as the starting value for Start (fresh) and Reset operations.

---

### Requirement 4: Change Pomodoro Duration (Challenge)

**User Story:** As a user, I want to customise the Pomodoro session length, so that I can adapt the timer to my personal work rhythm.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a visible numeric input control that allows the user to enter a custom session duration in whole minutes.
2. WHEN the user submits a custom duration that is a positive integer between 1 and 120 inclusive, THE Timer_Manager SHALL save the value to LocalStorage under the key `pomoDuration`.
3. WHEN the user submits a valid custom duration and the timer is not currently running, THE Timer_Widget SHALL update its display immediately to `<duration>:00`.
4. WHEN the user submits a valid custom duration and the timer is currently running, THE Timer_Widget SHALL complete the active session at the old duration; the new duration SHALL take effect on the next Reset or fresh Start.
5. IF the user submits a value that is not a positive integer, is less than 1, or is greater than 120, THEN THE Timer_Manager SHALL reject the input, leave the saved duration unchanged, and THE Dashboard SHALL display an inline validation message indicating the valid range (1–120 minutes).
6. WHEN the Dashboard is loaded, THE Timer_Manager SHALL read the `pomoDuration` key from LocalStorage and initialise the Timer_Widget with the saved value.
7. IF the `pomoDuration` key is absent from LocalStorage or its value cannot be parsed as a valid integer, THEN THE Timer_Manager SHALL default to 25 minutes.

---

### Requirement 5: To-Do List Widget

**User Story:** As a user, I want to manage a list of tasks I can add, edit, mark as complete, and delete, so that I can track my daily activities.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a text input (maximum 200 characters) and a submit control for adding new Tasks.
2. WHEN the user submits a non-empty task description (1–200 characters after trimming), THE Task_Manager SHALL create a new Task object with a unique ID, the trimmed description, and a `completed: false` status, then append it to the rendered Task list.
3. WHEN the user submits an empty or whitespace-only task description, THE Task_Manager SHALL not create a Task and SHALL display an inline validation message adjacent to the input indicating that the description cannot be empty.
4. WHEN a Task is created, THE Task_Manager SHALL persist the full Task list (including the new Task) to LocalStorage under the key `tasks`.
5. WHEN the user activates the complete toggle on a Task, THE Task_Manager SHALL invert the Task's `completed` status and persist the updated list to LocalStorage.
6. WHEN the user activates the delete control on a Task, THE Task_Manager SHALL remove the Task from the list and persist the updated list to LocalStorage.
7. WHEN the user activates the edit control on a Task, THE Task_Manager SHALL replace the Task's rendered text with an inline text input pre-populated with the current description, and present confirm and cancel controls.
8. WHEN the user confirms an edit with a non-empty description (1–200 characters after trimming), THE Task_Manager SHALL update the Task's description and persist the change to LocalStorage.
9. IF the user confirms an edit with an empty or whitespace-only description, THEN THE Task_Manager SHALL reject the edit, restore the original description in the UI, and display an inline validation message.
10. WHEN the user activates the cancel control during an edit, THE Task_Manager SHALL discard the in-progress edit and restore the Task to its pre-edit rendered state without modifying LocalStorage.
11. WHEN the Dashboard is loaded, THE Task_Manager SHALL read the `tasks` key from LocalStorage and render all saved Tasks; IF the key is absent or its value cannot be parsed as a valid JSON array, THEN THE Task_Manager SHALL initialise with an empty Task list.

---

### Requirement 6: Duplicate Task Prevention (Challenge)

**User Story:** As a user, I want to be prevented from adding the same task twice, so that my to-do list stays clean and free of redundant entries.

#### Acceptance Criteria

1. WHEN the user submits a new task description, THE Task_Manager SHALL normalise the description by trimming leading/trailing whitespace, collapsing internal whitespace runs to a single space, and converting to lower-case, then compare the result against the normalised descriptions of all existing non-deleted Tasks.
2. IF a Duplicate Task is detected on submission, THEN THE Task_Manager SHALL not create the new Task, SHALL preserve the submitted description in the input field, and SHALL display an inline message adjacent to the input field indicating the task already exists.
3. WHEN the user modifies the content of the task input field after a duplicate warning is shown, THE Task_Manager SHALL hide the duplicate warning.
4. WHEN the user confirms an edit to a Task, THE Task_Manager SHALL apply the same normalisation and compare the result against the normalised descriptions of all other non-deleted Tasks (excluding the Task being edited).
5. IF an edited Task description matches another existing non-deleted Task after normalisation, THEN THE Task_Manager SHALL reject the edit, preserve the attempted description in the edit input field, and display an inline duplicate warning adjacent to the edit field.
6. WHEN the user modifies the content of the edit input field after a duplicate warning is shown, THE Task_Manager SHALL hide the duplicate warning.

---

### Requirement 7: Quick Links Widget

**User Story:** As a user, I want to save and launch favourite website shortcuts from the dashboard, so that I can access important pages quickly.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a form with a label input (maximum 100 characters) and a URL input (maximum 2048 characters) for adding a new Quick Link.
2. WHEN the user submits a Quick Link with a non-empty label (1–100 characters after trimming) and a valid URL, THE Link_Manager SHALL save the Quick Link to LocalStorage under the key `quickLinks` and render it as a clickable button.
3. WHEN the user activates a Quick Link button, THE Dashboard SHALL open the associated URL in a new browser tab.
4. IF the user submits a Quick Link with an empty label or an empty URL, THEN THE Link_Manager SHALL reject the submission and display a per-field inline validation message adjacent to each invalid field.
5. IF the user submits a URL that does not begin with "http://" or "https://", THEN THE Link_Manager SHALL reject the submission and display an inline validation message adjacent to the URL field indicating that the URL must begin with "http://" or "https://".
6. WHEN the user activates the delete control on a Quick Link, THE Link_Manager SHALL remove the Quick Link from the list and persist the updated list to LocalStorage.
7. WHEN the Dashboard is loaded, THE Link_Manager SHALL read the `quickLinks` key from LocalStorage and render all saved Quick Links as buttons; IF no saved Quick Links exist, THE Dashboard SHALL render an empty state message in the Quick Links section.
8. IF the number of saved Quick Links already equals 20 and the user attempts to add another, THEN THE Link_Manager SHALL reject the submission and display an inline message indicating the maximum of 20 links has been reached.

---

### Requirement 8: Light / Dark Mode (Challenge)

**User Story:** As a user, I want to switch between a light and a dark visual theme, so that I can use the dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a single interactive toggle control labelled with the name of the currently inactive theme (e.g., labelled "Dark" when light mode is active, "Light" when dark mode is active) for switching between the light Theme and the dark Theme.
2. WHEN the user activates the Theme toggle and the Theme switch succeeds, THE Theme_Manager SHALL switch the active Theme to the opposite value.
3. WHEN the user activates the Theme toggle and the Theme switch succeeds, THE Theme_Manager SHALL save the selected Theme identifier to LocalStorage under the key `theme`.
4. IF the Theme switching mechanism fails, THEN THE Theme_Manager SHALL retain the current Theme and SHALL display a visible error message adjacent to the toggle indicating that the Theme could not be changed.
5. WHEN the Dashboard is loaded, THE Theme_Manager SHALL read the `theme` key from LocalStorage and apply the saved Theme before the page renders visible content, to prevent a flash of the wrong theme.
6. IF the `theme` key is absent from LocalStorage, THEN THE Theme_Manager SHALL apply the light Theme as the default.
7. IF LocalStorage is unavailable (e.g., private browsing mode or storage quota exceeded), THEN THE Theme_Manager SHALL silently apply the light Theme as a fallback without displaying an error.
8. WHILE the dark Theme is active, THE Dashboard SHALL apply a colour palette where every rendered text node has a contrast ratio of at least 4.5:1 (normal text) or 3:1 (large text, ≥18pt or ≥14pt bold) against its background, and every interactive component has a contrast ratio of at least 3:1 against its surrounding background.
9. WHILE the light Theme is active, THE Dashboard SHALL apply a colour palette where every rendered text node has a contrast ratio of at least 4.5:1 (normal text) or 3:1 (large text, ≥18pt or ≥14pt bold) against its background, and every interactive component has a contrast ratio of at least 3:1 against its surrounding background.

---

### Requirement 9: Structural and Technical Constraints

**User Story:** As a developer, I want the codebase to follow strict file-structure rules, so that the project is easy to maintain and stays within scope.

#### Acceptance Criteria

1. THE Dashboard SHALL be delivered as a single `index.html` entry point at the project root.
2. THE Dashboard SHALL reference exactly one CSS file, located at `css/style.css`.
3. THE Dashboard SHALL reference exactly one JavaScript file, located at `js/app.js`.
4. THE Dashboard SHALL not import or load any third-party JavaScript library or CSS framework at runtime.
5. WHEN the Dashboard is opened in the latest stable release of Chrome, Firefox, Edge, or Safari, THE Dashboard SHALL render all four Widgets without layout breakage, all interactive controls SHALL respond to user input, and the browser console SHALL record no uncaught JavaScript errors during normal use.
6. WHEN the Dashboard is opened on a viewport of 320 px width or wider, THE Dashboard SHALL render all Widgets such that no Widget's content bounding box extends beyond the viewport width.
