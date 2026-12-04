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

function clearResponseBody(parent) {
  if (!isObject(parent)) return false;
  const payload = parent.rspBody;
  if (typeof payload !== "string") return clearStartImage(payload);

  // Preserve string encoding when the envelope carries a serialized JSON object.
  if (!payload.trimStart().startsWith("{")) return false;
  try {
    const decoded = JSON.parse(payload);
    if (!clearStartImage(decoded)) return false;
    parent.rspBody = JSON.stringify(decoded);
    return true;
  } catch {
    return false;
  }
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

    console.log(changed ? "[CMCC startInit] removed startImgInfo" : "[CMCC startInit] no editable startImgInfo");
    return changed ? { body: JSON.stringify(response) } : {};
  } catch {
    console.log("[CMCC startInit] non-JSON body");
    return {};
  }
}

$done(dropStartImage($response.body));
