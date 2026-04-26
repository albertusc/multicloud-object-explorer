output "backend_public_ip" {
  description = "Public IP of backend EC2 instance"
  value       = aws_instance.backend.public_ip
}

output "backend_url" {
  description = "HTTP URL for backend"
  value       = "http://${aws_instance.backend.public_ip}:${var.backend_port}"
}

output "frontend_bucket_name" {
  description = "S3 bucket created for frontend assets"
  value       = aws_s3_bucket.frontend_assets.bucket
}
