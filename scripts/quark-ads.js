function filterCms(body) {
  try {
    const response = JSON.parse(body);
    const result = response?.result;
    if (!result || typeof result !== "object" || Array.isArray(result)) return {};

    const adFields = [
      "cms_user_center_bussiness_banner_config",
      "cms_cloud_drive_transport_header_banner",
      "cms_cloud_drive_user_banner",
      "qk_novel_noah_sdk_slot_bottom_banner",
      "cms_novel_bookshelf_banner",
      "cms_bookmarkAndHistory_banner_ad",
      "noah_search_mid_page_ad_list",
      "noah_search_mid_ad_enable",
    ];

    let changed = false;
    for (const key of adFields) {
      if (Object.prototype.hasOwnProperty.call(result, key)) {
        delete result[key];
        changed = true;
      }
    }
    return changed ? { body: JSON.stringify(response) } : {};
  } catch {
    return {};
  }
}

$done(filterCms($response.body));
