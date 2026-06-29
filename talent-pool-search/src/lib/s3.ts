import { S3Client, CreateBucketCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export interface S3UploadResult {
  key: string;
  bucket: string;
}

let s3Client: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
      },
    });
  }
  return s3Client;
}

async function ensureBucketExists(bucket: string): Promise<void> {
  const client = getS3Client();
  try {
    await client.send(new CreateBucketCommand({ Bucket: bucket }));
    console.log(`[s3] Created bucket: ${bucket}`);
  } catch {
    // Bucket already exists or we don't have permission — either way, proceed
  }
}

export async function uploadToS3(
  buffer: Buffer,
  filename: string,
  mimetype: string
): Promise<S3UploadResult | null> {
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
    console.warn("[s3] Not configured, skipping upload");
    return null;
  }

  const key = `resumes/${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  try {
    const parallelUpload = new Upload({
      client: getS3Client(),
      params: {
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: mimetype,
      },
      queueSize: 4,
      partSize: 5 * 1024 * 1024,
    });

    await parallelUpload.done();
    console.log(`[s3] Uploaded: ${key}`);
    return { key, bucket };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("NoSuchBucket") || msg.includes("not found")) {
      console.warn(`[s3] Bucket "${bucket}" not found, attempting to create it...`);
      await ensureBucketExists(bucket);
      const parallelUpload = new Upload({
        client: getS3Client(),
        params: {
          Bucket: bucket,
          Key: key,
          Body: buffer,
          ContentType: mimetype,
        },
        queueSize: 4,
        partSize: 5 * 1024 * 1024,
      });
      await parallelUpload.done();
      console.log(`[s3] Uploaded (after bucket creation): ${key}`);
      return { key, bucket };
    }
    throw err;
  }
}

const SIGNED_URL_EXPIRY = 3600; // 1 hour

export async function generateSignedResumeUrl(s3Key: string): Promise<string> {
  const bucket = process.env.S3_BUCKET_NAME;
  if (!bucket) {
    throw new Error("S3_BUCKET_NAME is not configured");
  }

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: s3Key,
  });

  try {
    const url = await getSignedUrl(getS3Client(), command, {
      expiresIn: SIGNED_URL_EXPIRY,
    });
    return url;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("NoSuchKey")) {
      throw new Error("Resume file not found in storage");
    }
    if (msg.includes("AccessDenied")) {
      throw new Error("Access denied to resume file");
    }
    throw new Error(`Failed to generate resume URL: ${msg}`);
  }
}
