function filterAds(url, body) {
  try {
    const response = JSON.parse(body);
    const data = response?.data;
    if (!data || typeof data !== "object") return {};

    const path = url.split("?")[0].replace(/\/$/, "");
    if (path.endsWith("/system_service/config")) {
      if (!Object.prototype.hasOwnProperty.call(data, "splash")) return {};
      delete data.splash;
    } else if (path.endsWith("/system_service/splash_config")) {
      if (!Array.isArray(data.ads_groups) || data.ads_groups.length === 0) return {};
      data.ads_groups = [];
    } else {
      const items = path.endsWith("/homefeed") ? data : data.items;
      if (!Array.isArray(items)) return {};

      const filtered = items.filter(item => !item?.ads_info && item?.model_type !== "ad");
      if (filtered.length === items.length) return {};

      if (path.endsWith("/homefeed")) response.data = filtered;
      else data.items = filtered;
    }
    return { body: JSON.stringify(response) };
  } catch {
    return {};
  }
}

$done(filterAds($request.url, $response.body));
