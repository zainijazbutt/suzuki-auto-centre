(() => {
  async function customerRequest(action, data = {}) {
    const response = await fetch("/api/shop-account", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, action }),
      cache: "no-store",
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Please try again.");
    return result;
  }

  function orderCard(order) {
    const stages = ["New", "Confirmed", "Dispatched", "Completed"];
    const date = new Date(order.updatedAt).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const steps = stages
      .map(
        (stage, i) =>
          `<li class="${i <= stages.indexOf(order.status) ? "reached" : ""}">${stage === "New" ? "Received" : stage}</li>`,
      )
      .join("");
    const items = order.lines
      .map(
        (line) =>
          `<li><span>${escapeHtml(line.name)} · ${line.quantity} × ${pkr.format(line.unitPrice)}</span><strong>${pkr.format(line.quantity * line.unitPrice)}</strong></li>`,
      )
      .join("");
    return `<article class="order-ticket">
    <div class="ticket-head"><strong>${escapeHtml(order.status)}</strong><span>Updated ${date}</span></div>
    <p class="order-code">${escapeHtml(order.reference)}</p>
    ${order.status === "Cancelled" ? "" : `<ol class="progress-rail">${steps}</ol>`}
    ${order.courier || order.trackingNumber ? `<p>Courier · ${escapeHtml(order.courier || "Awaiting carrier")} <b>${escapeHtml(order.trackingNumber || "")}</b></p>` : ""}
    <ul class="ticket-items">${items}<li>Parts subtotal <strong>${pkr.format(order.total)}</strong></li></ul>
    <a href="https://wa.me/923238049787?text=${encodeURIComponent("Please check order " + order.reference)}">Ask about this order</a>
  </article>`;
  }

  function trackingForm() {
    return `<section class="customer-panel">
    <h2>Track an order</h2>
    <p>Use your order reference and the phone number you entered at checkout.</p>
    <form data-customer="track">
      <label>Order reference<input name="reference" required placeholder="BB-…" value="${escapeHtml(lastRequest()?.reference || "")}"></label>
      <label>Phone number<input name="phone" type="tel" autocomplete="tel" required></label>
      <button class="btn dark">Check status</button>
      <div role="status"></div>
    </form>
  </section>`;
  }

  const accountSuffix = () =>
    location.hash.includes("next=checkout") ? "?next=checkout" : "";

  function emailPanel(action) {
    const suffix = accountSuffix();
    const reset = action === "reset";
    const verify = action === "verify";
    const heading = {
      forgot: "Forgot password?",
      resend: "Resend verification",
      reset: "Choose a new password",
      verify: "Verify your email",
    }[action];
    const copy = {
      forgot:
        "Enter your account email. Your password reset link will work for 30 minutes.",
      resend:
        "Enter the email you used to register. Use the latest link within 24 hours.",
      verify: "Confirm your email address to sign in and view your orders.",
      reset:
        "Use at least 10 characters. Your other sessions will be signed out.",
    };
    return `<section class="customer-panel email-panel">
    <h2>${heading}</h2><p>${copy[action]}</p>
    <form data-customer="${action}">
      ${
        reset
          ? `<label>New password<input type="password" name="password" autocomplete="new-password" required minlength="10" maxlength="128"></label>
        <label>Confirm new password<input type="password" name="confirm" autocomplete="new-password" required minlength="10" maxlength="128"></label>`
          : verify
            ? ""
            : '<label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254"></label>'
      }
      <button class="btn red">${reset ? "Save new password" : verify ? "Verify email" : action === "forgot" ? "Send reset link" : "Send verification link"}</button>
      <div role="status"></div>
    </form>
    <div class="account-links"><a href="#account${suffix}">Back to sign in</a>
    ${reset || verify ? `<a href="#${reset ? "forgot" : "resend"}${suffix}">Request a new link</a>` : ""}</div>
  </section>`;
  }

  function loginPanel(register, checkout) {
    const link = register ? "account" : "register";
    return `<section class="customer-panel">
    <h2>${register ? "Create an account" : "Sign in"}</h2>
    <p>Keep your orders and delivery updates together.</p>
    <form data-customer="${register ? "register" : "login"}">
      ${register ? '<label>Full name<input name="name" required autocomplete="name" maxlength="100"></label>' : ""}
      <label>Email address<input name="email" type="email" autocomplete="username" required></label>
      <label>Password<input name="password" type="password" autocomplete="${register ? "new-password" : "current-password"}" minlength="${register ? 10 : 1}" maxlength="128" required></label>
      ${register ? "<small>Use at least 10 characters. Verify your email before signing in.</small>" : `<a href="#forgot${accountSuffix()}">Forgot password?</a>`}
      <button class="btn red">${register ? "Create account" : "Sign in"}</button>
      <div role="status"></div>
    </form>
    <div class="account-links"><a href="#${link}${checkout ? "?next=checkout" : ""}">${register ? "Already registered? Sign in" : "New customer? Create an account"}</a>
    <a href="#resend${accountSuffix()}">Resend verification email</a></div>
  </section>`;
  }

  async function loadAccount() {
    const root = document.querySelector("[data-account]");
    if (!root) return;
    const route = location.hash.slice(1).split("?")[0];
    if (["forgot", "reset", "verify", "resend"].includes(route)) {
      root.classList.add("email-flow");
      root.innerHTML = emailPanel(route);
      return;
    }
    const checkout = location.hash.includes("next=checkout");
    try {
      const customer = await customerRequest("account");
      if (!root.isConnected) return;
      const orders = customer.signedIn
        ? customer.orders.map(orderCard).join("")
        : "";
      const history = customer.signedIn
        ? `<section class="customer-panel">
      <div class="ticket-head"><h2>${escapeHtml(customer.name)}</h2><form data-customer="logout"><button class="btn outline small">Sign out</button><div role="status"></div></form></div>
      <p>${escapeHtml(customer.email)}</p>
      <h3>Your orders</h3>${orders || '<p>Your first order will appear here.</p><a href="#catalog">Browse parts</a>'}
    </section>`
        : loginPanel(location.hash.startsWith("#register"), checkout);
      root.innerHTML = location.hash.startsWith("#track")
        ? trackingForm() + history
        : history + trackingForm();
    } catch {
      root.innerHTML =
        '<p role="alert">Accounts are temporarily unavailable. <a href="#contact">Contact the shop</a></p>';
    }
  }

  document.addEventListener("submit", async (event) => {
    const form = event.target;
    const action = form.dataset.customer;
    if (!action) return;
    event.preventDefault();
    const button = form.querySelector("button");
    if (button.disabled) return;
    const status = form.querySelector("[role=status]");
    button.disabled = true;
    status.textContent = "Please wait…";
    try {
      const data = Object.fromEntries(new FormData(form));
      const suffix = accountSuffix();
      if (suffix) data.next = "checkout";
      if (action === "reset" && data.password !== data.confirm) {
        status.textContent = "The passwords don’t match.";
        return;
      }
      delete data.confirm;
      if (action === "reset" || action === "verify") {
        data.token = new URLSearchParams(location.hash.split("?")[1]).get(
          "token",
        );
      }
      const result = await customerRequest(action, data);
      if (!form.isConnected) return;
      if (["register", "resend", "forgot"].includes(action)) {
        const forgot = action === "forgot";
        const message = forgot
          ? "If your email belongs to a verified account, check your inbox for a reset link."
          : "Check your inbox for a verification link. If you already verified your email, sign in.";
        form.closest("section").innerHTML = `<h2>Check your email</h2>
        <p role="status">${result.preview ? "Local test mode · Check the latest matching message in cms/data/mail-preview." : message}</p>
        <p>Allow a minute before requesting another link.</p>
        <div class="account-links"><a href="#account${suffix}">Sign in</a>
        <button type="button" class="text-button" data-new-link>Request another link</button></div>`;
        const retry = page.querySelector("[data-new-link]");
        retry.onclick = () => {
          const target = "#" + (forgot ? "forgot" : "resend") + suffix;
          if (location.hash === target) render();
          else location.hash = target;
        };
        return;
      }
      if (result.completed) {
        history.replaceState(null, "", "#account" + suffix);
        if (action === "reset") sessionStorage.removeItem(requestKey);
        form.closest("section").innerHTML =
          `<h2>${action === "reset" ? "Password updated" : "Email verified"}</h2>
        <p role="status">You can now sign in to your account.</p>
        <button type="button" class="btn red" data-sign-in>Continue to sign in</button>`;
        page.querySelector("[data-sign-in]").onclick = () => render();
        return;
      }
      if (action === "track") {
        status.innerHTML = orderCard(result.order);
        return;
      }
      sessionStorage.removeItem(requestKey);
      if (!form.isConnected) return;
      if (location.hash.includes("next=checkout") && action !== "logout")
        location.hash = "checkout";
      else if (location.hash === "#account") render();
      else location.hash = "account";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  async function checkoutIdentity() {
    const box = document.querySelector("[data-identity]");
    if (!box) return;
    try {
      const customer = await customerRequest("account");
      if (!customer.signedIn || !box.isConnected) return;
      box.textContent = "Signed in as " + customer.email;
      const field = page.querySelector('[name="customer"]');
      if (!field.value) field.value = customer.name;
    } catch {
      box.textContent = "Account unavailable. You can still order as a guest.";
    }
  }

  window.shopCustomer = { loadAccount, checkoutIdentity };
})();
