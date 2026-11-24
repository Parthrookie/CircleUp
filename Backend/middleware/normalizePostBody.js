// =====================================
// NORMALIZE POST REQUEST BODY
// =====================================
//
// Multipart (FormData) requests send every field as a string, so:
//   - objects/arrays arrive as JSON strings ("[\"a\",\"b\"]")
//   - booleans arrive as "true" / "false"
//
// JSON requests already carry real types. This middleware makes both
// request styles look identical to the controllers.
//
// It must run AFTER Multer (which populates req.body for multipart).

const TRUE_VALUES = ["true", "1", "on", "yes"];
const FALSE_VALUES = ["false", "0", "off", "no", ""];

export const parseBoolean = (value) => {
  if (typeof value === "boolean") return value;

  if (typeof value === "number") return value !== 0;

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (TRUE_VALUES.includes(normalized)) return true;
    if (FALSE_VALUES.includes(normalized)) return false;
  }

  return undefined;
};

const parseJson = (value) => {
  if (typeof value !== "string") return value;

  const trimmed = value.trim();

  if (!trimmed) return undefined;

  try {
    return JSON.parse(trimmed);
  } catch {
    return value;
  }
};

export const parseStringList = (value, { stripHash = false } = {}) => {
  let parsed = parseJson(value);

  if (parsed === undefined || parsed === null) return undefined;

  // Accept "a, b, c" as a fallback.
  if (typeof parsed === "string") {
    parsed = parsed.split(",");
  }

  if (!Array.isArray(parsed)) return undefined;

  const cleaned = parsed
    .filter((item) => typeof item === "string")
    .map((item) => {
      const trimmed = item.trim();
      return stripHash ? trimmed.replace(/^#+/, "") : trimmed;
    })
    .filter(Boolean);

  return [...new Set(cleaned)];
};

const parseObject = (value) => {
  const parsed = parseJson(value);

  if (parsed === null) return null;

  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    return parsed;
  }

  return undefined;
};

export const normalizePostBody = (req, res, next) => {
  const body = req.body || {};
  const normalized = { ...body };

  if (body.isSpoiler !== undefined) {
    normalized.isSpoiler = parseBoolean(body.isSpoiler);
  }

  if (body.hashtags !== undefined) {
    normalized.hashtags = parseStringList(body.hashtags, {
      stripHash: true,
    });
  }

  if (body.mentions !== undefined) {
    normalized.mentions = parseStringList(body.mentions);
  }

  if (body.poll !== undefined) {
    normalized.poll = parseObject(body.poll);

    if (normalized.poll?.allowMultipleVotes !== undefined) {
  const parsedValue = parseBoolean(
    normalized.poll.allowMultipleVotes,
  );

  if (parsedValue === undefined) {
    delete normalized.poll.allowMultipleVotes;
  } else {
    normalized.poll.allowMultipleVotes = parsedValue;
  }
}
  }

  if (body.linkPreview !== undefined) {
    normalized.linkPreview = parseObject(body.linkPreview);
  }

  // Drop fields that could not be interpreted instead of passing
  // garbage on to Mongoose.
  Object.keys(normalized).forEach((key) => {
    if (normalized[key] === undefined) {
      delete normalized[key];
    }
  });

  req.body = normalized;

  next();
};

export default normalizePostBody;
