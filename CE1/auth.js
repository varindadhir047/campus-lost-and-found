
const API_BASE = "http://localhost:5001/api";

const SESSION_KEY = "findly_session_v1";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// SHOW MESSAGES

function showMessage(text, type = "error") {
  const el = $("#authMessage");

  if (!el) return;

  el.textContent = text;
  el.className = `form-message ${type}`;
}

// PASSWORD VALIDATION

function validPassword(pw) {
  return (
    pw.length >= 8 &&
    /[A-Z]/.test(pw) &&
    /[a-z]/.test(pw) &&
    /[0-9]/.test(pw)
  );
}

// BACKEND API HELPER

async function authRequest(endpoint, data) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }

  return result;
}

// SHOW / HIDE PASSWORD

$$("[data-toggle-password]").forEach(btn => {
  btn.addEventListener("click", () => {

    const input = document.getElementById(
      btn.dataset.togglePassword
    );

    if (!input) return;

    input.type =
      input.type === "password" ? "text" : "password";

  });
});

// ===============================
// LOGIN
// ===============================

const loginForm = $("#loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async e => {

    e.preventDefault();

    const email = $("#loginEmail").value.trim().toLowerCase();
    const password = $("#loginPassword").value;

    const button = loginForm.querySelector(
      'button[type="submit"]'
    );

    try {

      if (button) button.disabled = true;

      const result = await authRequest("/auth/login", {
        email,
        password
      });

      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({
          userId: result.user.id,
          email: result.user.email,
          name: result.user.name,
          token: result.token
        })
      );

      showMessage("Login successful!", "success");

      window.location.href = "dashboard.html";

    } catch (error) {

      showMessage(error.message);

    } finally {

      if (button) button.disabled = false;

    }
  });
}

// ===============================
// SIGNUP
// ===============================

const signupForm = $("#signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async e => {

    e.preventDefault();

    const name = $("#signupName").value.trim();
    const email = $("#signupEmail").value.trim().toLowerCase();
    const password = $("#signupPassword").value;
    const confirm = $("#signupConfirm").value;

    if (name.length < 2) {
      return showMessage("Please enter your full name.");
    }

    if (!email.includes("@") || !email.includes(".")) {
      return showMessage("Enter a valid email address.");
    }

    if (!validPassword(password)) {
      return showMessage(
        "Password must contain 8+ characters, uppercase, lowercase and a number."
      );
    }

    if (password !== confirm) {
      return showMessage("Passwords do not match.");
    }

    const button = signupForm.querySelector(
      'button[type="submit"]'
    );

    try {

      if (button) button.disabled = true;

      await authRequest("/auth/signup", {
        name,
        email,
        password
      });

      showMessage(
        "Account created successfully! Please login.",
        "success"
      );

      window.location.href = "index.html";

    } catch (error) {

      showMessage(error.message);

    } finally {

      if (button) button.disabled = false;

    }
  });
}

// ===============================
// FORGOT PASSWORD
// ===============================

const resetForm = $("#verifyResetEmailForm");

