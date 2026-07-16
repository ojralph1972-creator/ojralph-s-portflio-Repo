/* =============================================================
   COS 106 PORTFOLIO - SHARED SCRIPT
   Loaded at the bottom of every page's <body>. Each feature below
   checks that its elements exist before running, so this one file
   can safely be reused on about.html, projects.html, planner.html
   and contact.html even before those pages have every element the
   homepage has.
   ============================================================= */

// PREFERS REDUCED MOTION: checked once and reused by both the nav
// scroll effect and the typewriter, so anyone who has asked their
// operating system for less motion gets a calmer page.
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------
   1. NAV BACKGROUND ON SCROLL
   The tab bar starts transparent so the hero shows through it.
   Once the page has scrolled past a small threshold, the
   .is-scrolled class is added, which the CSS uses to paint a
   solid background and a bottom border.
   ------------------------------------------------------------- */
const tabbar = document.getElementById('tabbar');

if (tabbar) {
  const SCROLL_THRESHOLD = 40;

  const updateTabbarBackground = () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      tabbar.classList.add('is-scrolled');
    } else {
      tabbar.classList.remove('is-scrolled');
    }
  };

  // Run once on load in case the page is refreshed while already
  // scrolled down, then again on every scroll event.
  updateTabbarBackground();
  window.addEventListener('scroll', updateTabbarBackground, { passive: true });
}

/* -------------------------------------------------------------
   2. MOBILE NAV TOGGLE
   Below 768px the tab list is hidden by default. This button
   flips the .is-open class on the list and keeps the
   aria-expanded attribute in sync for screen reader users.
   ------------------------------------------------------------- */
const tabbarToggle = document.getElementById('tabbarToggle');
const tabbarList = document.getElementById('tabbarList');

