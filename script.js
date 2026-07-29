"use strict";

/* =========================================================
   CAMPAIGN LEADS TRACKER
   Frontend JavaScript
========================================================= */

/*
 * Replace this after deploying Code.gs as a Web App.
 *
 * It must end with /exec, not /dev.
 *
 * Example:
 * https://script.google.com/macros/s/ABC123.../exec
 */
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwGgdX8uKGg_3mhcVRJK3MxkQ5n6CHIuM_Ldi0hB1bJK3usMEOI3e49FdlkJYkaX5aA/exec";


/* =========================================================
   ELEMENTS
========================================================= */

const showIboFormBtn = document.getElementById("showIboFormBtn");
const showLeadFormBtn = document.getElementById("showLeadFormBtn");

const iboFormSection = document.getElementById("iboFormSection");
const leadFormSection = document.getElementById("leadFormSection");

const iboRegistrationForm = document.getElementById(
  "iboRegistrationForm"
);

const leadEntryForm = document.getElementById("leadEntryForm");

const leadCount = document.getElementById("leadCount");
const leadCards = document.querySelectorAll(".lead-card");
const leadSubmissionCount = document.getElementById(
  "leadSubmissionCount"
);

const iboFormMessage = document.getElementById("iboFormMessage");
const leadFormMessage = document.getElementById("leadFormMessage");

const submitIboBtn = document.getElementById("submitIboBtn");
const submitLeadsBtn = document.getElementById("submitLeadsBtn");

const successModal = document.getElementById("successModal");
const successModalTitle = document.getElementById(
  "successModalTitle"
);
const successModalMessage = document.getElementById(
  "successModalMessage"
);
const closeSuccessModalBtn = document.getElementById(
  "closeSuccessModalBtn"
);

const currentYear = document.getElementById("currentYear");


/* =========================================================
   FORM SWITCHING
========================================================= */

function showIboForm() {
  iboFormSection.hidden = false;
  leadFormSection.hidden = true;

  showIboFormBtn.classList.add("active");
  showLeadFormBtn.classList.remove("active");

  showIboFormBtn.setAttribute("aria-pressed", "true");
  showLeadFormBtn.setAttribute("aria-pressed", "false");

  clearFormMessage(leadFormMessage);
}

function showLeadForm() {
  iboFormSection.hidden = true;
  leadFormSection.hidden = false;

  showLeadFormBtn.classList.add("active");
  showIboFormBtn.classList.remove("active");

  showLeadFormBtn.setAttribute("aria-pressed", "true");
  showIboFormBtn.setAttribute("aria-pressed", "false");

  clearFormMessage(iboFormMessage);
}


/* =========================================================
   LEAD CARD DISPLAY
========================================================= */

function updateLeadCards() {
  const selectedCount = Number(leadCount.value);

  leadCards.forEach((card, index) => {
    const leadNumber = index + 1;
    const shouldShow = leadNumber <= selectedCount;

    card.hidden = !shouldShow;

    const fields = card.querySelectorAll("input, textarea");

    fields.forEach((field) => {
      field.required = shouldShow;
      field.disabled = !shouldShow;

      if (!shouldShow) {
        field.value = "";
        clearFieldError(field);
      }
    });

    const addressField = card.querySelector("textarea");

    if (addressField && !shouldShow) {
      updateCharacterCount(addressField);
    }
  });

  leadSubmissionCount.textContent = selectedCount;
}


/* =========================================================
   VALIDATION
========================================================= */

