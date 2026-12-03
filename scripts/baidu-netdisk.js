function filterAdConfig(body) {
  try {
    const config = JSON.parse(body);
    const areas = [
      "splash_advertise_fetch_config_area",
      "splash_advertise_type_area",
      "business_ad_config_area",
      "bdnc_commerce_video_ad_area_pad",
    ];
    let changed = false;

    for (const area of areas) {
      const entries = config?.[area]?.cfg_list;
      if (!Array.isArray(entries)) continue;

      for (const entry of entries) {
        for (const flag of ["switch", "open"]) {
          const value = entry?.[flag];
          if (value === true || value === 1 || value === "1") {
            entry[flag] = typeof value === "string" ? "0" : typeof value === "number" ? 0 : false;
            changed = true;
          }
        }
      }
    }
    return changed ? { body: JSON.stringify(config) } : {};
  } catch {
    return {};
  }
}

$done(filterAdConfig($response.body));
