// Filter the startup and home-popup payloads before the app creates its native views.
const route = /^https?:\/\/(?:clientaccess|h\.app\.coc|app|client\.app\.coc)\.10086\.cn(?::443)?\/biz-orange\/DN\/(init\/startInit|homePage\/getPopupInfo)\/?(?:\?[^#]*)?$/;
const startup = { label: "startInit", fields: ["startImgInfo"], removed: "startImgInfo" };
const popup = { label: "getPopupInfo", fields: ["picPopUpList", "dropsAdver"], removed: "popup ad fields" };
const emptyStartupBody = JSON.stringify({
  startInitSucceed: 1,
  startImgInfo: {
    jumpText: "",
    showSeconds: "0",
    startImgurl: "",
    videoActionUrl: "",
    videoJumpText: "",
    videoUrl: "",
  },
});
const emptyStartup = {
  status: 200,
  headers: {
    "Cache-Control": "no-store",
    "Content-Length": String(emptyStartupBody.length),
    "Content-Type": "application/json;charset=UTF-8",
  },
  body: emptyStartupBody,
};

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function responseStatus(response) {
  const status = response.statusCode ?? response.status;
  if (typeof status === "number") return status;
  return Number(/^(?:HTTP\/[\d.]+ +)?(\d{3})(?: |$)/i.exec(String(status))?.[1]) || 0;
}

function filterEnvelope(container, fields, state, depth = 0) {
  if (!isObject(container)) return false;
  let changed = false;

  for (const field of fields) {
    if (!Object.prototype.hasOwnProperty.call(container, field)) continue;
    delete container[field];
    changed = true;
  }
  // Follow protocol envelopes only. Nested business objects are left alone.
  if (depth >= 3) return changed;
  if (filterEnvelope(container.data, fields, state, depth + 1)) changed = true;

  const payload = container.rspBody;
  if (typeof payload !== "string") {
    return filterEnvelope(payload, fields, state, depth + 1) || changed;
  }
  if (!payload.trim()) return changed;

  let decoded;
  try {
    decoded = JSON.parse(payload);
  } catch {
    state.opaque = true;
    return changed;
  }
  if (!isObject(decoded)) {
    state.opaque = true;
    return changed;
  }
  if (!filterEnvelope(decoded, fields, state, depth + 1)) return changed;
  container.rspBody = JSON.stringify(decoded);
  return true;
}

function run(request, response) {
  const matched = route.exec(request?.url);
  if (!matched) return {};

  const target = matched[1] === "init/startInit" ? startup : popup;
  const tag = `[CMCC ${target.label}]`;
  if (!response) {
    console.log(`${tag} request matched`);
    return target === startup ? { response: emptyStartup } : {};
  }
  const status = responseStatus(response);
  if (status && (status < 200 || status >= 300)) {
    console.log(`${tag} bypassed HTTP failure`);
    return {};
  }
  if (typeof response.body !== "string" || !response.body) {
    console.log(`${tag} no text body`);
    return target === startup ? emptyStartup : {};
  }

  let body;
  try {
    body = JSON.parse(response.body.replace(/^\uFEFF/, ""));
  } catch {
    console.log(`${tag} non-JSON body`);
    return target === startup ? emptyStartup : {};
  }
  const state = { opaque: false };
  if (filterEnvelope(body, target.fields, state)) {
    console.log(`${tag} removed ${target.removed}`);
    return { body: JSON.stringify(body) };
  }
  console.log(state.opaque ? `${tag} opaque rspBody` : `${tag} no ${target.fields.join("/")}`);
  return {};
}

$done(run(typeof $request === "undefined" ? null : $request,
  typeof $response === "undefined" ? null : $response));
