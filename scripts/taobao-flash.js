function filterHomepage(body) {
  if (typeof body !== "string" || !body) return {};

  try {
    const response = JSON.parse(body);
    const homepage = response?.data?.data;
    if (!homepage || typeof homepage !== "object" || Array.isArray(homepage)) return {};

    const fields = ["miniapp_suspension_template", "frontend_suspension_template"];
    const present = fields.filter(field => Object.prototype.hasOwnProperty.call(homepage, field));
    if (present.length === 0) return {};

    for (const field of present) delete homepage[field];
    return { body: JSON.stringify(response) };
  } catch {
    return {};
  }
}

$done(filterHomepage($response.body));
