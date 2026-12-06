// Return an explicit JSON response before the ad request reaches the server.
const bff = /^https?:\/\/api(?:2)?\.mcd\.cn(?::443)?\/bff\/portal\/(home\/splash|home\/pop|richpop(?:\/v2)?)\/?(?:\?[^#]*)?$/;
const umeng = /^https?:\/\/msg\.umengcloud\.com(?::443)?\/admsg\/v[23]\/launch\/?(?:\?[^#]*)?$/;

function responseFor(url) {
  const route = bff.exec(url)?.[1];
  if (!route) {
    if (umeng.test(url)) return { success: "fail", error: "no message" };
    return null;
  }

  let data = {};
  if (route === "home/splash") {
    // The app only replaces its startup cache when it receives a nonempty list.
    data = {
      list: [{
        id: 0,
        image: "",
        url: "",
        videoFlag: 0,
        countDown: 0,
        showTimeList: [{ beginDate: "2000-01-01", endDate: "2000-01-02", timeList: [] }],
      }],
    };
  } else if (route === "home/pop") {
    data = { popList: [] };
  }
  return { success: true, code: 0, data };
}

const payload = responseFor($request.url);
if (payload) {
  console.log("[MCD ad response] served local JSON");
  $done({
    response: {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
      body: JSON.stringify(payload),
    },
  });
} else {
  $done({});
}
