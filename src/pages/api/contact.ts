import tailwindUrl from "@/styles/tailwind.css?url";
import type { APIRoute } from "astro";
import { getEmDashEntry } from "emdash";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_WHATSAPP_NUMBER = "6282342496889";
const HONEYPOT_OK_MESSAGE = "Terima kasih, pesan kamu telah diterima.";

function jsonResponse(status: number, body: Record<string, unknown>): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "no-store",
		},
	});
}

function htmlErrorResponse(
	status: number,
	title: string,
	errors: string[],
	backHref = "/#konsultasi",
): Response {
	const items = errors
		.map((msg) => `<li>${escapeHtml(msg)}</li>`)
		.join("");
	const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — MTC Internasional</title>
  <link rel="stylesheet" href="${tailwindUrl}" />
</head>
<body class="mx-auto my-16 max-w-[38rem] px-5 font-sans leading-[1.6] text-neutral-900">
  <h1>${escapeHtml(title)}</h1>
  ${items ? `<ul>${items}</ul>` : ""}
  <p><a href="${escapeHtml(backHref)}">Kembali ke formulir konsultasi</a></p>
</body>
</html>`;
	return new Response(html, {
		status,
		headers: {
			"Content-Type": "text/html; charset=utf-8",
			"Cache-Control": "no-store",
		},
	});
}

function escapeHtml(str: string): string {
	return str
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function readTrimmedString(value: unknown): string {
	return typeof value === "string" ? value.trim() : "";
}

function resolveSafeReturnUrl(
	request: Request,
	originUrl: URL,
	statusParam?: string,
): string {
	const referer = request.headers.get("referer");
	let target = new URL("/#konsultasi", originUrl.origin);
	if (referer) {
		try {
			const parsed = new URL(referer, originUrl.origin);
			if (parsed.origin === originUrl.origin) {
				target = parsed;
			}
		} catch {
			// Keep default /#konsultasi fallback
		}
	}
	if (statusParam) {
		target.searchParams.set("status", statusParam);
		target.hash = "konsultasi";
	}
	return target.toString();
}

export const POST: APIRoute = async ({ request, url }) => {
	const contentType = (request.headers.get("content-type") || "").toLowerCase();
	const accept = (request.headers.get("accept") || "").toLowerCase();

	const isJsonContent = contentType.includes("application/json");
	const isFormContent =
		contentType.includes("application/x-www-form-urlencoded") ||
		contentType.includes("multipart/form-data");
	const wantsJson =
		isJsonContent || (!isFormContent && accept.includes("application/json"));

	let payload: Record<string, unknown> | null = null;

	if (isJsonContent || (!isFormContent && wantsJson)) {
		let rawBody: unknown;
		try {
			rawBody = await request.json();
		} catch {
			return jsonResponse(400, {
				ok: false,
				error: "Payload JSON tidak valid.",
			});
		}
		if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
			return jsonResponse(400, {
				ok: false,
				error: "Format data formulir tidak valid.",
			});
		}
		payload = rawBody as Record<string, unknown>;
	} else if (isFormContent) {
		try {
			const formData = await request.formData();
			payload = {
				firstName: formData.get("firstName"),
				lastName: formData.get("lastName"),
				whatsapp: formData.get("whatsapp"),
				email: formData.get("email"),
				program: formData.get("program"),
				message: formData.get("message"),
				website: formData.get("website"),
			};
		} catch {
			return htmlErrorResponse(400, "Format Formulir Tidak Valid", [
				"Data formulir tidak dapat dibaca. Silakan coba kembali.",
			]);
		}
	} else {
		return wantsJson
			? jsonResponse(400, {
					ok: false,
					error: "Content-Type tidak didukung.",
				})
			: htmlErrorResponse(400, "Permintaan Tidak Valid", [
					"Format pengiriman formulir tidak didukung.",
				]);
	}

	// Silent drop on filled honeypot: never reveal spam detection or expose whatsappUrl
	const websiteHoneypot = readTrimmedString(payload.website);
	if (websiteHoneypot.length > 0) {
		if (wantsJson) {
			return jsonResponse(200, {
				ok: true,
				message: HONEYPOT_OK_MESSAGE,
			});
		}
		return Response.redirect(
			resolveSafeReturnUrl(request, url, "sent"),
			303,
		);
	}

	const firstName = readTrimmedString(payload.firstName);
	const lastName = readTrimmedString(payload.lastName);
	const whatsapp = readTrimmedString(payload.whatsapp);
	const email = readTrimmedString(payload.email);
	const program = readTrimmedString(payload.program);
	const message = readTrimmedString(payload.message);

	const errors: Record<string, string> = {};

	if (firstName.length < 2 || firstName.length > 100) {
		errors.firstName = "Nama depan wajib diisi minimal 2 karakter.";
	}

	const whatsappDigits = whatsapp.replace(/\D/g, "");
	if (whatsappDigits.length < 9 || whatsappDigits.length > 16) {
		errors.whatsapp = "Nomor WhatsApp harus terdiri dari 9–16 digit angka.";
	}

	if (email.length > 0 && (email.length > 160 || !EMAIL_RE.test(email))) {
		errors.email = "Format alamat email tidak valid.";
	}

	if (message.length < 5 || message.length > 2000) {
		errors.message = "Pesan konsultasi wajib diisi minimal 5 karakter.";
	}

	if (Object.keys(errors).length > 0) {
		if (wantsJson) {
			return jsonResponse(400, {
				ok: false,
				error: "Periksa kembali data yang Anda masukkan.",
				errors,
			});
		}
		return htmlErrorResponse(
			400,
			"Periksa Kembali Data Formulir Anda",
			Object.values(errors),
			resolveSafeReturnUrl(request, url),
		);
	}

	const { entry: siteConfig } = await getEmDashEntry("site_config", "main");
	const rawWaNumber =
		siteConfig?.data.whatsapp_number || DEFAULT_WHATSAPP_NUMBER;
	const cleanWaNumber =
		rawWaNumber.replace(/\D/g, "") || DEFAULT_WHATSAPP_NUMBER;

	const fullName = [firstName, lastName].filter(Boolean).join(" ");
	const summaryLines = [
		`Halo MTC Internasional, saya ${fullName}.`,
		program ? `Program yang diminati: ${program}` : null,
		`WhatsApp: ${whatsapp}`,
		email ? `Email: ${email}` : null,
		`Pesan: ${message}`,
	].filter(Boolean);

	const whatsappUrl = `https://wa.me/${cleanWaNumber}?text=${encodeURIComponent(
		summaryLines.join("\n"),
	)}`;

	if (!wantsJson) {
		return Response.redirect(whatsappUrl, 303);
	}

	return jsonResponse(200, {
		ok: true,
		message:
			"Terima kasih! Pesan konsultasi Anda telah diterima. Silakan lanjutkan langsung ke WhatsApp resmi MTC Internasional.",
		whatsappUrl,
	});
};