if (tabbarToggle && tabbarList) {
  tabbarToggle.addEventListener('click', () => {
    const isOpen = tabbarList.classList.toggle('is-open');
    tabbarToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the mobile menu automatically once a link inside it is
  // clicked, so navigating to a new page does not leave the menu
  // stuck open when the visitor comes back.
  tabbarList.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      tabbarList.classList.remove('is-open');
      tabbarToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* -------------------------------------------------------------
   3. HERO TYPEWRITER EFFECT
   Types the welcome message into the code window one character
   at a time, then leaves a blinking cursor at the end. The full
   text is written as a JavaScript object literal describing
   Raphael, which is why it lives here as an array of lines
   rather than a single string, each entry becomes its own line
   inside the <pre> element.
   ------------------------------------------------------------- */
const typedCode = document.getElementById('typedCode');

if (typedCode) {
  const heroLines = [
    '// whoami',
    'const raphael = {',
    '  name: "Raphael James",',
    '  base: "Abuja, Nigeria",',
    '  learning: ["JavaScript", "Python"],',
    '  goal: "Become a programmer"',
    '};',
    '',
    'console.log("Welcome to my portfolio.");',
  ];

  const fullText = heroLines.join('\n');

  if (prefersReducedMotion) {
    // Skip the animation entirely and show the finished text right
    // away, matching what CSS already does for the .reveal class.
    typedCode.textContent = fullText;
  } else {
    let charIndex = 0;
    const TYPING_SPEED_MS = 18;

    typedCode.classList.add('is-typing');

    const typeNextCharacter = () => {
      if (charIndex < fullText.length) {
        typedCode.textContent += fullText.charAt(charIndex);
        charIndex += 1;
        setTimeout(typeNextCharacter, TYPING_SPEED_MS);
      }
      // When charIndex reaches the end the loop simply stops, the
      // is-typing class stays on so the blinking cursor keeps
      // showing after the text finishes.
    };

    // Small delay before typing starts so the page has a beat to
    // settle before the animation grabs attention.
    setTimeout(typeNextCharacter, 400);
  }
}

/* -------------------------------------------------------------
   4. SCROLL REVEAL WITH INTERSECTION OBSERVER
   Any element with the .reveal class starts hidden and slightly
   lowered (see CSS). As soon as 10% of it enters the viewport,
   .is-visible is added to trigger the fade and rise transition,
   then that element is unobserved since it only needs to happen
   once per element.
   ------------------------------------------------------------- */
const revealElements = document.querySelectorAll('.reveal');

if (revealElements.length && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else if (revealElements.length) {
  // Reduced motion is on, so just show everything immediately
  // instead of leaving it stuck at opacity 0.
  revealElements.forEach((el) => el.classList.add('is-visible'));
}

/* -------------------------------------------------------------
   5. ACADEMIC PLANNER
   Everything below only runs on planner.html, guarded by checking
   that #taskForm exists first, so this same main.js file can be
   shared by every page without errors on the ones that do not
   have a planner. Tasks are kept as an array of plain objects and
   saved to localStorage so the list survives a page refresh.
   ------------------------------------------------------------- */
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');

if (taskForm && taskList) {
  const taskInput = document.getElementById('taskInput');
  const taskDateInput = document.getElementById('taskDate');
  const taskError = document.getElementById('taskError');
  const taskCounter = document.getElementById('taskCounter');
  const taskEmpty = document.getElementById('taskEmpty');

  const STORAGE_KEY = 'cos106-planner-tasks';

  // TASKS ARRAY: the single source of truth for everything on this
  // page. Every function below either reads from it or changes it,
  // then calls renderTasks() to bring the page back in sync with it.
  let tasks = loadTasks();

  // LOAD TASKS: reads whatever was saved last time from localStorage
  // and parses it back into an array. Wrapped in a try/catch because
  // localStorage can be empty, disabled, or hold malformed data, any
  // of which should fall back to an empty list instead of crashing.
  function loadTasks() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Could not load saved tasks:', error);
      return [];
    }
  }

  // SAVE TASKS: writes the current array back to localStorage as a
  // JSON string every time it changes, so a refresh does not lose
  // anything the user typed in.
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Could not save tasks:', error);
    }
  }

  // GENERATE ID: a simple unique id for each task, built from the
  // current timestamp plus a random fragment so two tasks added in
  // the same millisecond still get different ids.
  function generateId() {
    return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  }

  // FORMAT DUE DATE: turns a raw "2026-08-01" input value into a
  // short readable label like "Aug 1". Returns an empty string when
  // no due date was set, since the date field is optional.
  function formatDueDate(dateString) {
    if (!dateString) return '';
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // ADD TASK: pushes a new task object onto the array. Kept as its
  // own function (rather than inline in the submit handler) so it is
  // reusable and easy to read on its own, this is the "arrays and
  // functions" requirement in practice, not just in name.
  function addTask(text, dueDate) {
    tasks.push({
      id: generateId(),
      text,
      dueDate,
      completed: false,
    });
    saveTasks();
    renderTasks();
  }

  // TOGGLE COMPLETE: flips the completed flag on one task, found by
  // id, using map() to build a new array rather than mutating the
  // old one in place.
  function toggleComplete(id) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    renderTasks();
  }

  // DELETE TASK: removes one task by id using filter(), everything
  // that is not the matching id is kept.
  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderTasks();
  }

  // BUILD TASK ELEMENT: creates one <li> for a single task using
  // document.createElement rather than innerHTML, so event listeners
  // can be attached directly to the real elements instead of being
  // re-parsed from a string every render.
  function buildTaskElement(task) {
    const item = document.createElement('li');
    item.className = 'task-list__item';
    if (task.completed) {
      item.classList.add('is-complete');
    }

    // Checkbox: toggles completed state on change.
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-list__checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark "${task.text}" as complete`);
    checkbox.addEventListener('change', () => toggleComplete(task.id));

    // Text: the task description itself, struck through by CSS when
    // the .is-complete class is present on the parent <li>.
    const text = document.createElement('span');
    text.className = 'task-list__text';
    text.textContent = task.text;

    // Details wrapper: groups the text with an optional due date
    // badge so they can sit on their own line under narrow widths.
    const details = document.createElement('div');
    details.className = 'task-list__details';
    details.appendChild(text);

    const formattedDate = formatDueDate(task.dueDate);
    if (formattedDate) {
      const badge = document.createElement('span');
      badge.className = 'task-list__date';
      badge.textContent = formattedDate;
      details.appendChild(badge);
    }

    // Delete button: removes this task only, identified by its id.
    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'task-list__delete';
    deleteButton.textContent = 'delete_task()';
    deleteButton.setAttribute('aria-label', `Delete "${task.text}"`);
    deleteButton.addEventListener('click', () => deleteTask(task.id));

    item.append(checkbox, details, deleteButton);
    return item;
  }

  // RENDER TASKS: the one function that actually updates the page.
  // It clears the list and rebuilds it from the current tasks array,
  // updates the completed count, and shows or hides the empty state
  // message depending on whether there is anything to show.
  function renderTasks() {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
      taskEmpty.hidden = false;
    } else {
      taskEmpty.hidden = true;
      tasks.forEach((task) => {
        taskList.appendChild(buildTaskElement(task));
      });
    }

    const completedCount = tasks.filter((task) => task.completed).length;
    taskCounter.textContent = `${completedCount} of ${tasks.length} tasks completed`;
  }

  // FORM SUBMIT: validates that the task text is not empty (after
  // trimming stray spaces), shows an inline error and stops if it
  // is, otherwise adds the task and resets the form for the next one.
  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
      taskError.hidden = false;
      taskInput.focus();
      return;
    }

    taskError.hidden = true;
    addTask(text, taskDateInput.value);

    taskForm.reset();
    taskInput.focus();
  });

  // Hide the error message again as soon as the user starts typing,
  // instead of leaving it on screen after they have fixed the problem.
  taskInput.addEventListener('input', () => {
    if (!taskError.hidden && taskInput.value.trim()) {
      taskError.hidden = true;
    }
  });

  // Initial render on page load, shows whatever was saved from a
  // previous visit, or the empty state if this is the first visit.
  renderTasks();
}