if (resetForm) {

  let recoveryEmail = "";
  let resetToken = "";
  let recoveryBusy = false;

  const otpInputs = $$(".reset-otp");

  // SWITCH RECOVERY STEP

  function showResetStep(step) {

    for (let i = 1; i <= 3; i++) {

      const section = $(`#resetStep${i}`);

      section.classList.toggle(
        "hidden",
        i !== step
      );
    }

    $$("[data-step-indicator]").forEach(el => {

      el.classList.toggle(
        "active",
        Number(el.dataset.stepIndicator) <= step
      );

    });
  }

  // OTP INPUT HANDLING

  otpInputs.forEach((input, index) => {

    input.addEventListener("input", () => {

      input.value = input.value
        .replace(/\D/g, "")
        .slice(0, 1);

      if (
        input.value &&
        index < otpInputs.length - 1
      ) {
        otpInputs[index + 1].focus();
      }

    });

    input.addEventListener("keydown", e => {

      if (
        e.key === "Backspace" &&
        !input.value &&
        index > 0
      ) {
        otpInputs[index - 1].focus();
      }

    });

    input.addEventListener("paste", e => {

      e.preventDefault();

      const digits = e.clipboardData
        .getData("text")
        .replace(/\D/g, "")
        .slice(0, 6);

      if (!digits) return;

      otpInputs.forEach((box, i) => {
        box.value = digits[i] || "";
      });

      otpInputs[
        Math.min(digits.length, 5)
      ].focus();

    });

  });

  // GENERATE DEMO OTP

  async function generateOtp(email) {

    const result = await authRequest(
      "/auth/forgot-password",
      { email }
    );

    recoveryEmail = email;
    resetToken = "";

    otpInputs.forEach(input => {
      input.value = "";
    });

    $("#resetOtpHint").textContent =
      `Demo OTP: ${result.demoOtp} — Valid for 5 minutes. Local evaluation only.`;

    showResetStep(2);

    showMessage(
      "Demo OTP generated successfully.",
      "success"
    );

    otpInputs[0].focus();
  }

  // STEP 1: VERIFY EMAIL

  resetForm.addEventListener("submit", async e => {

    e.preventDefault();

    if (recoveryBusy) return;

    const email = $("#resetEmail")
      .value
      .trim()
      .toLowerCase();

    const button = resetForm.querySelector(
      'button[type="submit"]'
    );

    try {

      recoveryBusy = true;
      button.disabled = true;

      await generateOtp(email);

    } catch (error) {

      showMessage(error.message);

    } finally {

      recoveryBusy = false;
      button.disabled = false;

    }
  });

  // GENERATE NEW OTP

  $("#resendResetOtp").addEventListener(
    "click",
    async e => {

      e.preventDefault();

      if (recoveryBusy || !recoveryEmail) return;

      try {

        recoveryBusy = true;

        await generateOtp(recoveryEmail);

      } catch (error) {

        showMessage(error.message);

      } finally {

        recoveryBusy = false;

      }
    }
  );

  // STEP 2: VERIFY OTP

  const verifyButton = $("#verifyResetOtpBtn");

  verifyButton.addEventListener("click", async () => {

    if (recoveryBusy) return;

    const otp = otpInputs
      .map(input => input.value)
      .join("");

    if (!/^\d{6}$/.test(otp)) {

      return showMessage(
        "Please enter a valid 6-digit OTP."
      );

    }

    try {

      recoveryBusy = true;
      verifyButton.disabled = true;

      const result = await authRequest(
        "/auth/verify-otp",
        {
          email: recoveryEmail,
          otp
        }
      );

      resetToken = result.resetToken;

      $("#resetOtpHint").textContent = "";

      otpInputs.forEach(input => {
        input.value = "";
      });

      showResetStep(3);

      showMessage(
        "OTP verified successfully.",
        "success"
      );

      $("#newPassword").focus();

    } catch (error) {

      showMessage(error.message);

    } finally {

      recoveryBusy = false;
      verifyButton.disabled = false;

    }
  });

  // STEP 3: RESET PASSWORD

  const newPasswordForm = $("#newPasswordForm");

  newPasswordForm.addEventListener(
    "submit",
    async e => {

      e.preventDefault();

      if (recoveryBusy) return;

      const password = $("#newPassword").value;

      const confirm = $("#confirmNewPassword").value;

      if (
        !validPassword(password) ||
        new TextEncoder().encode(password).length > 72
      ) {

        return showMessage(
          "Use at least 8 characters, uppercase, lowercase and a number, with a maximum of 72 bytes."
        );

      }

      if (password !== confirm) {

        return showMessage(
          "Passwords do not match."
        );

      }

      if (!resetToken) {

        return showMessage(
          "Reset session expired. Please restart recovery."
        );

      }

      const button = newPasswordForm.querySelector(
        'button[type="submit"]'
      );

      try {

        recoveryBusy = true;
        button.disabled = true;

        await authRequest(
          "/auth/reset-password",
          {
            email: recoveryEmail,
            resetToken,
            password
          }
        );

        resetToken = "";
        recoveryEmail = "";

        $("#newPassword").value = "";
        $("#confirmNewPassword").value = "";

        alert(
          "Password reset successfully! Please sign in with your new password."
        );

        window.location.href = "index.html";

      } catch (error) {

        showMessage(error.message);

      } finally {

        recoveryBusy = false;
        button.disabled = false;

      }
    }
  );
}
