// China Mobile 12.5.6 reads startImgInfo in the startup callback.
// The diagnostics omit the URL, headers, identifiers, and response body.
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clearStartImage(container) {
  if (!isObject(container) || !Object.prototype.hasOwnProperty.call(container, "startImgInfo")) {
    return false;
  }
  delete container.startImgInfo;
  return true;
}

function parseEnvelope(payload) {
  if (!payload.trimStart().startsWith("{")) return null;
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

function clearResponseBody(parent) {
  if (!isObject(parent)) return false;
  const payload = parent.rspBody;
  if (typeof payload !== "string") return clearStartImage(payload);

  // Preserve string encoding when the envelope carries a serialized JSON object.
  const decoded = parseEnvelope(payload);
  if (!clearStartImage(decoded)) return false;
  parent.rspBody = JSON.stringify(decoded);
  return true;
}

function dropStartImage(body) {
  if (typeof body !== "string" || !body) {
    console.log("[CMCC startInit] no text body");
    return {};
  }

  try {
    const response = JSON.parse(body);
    const changed = [
      clearStartImage(response),
      clearStartImage(response?.data),
      clearResponseBody(response),
      clearResponseBody(response?.data),
    ].some(Boolean);

    if (changed) {
      console.log("[CMCC startInit] removed startImgInfo");
      return { body: JSON.stringify(response) };
    }

    const hasOpaqueEnvelope = [response?.rspBody, response?.data?.rspBody]
      .some(payload => typeof payload === "string" && payload.trim() && !parseEnvelope(payload));
    console.log(hasOpaqueEnvelope ? "[CMCC startInit] opaque rspBody" : "[CMCC startInit] no startImgInfo");
    return {};
  } catch {
    console.log("[CMCC startInit] non-JSON body");
    return {};
  }
}

if (typeof $response === "undefined") {
  console.log("[CMCC startInit] request matched");
  $done({});
} else {
  $done(dropStartImage($response.body));
}
