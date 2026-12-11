function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function generateUniqueSlug(model, name, excludeId = null) {
  const baseSlug = slugify(name) || 'item';
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await model.findUnique({ where: { slug: candidate } });
    if (!existing || (excludeId !== null && existing.id === excludeId)) {
      return candidate;
    }
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
}

module.exports = { slugify, generateUniqueSlug };
