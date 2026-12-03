function filterSplash(body) {
  try {
    const response = JSON.parse(body);
    const sections = response?.data?.containers?.splash_home_base?.base?.sections;
    if (!Array.isArray(sections)) return {};

    let changed = false;
    for (const section of sections) {
      const splash = section?.bizData?.["taobao-splash"];
      if (Array.isArray(splash?.data) && splash.data.length > 0) {
        splash.data = [];
        changed = true;
      }
    }
    return changed ? { body: JSON.stringify(response) } : {};
  } catch {
    return {};
  }
}

$done(filterSplash($response.body));
