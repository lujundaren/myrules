// China Mobile 12.5.6 uses different ad fields for startInit and getPopupInfo.
// The diagnostics omit the URL, headers, identifiers, and response body.
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clearAdFields(container, fields) {
  if (!isObject(container)) return false;

  let changed = false;
  for (const field of fields) {
    if (!Object.prototype.hasOwnProperty.call(container, field)) continue;
    delete container[field];
    changed = true;
  }
  return changed;
}

function parseEnvelope(payload) {
  if (!payload.trimStart().startsWith("{")) return null;
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
}

function clearResponseBody(parent, fields) {
  if (!isObject(parent)) return false;
  const payload = parent.rspBody;
  if (typeof payload !== "string") return clearAdFields(payload, fields);

  // Preserve string encoding when the envelope carries a serialized JSON object.
  const decoded = parseEnvelope(payload);
  if (!clearAdFields(decoded, fields)) return false;
  parent.rspBody = JSON.stringify(decoded);
  return true;
}

function filterResponse(body, fields, logTag) {
  if (typeof body !== "string" || !body) {
    console.log(`${logTag} no text body`);
    return {};
  }

  try {
    const response = JSON.parse(body);
    const changed = [
      clearAdFields(response, fields),
      clearAdFields(response?.data, fields),
      clearResponseBody(response, fields),
      clearResponseBody(response?.data, fields),
    ].some(Boolean);

    if (changed) {
      const label = fields.length === 1 ? fields[0] : "popup ad fields";
      console.log(`${logTag} removed ${label}`);
      return { body: JSON.stringify(response) };
    }

    const hasOpaqueEnvelope = [response?.rspBody, response?.data?.rspBody]
      .some(payload => typeof payload === "string" && payload.trim() && !parseEnvelope(payload));
    console.log(hasOpaqueEnvelope ? `${logTag} opaque rspBody` : `${logTag} no ${fields.join("/")}`);
    return {};
  } catch {
    console.log(`${logTag} non-JSON body`);
    return {};
  }
}

if (typeof $response === "undefined") {
  console.log("[CMCC startInit] request matched");
  $done({});
} else {
  const isHomePopup = typeof $request !== "undefined" &&
    /\/homePage\/getPopupInfo\/?(?:\?[^#]*)?$/.test($request?.url);
  const fields = isHomePopup ? ["picPopUpList", "dropsAdver"] : ["startImgInfo"];
  const logTag = isHomePopup ? "[CMCC getPopupInfo]" : "[CMCC startInit]";
  $done(filterResponse($response.body, fields, logTag));
}
