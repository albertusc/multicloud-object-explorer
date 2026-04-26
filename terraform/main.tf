resource "random_id" "suffix" {
  byte_length = 4
}

data "aws_ami" "amazon_linux" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-*-x86_64"]
  }
}

resource "aws_s3_bucket" "frontend_assets" {
  bucket = "${var.project_name}-assets-${random_id.suffix.hex}"

  tags = {
    Name    = "${var.project_name}-assets"
    Project = var.project_name
  }
}

resource "aws_security_group" "backend" {
  name        = "${var.project_name}-backend-sg"
  description = "Allow web and SSH access for backend"

  ingress {
    description = "Node backend"
    from_port   = var.backend_port
    to_port     = var.backend_port
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidr_blocks
  }

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = var.allowed_cidr_blocks
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "${var.project_name}-backend-sg"
    Project = var.project_name
  }
}

resource "aws_instance" "backend" {
  ami                         = data.aws_ami.amazon_linux.id
  instance_type               = var.instance_type
  key_name                    = var.key_pair_name
  vpc_security_group_ids      = [aws_security_group.backend.id]
  associate_public_ip_address = true

  user_data = <<-EOT
    #!/bin/bash
    dnf update -y
    dnf install -y nodejs git
    mkdir -p /opt/multicloud-dashboard
    cat > /etc/systemd/system/multicloud-dashboard.service <<'SERVICE'
    [Unit]
    Description=Multi-Cloud Dashboard Backend
    After=network.target

    [Service]
    Type=simple
    WorkingDirectory=/opt/multicloud-dashboard
    ExecStart=/usr/bin/node combined-server.js
    Restart=always
    RestartSec=5
    User=ec2-user
    Environment=PORT=${var.backend_port}

    [Install]
    WantedBy=multi-user.target
    SERVICE
    systemctl daemon-reload
    systemctl enable multicloud-dashboard
  EOT

  tags = {
    Name    = "${var.project_name}-backend"
    Project = var.project_name
  }
}
