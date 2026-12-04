// China McDonald's 7.0.420: splash list, home popList, and richpop v2 pop.
function filterAds(url, body) {
  const route = /\/bff\/portal\/(home\/splash|home\/pop|richpop\/v2)\/?(?:\?[^#]*)?$/.exec(url)?.[1];
  if (!route || typeof body !== "string" || !body) return {};

  try {
    const response = JSON.parse(body);
    const payload = response?.data;
    let changed = false;
    for (const object of [response, payload]) {
      if (!object || typeof object !== "object" || Array.isArray(object)) continue;

      if (route === "richpop/v2") {
        if (Object.prototype.hasOwnProperty.call(object, "pop")) {
          delete object.pop;
          changed = true;
        }
      } else {
        const key = route === "home/splash" ? "list" : "popList";
        if (Array.isArray(object[key]) && object[key].length > 0) {
          object[key] = [];
          changed = true;
        }
      }
    }
    return changed ? { body: JSON.stringify(response) } : {};
  } catch {
    return {};
  }
}

$done(filterAds($request.url, $response.body));