function cleanText(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeIboId(value) {
  return cleanText(value).toUpperCase();
}

function normalizeContact(value) {
  return String(value || "").replace(/\D/g, "");
}

function isValidContact(value) {
  const digits = normalizeContact(value);

  /*
   * Allows Indian 10-digit numbers and numbers that include
   * a country code, up to 15 digits.
   */
  return digits.length >= 10 && digits.length <= 15;
}

function validateRequiredField(field, message) {
  if (!cleanText(field.value)) {
    setFieldError(field, message);
    return false;
  }

  clearFieldError(field);
  return true;
}

function validateContactField(field) {
  if (!cleanText(field.value)) {
    setFieldError(field, "Contact number is required.");
    return false;
  }

  if (!isValidContact(field.value)) {
    setFieldError(
      field,
      "Enter a valid contact number with 10 to 15 digits."
    );
    return false;
  }

  clearFieldError(field);
  return true;
}

function setFieldError(field, message) {
  field.classList.add("is-invalid");
  field.setAttribute("aria-invalid", "true");

  const errorElement = document.getElementById(
    `${field.id}Error`
  );

  if (errorElement) {
    errorElement.textContent = message;
  }
}

function clearFieldError(field) {
  field.classList.remove("is-invalid");
  field.removeAttribute("aria-invalid");

  const errorElement = document.getElementById(
    `${field.id}Error`
  );

  if (errorElement) {
    errorElement.textContent = "";
  }
}

function clearAllErrors(form) {
  form
    .querySelectorAll(".is-invalid")
    .forEach((field) => clearFieldError(field));
}

function focusFirstInvalidField(form) {
  const firstInvalidField = form.querySelector(".is-invalid");

  if (firstInvalidField) {
    firstInvalidField.focus();
    firstInvalidField.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }
}

function validateIboForm() {
  clearAllErrors(iboRegistrationForm);

  const nameField = document.getElementById("iboName");
  const iboIdField = document.getElementById("iboId");
  const contactField = document.getElementById("iboContact");
  const addressField = document.getElementById("iboAddress");
  const cityField = document.getElementById("iboCity");

  const validations = [
    validateRequiredField(
      nameField,
      "Please enter the IBO's full name."
    ),
    validateRequiredField(
      iboIdField,
      "Please enter the IBO ID."
    ),
    validateContactField(contactField),
    validateRequiredField(
      addressField,
      "Please enter the IBO's address."
    ),
    validateRequiredField(
      cityField,
      "Please enter the city."
    )
  ];

  const isValid = validations.every(Boolean);

  if (!isValid) {
    focusFirstInvalidField(iboRegistrationForm);
  }

  return isValid;
}

function validateLeadForm() {
  clearAllErrors(leadEntryForm);

  const iboIdField = document.getElementById("leadIboId");
  const selectedCount = Number(leadCount.value);

  let isValid = validateRequiredField(
    iboIdField,
    "Please enter the registered IBO ID."
  );

  for (let index = 1; index <= selectedCount; index += 1) {
    const nameField = document.getElementById(
      `leadName${index}`
    );

    const contactField = document.getElementById(
      `leadContact${index}`
    );

    const addressField = document.getElementById(
      `leadAddress${index}`
    );

    const leadIsValid = [
      validateRequiredField(
        nameField,
        `Please enter Lead ${index}'s name.`
      ),
      validateContactField(contactField),
      validateRequiredField(
        addressField,
        `Please enter Lead ${index}'s address.`
      )
    ].every(Boolean);

    if (!leadIsValid) {
      isValid = false;
    }
  }

  if (!isValid) {
    focusFirstInvalidField(leadEntryForm);
  }

  return isValid;
}


/* =========================================================
   PAYLOAD BUILDERS
========================================================= */

function buildIboPayload() {
  return {
    action: "registerIbo",
    entryType: "IBO_REGISTRATION",
    name: cleanText(
      document.getElementById("iboName").value
    ),
    iboId: normalizeIboId(
      document.getElementById("iboId").value
    ),
    contact: normalizeContact(
      document.getElementById("iboContact").value
    ),
    address: cleanText(
      document.getElementById("iboAddress").value
    ),
    city: cleanText(
      document.getElementById("iboCity").value
    )
  };
}

function buildLeadPayload() {
  const selectedCount = Number(leadCount.value);
  const leads = [];

  for (let index = 1; index <= selectedCount; index += 1) {
    leads.push({
      name: cleanText(
        document.getElementById(`leadName${index}`).value
      ),
      contact: normalizeContact(
        document.getElementById(`leadContact${index}`).value
      ),
      address: cleanText(
        document.getElementById(`leadAddress${index}`).value
      )
    });
  }

  return {
    action: "submitLeads",
    entryType: "LEAD_ENTRY",
    iboId: normalizeIboId(
      document.getElementById("leadIboId").value
    ),
    leads
  };
}


/* =========================================================
   GOOGLE APPS SCRIPT REQUEST
========================================================= */

async function sendToGoogleSheets(payload) {
  if (
    !WEB_APP_URL ||
    WEB_APP_URL.includes("PASTE_YOUR") ||
    !WEB_APP_URL.endsWith("/exec")
  ) {
    throw new Error(
      "The Google Apps Script Web App URL has not been configured."
    );
  }

  /*
   * URLSearchParams creates a standard form submission.
   * Code.gs receives the JSON from e.parameter.payload.
   */
  const requestBody = new URLSearchParams();
  requestBody.append("payload", JSON.stringify(payload));

  const response = await fetch(WEB_APP_URL, {
    method: "POST",
    body: requestBody,
    redirect: "follow"
  });

  if (!response.ok) {
    throw new Error(
      `Server request failed with status ${response.status}.`
    );
  }

  const responseText = await response.text();

  let result;

  try {
    result = JSON.parse(responseText);
  } catch (error) {
    console.error("Unexpected server response:", responseText);

    throw new Error(
      "The server returned an invalid response. Check the Apps Script deployment."
    );
  }

  if (!result.success) {
    throw new Error(
      result.message || "The submission could not be completed."
    );
  }

  return result;
}


/* =========================================================
   IBO SUBMISSION
========================================================= */

async function handleIboSubmission(event) {
  event.preventDefault();
  clearFormMessage(iboFormMessage);

  if (!validateIboForm()) {
    showFormMessage(
      iboFormMessage,
      "Please correct the highlighted fields.",
      "error"
    );

    return;
  }

  const payload = buildIboPayload();

  setButtonLoading(
    submitIboBtn,
    true,
    "Registering..."
  );

  showFormMessage(
    iboFormMessage,
    "Registering the IBO. Please do not close this page.",
    "info"
  );

  try {
    const result = await sendToGoogleSheets(payload);

    showFormMessage(
      iboFormMessage,
      result.message,
      "success"
    );

    iboRegistrationForm.reset();
    resetCharacterCounts(iboRegistrationForm);

    openSuccessModal(
      "IBO Registered",
      result.message
    );
  } catch (error) {
    console.error("IBO submission error:", error);

    showFormMessage(
      iboFormMessage,
      error.message,
      "error"
    );
  } finally {
    setButtonLoading(
      submitIboBtn,
      false,
      "Register IBO"
    );
  }
}


/* =========================================================
   LEAD SUBMISSION
========================================================= */

async function handleLeadSubmission(event) {
  event.preventDefault();
  clearFormMessage(leadFormMessage);

  if (!validateLeadForm()) {
    showFormMessage(
      leadFormMessage,
      "Please correct the highlighted fields.",
      "error"
    );

    return;
  }

  const payload = buildLeadPayload();

  setButtonLoading(
    submitLeadsBtn,
    true,
    "Submitting..."
  );

  showFormMessage(
    leadFormMessage,
    `Submitting ${payload.leads.length} lead(s).`,
    "info"
  );

  try {
    const result = await sendToGoogleSheets(payload);

    showFormMessage(
      leadFormMessage,
      result.message,
      "success"
    );

    leadEntryForm.reset();
    leadCount.value = "1";

    updateLeadCards();
    resetCharacterCounts(leadEntryForm);

    openSuccessModal(
      "Leads Submitted",
      result.message
    );
  } catch (error) {
    console.error("Lead submission error:", error);

    showFormMessage(
      leadFormMessage,
      error.message,
      "error"
    );
  } finally {
    setButtonLoading(
      submitLeadsBtn,
      false,
      "Submit Leads"
    );
  }
}


/* =========================================================
   BUTTON LOADING STATE
========================================================= */

function setButtonLoading(button, isLoading, loadingText) {
  const buttonText = button.querySelector(".button-text");
  const loader = button.querySelector(".button-loader");

  button.disabled = isLoading;

  if (loader) {
    loader.hidden = !isLoading;
  }

  if (buttonText) {
    if (isLoading) {
      button.dataset.originalText =
        buttonText.textContent;

      buttonText.textContent = loadingText;
    } else {
      buttonText.textContent =
        button.dataset.originalText ||
        buttonText.textContent;
    }
  }
}


/* =========================================================
   MESSAGES
========================================================= */

function showFormMessage(element, message, type) {
  element.textContent = message;
  element.className = `form-message show ${type}`;
}

function clearFormMessage(element) {
  element.textContent = "";
  element.className = "form-message";
}


/* =========================================================
   SUCCESS MODAL
========================================================= */

function openSuccessModal(title, message) {
  successModalTitle.textContent = title;
  successModalMessage.textContent = message;

  successModal.hidden = false;
  document.body.classList.add("modal-open");

  closeSuccessModalBtn.focus();
}

function closeSuccessModal() {
  successModal.hidden = true;
  document.body.classList.remove("modal-open");
}


/* =========================================================
   CHARACTER COUNTERS
========================================================= */

function updateCharacterCount(field) {
  const counter = document.getElementById(
    `${field.id}Count`
  );

  if (counter) {
    counter.textContent = field.value.length;
  }
}

function resetCharacterCounts(form) {
  form.querySelectorAll("textarea").forEach((field) => {
    updateCharacterCount(field);
  });
}


/* =========================================================
   RESET HANDLING
========================================================= */

function handleIboReset() {
  window.setTimeout(() => {
    clearAllErrors(iboRegistrationForm);
    clearFormMessage(iboFormMessage);
    resetCharacterCounts(iboRegistrationForm);
  }, 0);
}

function handleLeadReset() {
  window.setTimeout(() => {
    leadCount.value = "1";

    clearAllErrors(leadEntryForm);
    clearFormMessage(leadFormMessage);
    updateLeadCards();
    resetCharacterCounts(leadEntryForm);
  }, 0);
}


/* =========================================================
   LIVE FIELD CLEANUP
========================================================= */

function attachLiveValidationCleanup() {
  document
    .querySelectorAll("input, textarea, select")
    .forEach((field) => {
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid")) {
          clearFieldError(field);
        }
      });
    });
}

