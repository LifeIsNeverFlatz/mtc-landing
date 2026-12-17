export function resolveStorageMode(env = process.env) {
	const rawDriver = (env.STORAGE_DRIVER || "").trim().toLowerCase();
	const endpoint = (env.S3_ENDPOINT || "").trim();
	const bucket = (env.S3_BUCKET || env.S3_BUCKET_NAME || "").trim();
	const accessKeyId = (env.S3_ACCESS_KEY_ID || "").trim();
	const secretAccessKey = (env.S3_SECRET_ACCESS_KEY || "").trim();

	const missingS3Keys = [];
	if (!endpoint) missingS3Keys.push("S3_ENDPOINT");
	if (!bucket) missingS3Keys.push("S3_BUCKET / S3_BUCKET_NAME");
	if (!accessKeyId) missingS3Keys.push("S3_ACCESS_KEY_ID");
	if (!secretAccessKey) missingS3Keys.push("S3_SECRET_ACCESS_KEY");

	const hasCompleteS3Config = missingS3Keys.length === 0;

	if (rawDriver && rawDriver !== "local" && rawDriver !== "s3") {
		throw new Error("STORAGE_DRIVER must be local or s3");
	}

	return {
		driver: rawDriver || "local",
		bucket,
		endpoint,
		hasCompleteS3Config,
		missingS3Keys,
	};
}
