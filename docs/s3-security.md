# S3 Bucket Security Configuration

This document outlines the security configurations applied to S3 buckets in the production environment.

## Overview

Our S3 security configuration follows AWS best practices and implements multiple layers of protection:

1. **Bucket Policies**: Restrict access based on conditions
2. **CORS Configuration**: Limit cross-origin access
3. **Public Access Blocking**: Prevent public exposure
4. **Server-Side Encryption**: Protect data at rest
5. **Versioning**: Track changes and enable recovery
6. **Lifecycle Rules**: Manage object lifecycle and costs

## Configuration Details

### Bucket Policy

The bucket policy enforces the following rules:

- **HTTPS Only**: Denies all non-HTTPS access to the bucket
- **Application Access**: Restricts access to specific domains and referrers
- **IAM Conditions**: Enforces specific IAM conditions for access

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyNonHttpsAccess",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::${bucketName}",
        "arn:aws:s3:::${bucketName}/*"
      ],
      "Condition": {
        "Bool": {
          "aws:SecureTransport": "false"
        }
      }
    },
    {
      "Sid": "AllowAppAccess",
      "Effect": "Allow",
      "Principal": {
        "AWS": "*"
      },
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::${bucketName}",
        "arn:aws:s3:::${bucketName}/*"
      ],
      "Condition": {
        "StringLike": {
          "aws:Referer": [
            "https://*.yourdomain.com/*",
            "https://yourdomain.com/*"
          ]
        }
      }
    }
  ]
}
```

### CORS Configuration

CORS is configured to allow access only from our application domains:

```json
{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedOrigins": [
        "https://*.yourdomain.com",
        "https://yourdomain.com"
      ],
      "ExposeHeaders": [
        "ETag",
        "x-amz-server-side-encryption",
        "x-amz-request-id",
        "x-amz-id-2"
      ],
      "MaxAgeSeconds": 3600
    }
  ]
}
```

### Public Access Blocking

All public access is blocked with the following settings:

- BlockPublicAcls: true
- IgnorePublicAcls: true
- BlockPublicPolicy: true
- RestrictPublicBuckets: true

### Server-Side Encryption

All objects are encrypted at rest using AES-256 encryption:

```json
{
  "Rules": [
    {
      "ApplyServerSideEncryptionByDefault": {
        "SSEAlgorithm": "AES256"
      },
      "BucketKeyEnabled": true
    }
  ]
}
```

### Versioning

Versioning is enabled to protect against accidental deletion and to maintain object history.

### Lifecycle Rules

The following lifecycle rules are configured:

1. **Expire Old Versions**: Non-current versions are deleted after 30 days
2. **Storage Class Transition**: Objects are moved to Standard-IA after 60 days
3. **Incomplete Multipart Uploads**: Deleted after 7 days
4. **Temporary Files**: Files in the `temp/` directory are deleted after 1 day

## Tenant Isolation

Each tenant's files are stored in a separate directory structure:

```
tenants/
  ├── tenant1/
  │   └── files/
  │       ├── directory1/
  │       └── directory2/
  ├── tenant2/
  │   └── files/
  │       └── ...
  └── ...
```

Access to tenant files is controlled through our application's authentication and authorization mechanisms.

## Deployment

The security configuration is applied during the deployment process using the `configure-s3-production-security.ts` script.

To manually apply the configuration:

```bash
cd apps/api
npx ts-node src/scripts/configure-s3-production-security.ts
```

## Monitoring and Compliance

- **Access Logging**: All bucket access is logged
- **CloudTrail**: API calls are tracked via AWS CloudTrail
- **Audit Logs**: All file operations are recorded in the application's audit logs

## Security Best Practices

1. **Least Privilege**: IAM roles and policies follow the principle of least privilege
2. **Signed URLs**: Pre-signed URLs are used for temporary access to objects
3. **Regular Audits**: Security configurations are regularly reviewed
4. **Automated Testing**: Security tests verify configurations during deployment

## References

- [AWS S3 Security Best Practices](https://docs.aws.amazon.com/AmazonS3/latest/userguide/security-best-practices.html)
- [S3 Bucket Policies](https://docs.aws.amazon.com/AmazonS3/latest/userguide/bucket-policies.html)
- [S3 Encryption](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html)
