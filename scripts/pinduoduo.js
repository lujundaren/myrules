function filterWaybillAds(body) {
  try {
    const response = JSON.parse(body);
    if (!Array.isArray(response?.list) || response.list.length === 0) return {};

    response.list = [];
    return { body: JSON.stringify(response) };
  } catch {
    return {};
  }
}

$done(filterWaybillAds($response.body));
