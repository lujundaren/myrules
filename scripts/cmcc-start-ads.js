// China Mobile 12.5.6: the startup callback reads the startImgInfo object.
function dropStartImage(body) {
  if (typeof body !== "string" || !body) return {};

  try {
    const response = JSON.parse(body);
    const containers = [response, response?.rspBody, response?.data, response?.data?.rspBody];
    let changed = false;
    for (const container of containers) {
      if (!container || typeof container !== "object" || Array.isArray(container)) continue;
      if (Object.prototype.hasOwnProperty.call(container, "startImgInfo")) {
        delete container.startImgInfo;
        changed = true;
      }
    }
    return changed ? { body: JSON.stringify(response) } : {};
  } catch {
    return {};
  }
}

$done(dropStartImage($response.body));
