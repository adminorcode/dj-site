import type { Core } from '@strapi/strapi';

const allowedMediaTypes = [
  'image/*',
  'video/*',
  'audio/*',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.*',
  'text/plain',
  'text/csv',
];

const deniedExecutableTypes = [
  'application/vnd.microsoft.portable-executable',
  'application/x-msdownload',
  'application/x-msdos-program',
  'application/x-executable',
  'application/x-dosexec',
  'application/x-sh',
  'text/x-shellscript',
  'application/x-mach-binary',
];

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => {
  const useS3 = env('UPLOAD_PROVIDER', 'local') === 's3';

  return {
    i18n: {
      config: {
        defaultLocale: 'pt-BR',
        locales: ['pt-BR'],
      },
    },

    upload: {
      config: {
        ...(useS3
          ? {
              provider: 'aws-s3',
              providerOptions: {
                baseUrl: env('S3_PUBLIC_URL'),
                s3Options: {
                  credentials: {
                    accessKeyId: env('S3_ACCESS_KEY_ID'),
                    secretAccessKey: env('S3_ACCESS_SECRET'),
                  },
                  region: env('S3_REGION', 'auto'),
                  endpoint: env('S3_ENDPOINT'),
                  params: { Bucket: env('S3_BUCKET') },
                },
              },
            }
          : {}),
        sizeLimit: env.int('UPLOAD_MAX_FILE_SIZE', 25 * 1024 * 1024),
        security: {
          allowedTypes: allowedMediaTypes,
          deniedTypes: deniedExecutableTypes,
        },
      },
    },
  };
};

export default config;