function attachCharacterCounters() {
  document.querySelectorAll("textarea").forEach((field) => {
    field.addEventListener("input", () => {
      updateCharacterCount(field);
    });

    updateCharacterCount(field);
  });
}


/* =========================================================
   EVENT LISTENERS
========================================================= */

showIboFormBtn.addEventListener("click", showIboForm);
showLeadFormBtn.addEventListener("click", showLeadForm);

leadCount.addEventListener("change", updateLeadCards);

iboRegistrationForm.addEventListener(
  "submit",
  handleIboSubmission
);

leadEntryForm.addEventListener(
  "submit",
  handleLeadSubmission
);

iboRegistrationForm.addEventListener(
  "reset",
  handleIboReset
);

leadEntryForm.addEventListener(
  "reset",
  handleLeadReset
);

closeSuccessModalBtn.addEventListener(
  "click",
  closeSuccessModal
);

successModal.addEventListener("click", (event) => {
  if (event.target === successModal) {
    closeSuccessModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !successModal.hidden
  ) {
    closeSuccessModal();
  }
});


/* =========================================================
   INITIALIZE
========================================================= */

function initializeTracker() {
  if (currentYear) {
    currentYear.textContent =
      new Date().getFullYear();
  }

  attachLiveValidationCleanup();
  attachCharacterCounters();

  showIboForm();
  updateLeadCards();
}

initializeTracker();