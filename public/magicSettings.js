window.MagicSettings = (() => {
  const tab = document.getElementById("tab-settings");
  const emptyPanel = document.getElementById("magicEmpty");
  const editAddress = document.getElementById("magicEditAddress");
  const addressForm = document.getElementById("magicAddressForm");
  const addressInput = document.getElementById("magicAddress");
  const linkForm = document.getElementById("magicLinkForm");
  const codeInput = document.getElementById("magicCode");
  const unlinkButton = document.getElementById("magicUnlink");
  const statusText = document.getElementById("magicStatus");
  const endpoint = "/api/magic/session";
  const errors = {
    invalidAddress: "magicInvalidAddress",
    invalidCode: "magicRejectedCode",
    rejectedCode: "magicRejectedCode",
    serverChanged: "magicServerChanged",
    forbidden: "magicLocalOnly",
    unavailable: "magicUnavailable",
  };
  let generation = 0;
  let status = {};
  let message = "";
  let busy = false;
  let address = "";
  let capability = "";
  let showAddress = false;

  function getAddress(server = currentServerKey()) {
    if (Object.hasOwn(settings.magicAddresses, server)) return settings.magicAddresses[server];
    try { return localStorage.getItem("mtrMagicAddress:" + server) || ""; } catch { return ""; }
  }

  function render() {
    const supported = status.available || status.linked || capability === "supported";
    const empty = !supported && !busy && Boolean(capability || message);
    let key = message || ({
      unsupported: "magicNotSupported",
      unavailable: "magicUnavailable",
      supported: "magicPublicOnly",
    })[capability] || "magicChecking";
    if (busy) key = "magicChecking";
    else if (!message && status.linked && !status.available) key = "magicUnavailable";
    else if (!message && status.available) {
      key = status.linked ? (status.canEdit ? "magicLinkedEditor" : "magicLinkedReader") : "magicReady";
    }
    statusText.textContent = t(key, { user: status.username || "" });
    emptyPanel.hidden = !empty;
    editAddress.hidden = !empty;
    editAddress.setAttribute("aria-expanded", String(showAddress));
    addressForm.hidden = !supported && !showAddress;
    linkForm.hidden = !status.available || status.linked;
    unlinkButton.hidden = !status.linked;
    for (const control of [addressInput, addressForm.querySelector("button"), codeInput,
      linkForm.querySelector("button"), unlinkButton]) {
      control.disabled = busy;
    }
  }

  function reset() {
    generation++;
    status = {};
    message = "";
    busy = false;
    capability = "";
    showAddress = false;
    codeInput.value = "";
    render();
  }

  async function check(value) {
    const call = ++generation;
    const server = currentServerKey();
    const previousAddress = getAddress(server);
    const previouslySaved = Object.hasOwn(settings.magicAddresses, server);
    const storageKey = "mtrMagicAddress:" + server;
    busy = true;
    render();
    try {
      const query = "?" + new URLSearchParams({ server, address: value });
      const res = await fetch(endpoint + query);
      const data = await res.json();
      if (call !== generation) return;
      if (!res.ok) {
        status = {};
        message = errors[data.error] || "magicUnavailable";
        return;
      }
      let support = data.available || data.linked ? "supported" : "unavailable";
      if (support !== "supported") {
        const probe = await fetch("/api/magic/capabilities" + query);
        if (probe.ok) {
          const result = await probe.json();
          if (result.status === "supported" || result.status === "unsupported") support = result.status;
        }
        if (call !== generation) return;
      }
      address = value;
      addressInput.value = value;
      if (value || previousAddress || previouslySaved) {
        settings.magicAddresses[server] = value;
        if (previousAddress !== value || !previouslySaved) savePrefsToServer();
        try { localStorage.removeItem(storageKey); } catch {}
      }
      if (previousAddress !== getAddress(server)) {
        window.MagicData?.addressChanged();
        window.MagicStation?.addressChanged();
        window.MagicMap?.profileChanging();
        window.MagicMap?.profileChanged();
      }
      status = data;
      capability = support;
      if (support === "supported") showAddress = false;
      message = "";
    } catch {
      if (call === generation) {
        status = {};
        capability = "unavailable";
        message = "magicUnavailable";
      }
    } finally {
      if (call === generation) {
        busy = false;
        render();
      }
    }
  }

  function refresh() {
    if (!tab.classList.contains("active") || busy) return;
    const saved = getAddress();
    addressInput.value = saved;
    check(saved);
  }

  async function recheckLinked() {
    if (busy || document.hidden || !status.linked || !tab.classList.contains("active")) return;
    const call = ++generation;
    const server = currentServerKey();
    try {
      const query = "?" + new URLSearchParams({ server, address });
      const response = await fetch(endpoint + query);
      if (!response.ok) return;
      const data = await response.json();
      if (call !== generation) return;
      status = data;
      message = "";
      render();
    } catch {}
  }

  async function changeLink(method) {
    if (busy) return;
    const call = ++generation;
    const payload = { server: status.server, address };
    if (method === "POST") payload.code = codeInput.value;
    codeInput.value = "";
    message = "";
    busy = true;
    render();
    try {
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (call !== generation) return;
      if (res.ok) {
        status = data;
        if (data.revoked === false) message = "magicLocalUnlink";
      } else if (data.error === "alreadyLinked") {
        await check(address);
      } else {
        message = errors[data.error] || "magicUnavailable";
      }
    } catch {
      if (call === generation) message = "magicUnavailable";
    } finally {
      if (call === generation) {
        busy = false;
        render();
        if (message === "magicRejectedCode") codeInput.focus();
      }
    }
  }

  editAddress.addEventListener("click", () => {
    showAddress = !showAddress;
    render();
    if (showAddress) addressInput.focus();
  });
  addressForm.addEventListener("submit", (event) => {
    event.preventDefault();
    check(addressInput.value.trim());
  });
  linkForm.addEventListener("submit", (event) => {
    event.preventDefault();
    changeLink("POST");
  });
  unlinkButton.addEventListener("click", () => changeLink("DELETE"));
  setInterval(recheckLinked, 15000);

  return { refresh, render, reset, getAddress };
})();
