function filterFeed(body) {
  try {
    const feed = JSON.parse(body);
    if (!Array.isArray(feed?.aweme_list)) return {};

    const items = feed.aweme_list.filter(item => item?.is_ads !== true && item?.is_ads !== 1);
    if (items.length === feed.aweme_list.length) return {};

    feed.aweme_list = items;
    return { body: JSON.stringify(feed) };
  } catch {
    return {};
  }
}

$done(filterFeed($response.body));
