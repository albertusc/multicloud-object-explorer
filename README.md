# Multi-Cloud Storage Dashboard

Clean project for AWS S3, OCI, and Cloudflare R2 storage operations.

## UI Preview

![Dashboard UI](INDEX.PNG)

## Essential Files

- index.html
- combined-server.js
- start.bat
- config/aws-config.json
- config/cloudflare-config.json
- config/oci-config.json
- config/oci-config
- Cloudflare_Logo.png
- Oracle-Cloud-Logo.jpg
- terraform/

## Run Locally

1. Install Node.js.
2. Start backend and static server:

```bat
start.bat
```

3. Open:

```text
http://localhost:3000
```

## Configuration

Set your own credentials in either:

- UI fields in index.html
- config/*.json and config/oci-config

All config files currently contain placeholder values only.

## Terraform Preparation

Terraform files are in terraform/.

1. Copy terraform/terraform.tfvars.example to terraform/terraform.tfvars.
2. Set your values, especially key_pair_name.
3. Run:

```bash
cd terraform
terraform init
terraform plan
```

Notes:
- This prepares AWS resources for backend hosting and frontend asset bucket.
- You still need to deploy project files onto the EC2 instance path /opt/multicloud-dashboard.

## Screenshot Checklist

Capture these UI parts only:

1. Main dashboard header and credential cards (AWS, OCI, Cloudflare)
2. Bucket result cards after clicking Load All Buckets
3. Explorer left navigation with bucket list
4. Explorer content panel showing object list
5. Move modal open for one object
6. Console output area showing connection logs

Do not screenshot removed example pages, debug tools, or instruction pages because they are no longer part of the system.