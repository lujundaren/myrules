function mockAdList(body) {
  try {
    const request = JSON.parse(body);
    const placement = request?.placementNo;
    if (typeof placement !== "string" || !placement) return {};

    let result = { code: "00", message: "无广告返回" };
    if (placement === "0007") {
      result = {
        materialsList: [{ billMaterialsId: "255", filePath: "h", creativeType: 1 }],
        advertParam: { skipTime: 1 },
      };
    } else if (placement === "G0054") {
      result = { code: "00", materialsList: [{}] };
    }
    return { response: { body: JSON.stringify(result) } };
  } catch {
    return {};
  }
}

$done(mockAdList($request.body));
