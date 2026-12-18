const SERVER = "server://";
const JSON_HEADERS = { "content-type": "application/json" };

function failOnStatus(status) {
  if (status === 401) host.fail("accountRequired", "El relé rechazó la clave");
  if (status === 504) host.fail("rateLimited", "El relé sigue descargando el archivo");
  if (status === 429 || status >= 500) host.fail("unavailable", `Relé ${status}`);
  if (status === 400) host.fail("notFound", "Oferta desconocida");
  if (status === 416) host.fail("unsupported", "Rango no válido");
  if (status !== 200) host.fail("badResponse", `Relé ${status}`);
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return host.fail("badResponse", "El relé no contestó JSON");
  }
}

async function call(path, body) {
  const response = await host.http.fetch({ method: "POST", url: SERVER + path, headers: JSON_HEADERS, body: JSON.stringify(body) });
  failOnStatus(response.status);
  return response.body;
}

function textOrNull(value) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function numberOrNull(value) {
  return Number.isFinite(value) ? value : null;
}

function offerFrom(line) {
  const offer = parseJson(line);
  if (typeof offer.id !== "string" || !Number.isSafeInteger(offer.size) || offer.size <= 0) {
    host.fail("badResponse", "Oferta mal formada");
  }
  return {
    id: offer.id,
    container: textOrNull(offer.container),
    codec: textOrNull(offer.codec),
    bitrate: numberOrNull(offer.bitrate),
    variableBitrate: typeof offer.variableBitrate === "boolean" ? offer.variableBitrate : null,
    sampleRate: numberOrNull(offer.sampleRate),
    bitDepth: numberOrNull(offer.bitDepth),
    channels: numberOrNull(offer.channels),
    size: offer.size,
    durationMs: numberOrNull(offer.durationMs),
    release: textOrNull(offer.release),
    fileName: textOrNull(offer.fileName),
  };
}

async function offers(args) {
  if (typeof args?.title !== "string" || args.title.trim() === "") host.fail("unsupported", "Falta el título");
  const body = await call("offers", {
    title: args.title,
    artists: args.artists ?? [],
    album: args.album ?? null,
    durationMs: args.durationMs ?? null,
    isrc: args.isrc ?? null,
    timeoutMs: args.timeoutMs,
  });
  return { offers: body.split("\n").filter((line) => line.trim() !== "").map(offerFrom) };
}

async function open(args) {
  if (typeof args?.offerId !== "string" || args.offerId === "") host.fail("notFound", "Falta la oferta");
  const body = parseJson(await call("open", { offerId: args.offerId, start: args.start, end: args.end }));
  if (typeof body.data !== "string" || !Number.isSafeInteger(body.totalSize) || !Number.isSafeInteger(body.start)) {
    host.fail("badResponse", "Rango mal formado");
  }
  return { start: body.start, totalSize: body.totalSize, data: body.data };
}

const PHASES = ["idle", "waiting", "preparing", "transferring", "ready", "failed"];

function wholeOrNull(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

async function status(args) {
  if (typeof args?.offerId !== "string" || args.offerId === "") host.fail("notFound", "Falta la oferta");
  const body = parseJson(await call("status", { offerId: args.offerId }));
  if (!PHASES.includes(body.phase)) host.fail("badResponse", "Estado mal formado");
  const done = wholeOrNull(body.progress?.done);
  const total = wholeOrNull(body.progress?.total);
  return {
    phase: body.phase,
    provider: { name: textOrNull(body.provider?.name) },
    progress: done !== null && total !== null && total > 0 ? { done, total } : null,
    queuePosition: wholeOrNull(body.queuePosition),
    waitSeconds: wholeOrNull(body.waitSeconds),
  };
}

async function cancel(args) {
  if (typeof args?.offerId !== "string" || args.offerId === "") host.fail("notFound", "Falta la oferta");
  parseJson(await call("cancel", { offerId: args.offerId }));
  return null;
}

export default { offers, open, status, cancel };
